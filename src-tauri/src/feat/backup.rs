use crate::{
    config::{Config, IFluxCoreTemp, IProfiles, IFlux},
    core::{CoreManager, auto_backup, backup, proxy_control, proxy_control::SystemProxyStateUnknown},
    process::AsyncHandler,
    utils::{
        dirs::{PathBufExec as _, app_home_dir, local_backup_dir, flux_path},
        help,
    },
};
use anyhow::{Result, anyhow};
use chrono::Utc;
use flux_logging::{Type, logging};
use reqwest_dav::list_cmd::ListFile;
use serde::Serialize;
use std::path::PathBuf;
use tokio::fs;
use tristr::alias::String;

#[derive(Debug, Serialize, specta::Type)]
pub struct LocalBackupFile {
    pub filename: String,
    pub path: String,
    pub last_modified: String,
    pub content_length: u64,
}

/// Reloads restored configs into memory while preserving WebDAV credentials.
async fn finalize_restored_flux_config(
    webdav_url: Option<String>,
    webdav_username: Option<String>,
    webdav_password: Option<String>,
) -> Result<()> {
    let config_write = Config::lock_config_write().await;

    // A broken restored `flux.yaml` is a restore failure, not a reason to load defaults.
    let mut restored = help::read_yaml::<IFlux>(&flux_path()?).await?;
    restored.webdav_url = webdav_url;
    restored.webdav_username = webdav_username;
    restored.webdav_password = webdav_password;
    restored.save_file().await?;

    let restored_flux = IFluxCoreTemp::new().await;
    let flux_draft = Config::flux_core().await;
    flux_draft.edit_draft(|d| {
        *d = restored_flux;
    });
    flux_draft.apply();

    let restored_profiles = IProfiles::new().await;
    let profiles_draft = Config::profiles().await;
    profiles_draft.edit_draft(|d| {
        *d = restored_profiles;
    });
    profiles_draft.apply();

    let flux_draft = Config::flux().await;
    flux_draft.edit_draft(|d| {
        *d = restored.clone();
    });
    flux_draft.apply();
    auto_backup::publish_settings(&flux_draft.data_arc());

    // Turn it off here; a failing core side effect below would otherwise skip this step.
    if !restored.enable_system_proxy.unwrap_or_default() {
        let result = async {
            let _lifecycle = CoreManager::global().lifecycle_lock.lock().await;
            proxy_control::apply().await?;
            proxy_control::refresh_guard().await
        }
        .await;
        if let Err(err) = result {
            logging!(error, Type::Backup, "Failed to turn the system proxy off: {err:#}");
            if SystemProxyStateUnknown::is_in(&err) {
                return Err(err);
            }
        }
    }

    // `patch_flux` re-acquires the configuration write lock.
    drop(config_write);

    // Run configuration side effects without rewriting the already-restored file.
    if let Err(err) = super::patch_flux(&restored, true).await {
        logging!(error, Type::Backup, "Failed to apply restored flux config: {err:#}");
        // Propagate unknown proxy state; ordinary side-effect failures stay logged.
        if SystemProxyStateUnknown::is_in(&err) {
            return Err(err);
        }
    }
    Ok(())
}

#[tracing::instrument(skip_all, level = "info")]
pub async fn create_backup_and_upload_webdav() -> Result<()> {
    let (file_name, temp_file_path) = backup::create_backup().await.map_err(|err| {
        logging!(error, Type::Backup, "Failed to create backup: {err:#}");
        err
    })?;

    if let Err(err) = backup::WebDavClient::global()
        .upload(temp_file_path.clone(), file_name)
        .await
    {
        logging!(error, Type::Backup, "Failed to upload to WebDAV: {err:#}");
        backup::WebDavClient::global().reset();
        return Err(err);
    }

    if let Err(err) = temp_file_path.remove_if_exists().await {
        logging!(warn, Type::Backup, "Failed to remove temp file: {err:#}");
    }

    Ok(())
}

pub async fn list_wevdav_backup() -> Result<Vec<ListFile>> {
    backup::WebDavClient::global().list().await.map_err(|err| {
        logging!(error, Type::Backup, "Failed to list WebDAV backup files: {err:#}");
        err
    })
}

pub async fn delete_webdav_backup(filename: String) -> Result<()> {
    let name = filename.clone();
    backup::WebDavClient::global().delete(filename).await.map_err(|err| {
        logging!(
            error,
            Type::Backup,
            "Failed to delete WebDAV backup file {name}: {err:#}"
        );
        err
    })
}

const LEGACY_CONFIG_KEY_MAP: &[(&str, &str)] = &[
    ("clash_core", "flux_core"),
    ("verge_redir_port", "flux_redir_port"),
    ("verge_redir_enabled", "flux_redir_enabled"),
    ("verge_tproxy_port", "flux_tproxy_port"),
    ("verge_tproxy_enabled", "flux_tproxy_enabled"),
    ("verge_mixed_port", "flux_mixed_port"),
    ("verge_socks_port", "flux_socks_port"),
    ("verge_socks_enabled", "flux_socks_enabled"),
    ("verge_port", "flux_port"),
    ("verge_http_enabled", "flux_http_enabled"),
];

fn migrate_legacy_verge_yaml(yaml: &str) -> Result<std::string::String> {
    let mut map: serde_yaml_ng::Mapping = serde_yaml_ng::from_str(yaml)?;
    for &(old_key, new_key) in LEGACY_CONFIG_KEY_MAP {
        let old = serde_yaml_ng::Value::String(old_key.to_owned());
        let new = serde_yaml_ng::Value::String(new_key.to_owned());
        if let Some(val) = map.remove(&old)
            && !map.contains_key(&new)
        {
            map.insert(new, val);
        }
    }

    let core_key = serde_yaml_ng::Value::String("flux_core".to_owned());
    if let Some(serde_yaml_ng::Value::String(core)) = map.get_mut(&core_key) {
        match core.trim() {
            "verge-mihomo" => *core = "flux-core".to_owned(),
            "verge-mihomo-alpha" => *core = "flux-core-alpha".to_owned(),
            _ => {}
        }
    }

    Ok(serde_yaml_ng::to_string(&map)?)
}

/// Backup creation strips the WebDAV credentials, so the live ones are kept.
async fn restore_backup_archive(path: PathBuf) -> Result<()> {
    let (webdav_url, webdav_username, webdav_password) = {
        let flux = Config::flux().await;
        let flux = flux.latest_arc();
        (
            flux.webdav_url.clone(),
            flux.webdav_username.clone(),
            flux.webdav_password.clone(),
        )
    };

    let home_dir = app_home_dir()?;
    AsyncHandler::spawn_blocking(move || -> Result<()> {
        let file = std::fs::File::open(&path)?;
        let mut zip = zip::ZipArchive::new(file)?;
        let has_flux_config = zip.index_for_name(crate::utils::dirs::FLUX_CONFIG).is_some();
        let has_legacy_config = zip.index_for_name("verge.yaml").is_some();
        zip.extract(&home_dir)?;
        if has_legacy_config {
            let legacy = home_dir.join("verge.yaml");
            if !has_flux_config && legacy.exists() {
                let raw = std::fs::read_to_string(&legacy)?;
                let migrated = migrate_legacy_verge_yaml(&raw)?;
                std::fs::write(home_dir.join(crate::utils::dirs::FLUX_CONFIG), migrated)?;
            }
            if legacy.exists() {
                let _ = std::fs::remove_file(&legacy);
            }
        }
        Ok(())
    })
    .await
    .map_err(|join| anyhow!("backup extraction task failed: {join}"))??;

    let _profile_write = crate::config::profiles::PROFILE_WRITE_LOCK.lock().await;
    finalize_restored_flux_config(webdav_url, webdav_username, webdav_password).await
}

#[tracing::instrument(skip_all, level = "info", fields(filename = %filename))]
pub async fn restore_webdav_backup(filename: String) -> Result<()> {
    let backup_storage_path = app_home_dir()
        .map_err(|e| anyhow::anyhow!("Failed to get app home dir: {e}"))?
        .join(filename.as_str());
    let name = filename.clone();
    backup::WebDavClient::global()
        .download(filename, backup_storage_path.clone())
        .await
        .map_err(|err| {
            logging!(
                error,
                Type::Backup,
                "Failed to download WebDAV backup file {name}: {err:#}"
            );
            err
        })?;

    let res = restore_backup_archive(backup_storage_path.clone()).await;
    let _ = backup_storage_path.remove_if_exists().await;
    res
}

pub async fn create_local_backup() -> Result<()> {
    create_local_backup_with_namer(|name| name.to_string().into())
        .await
        .map(|_| ())
}

pub async fn create_local_backup_with_namer<F>(namer: F) -> Result<String>
where
    F: FnOnce(&str) -> String,
{
    let (file_name, temp_file_path) = backup::create_backup().await.map_err(|err| {
        logging!(error, Type::Backup, "Failed to create local backup: {err:#}");
        err
    })?;

    let backup_dir = local_backup_dir()?;
    let final_name = namer(file_name.as_str());
    let target_path = backup_dir.join(final_name.as_str());

    if let Err(err) = move_file(temp_file_path.clone(), target_path.clone()).await {
        logging!(
            error,
            Type::Backup,
            "Failed to move local backup file to {}: {err:#}",
            target_path.display()
        );
        if let Err(clean_err) = temp_file_path.remove_if_exists().await {
            logging!(
                warn,
                Type::Backup,
                "Failed to remove temp backup file after move error: {clean_err:#}"
            );
        }
        return Err(err);
    }

    Ok(final_name)
}

#[tracing::instrument(skip_all, level = "info", fields(source = %source))]
pub async fn import_local_backup(source: String) -> Result<String> {
    let source_path = PathBuf::from(source.as_str());
    if !source_path.exists() {
        return Err(anyhow!("Backup file not found: {source}"));
    }
    if !source_path.is_file() {
        return Err(anyhow!("Backup path is not a file: {source}"));
    }

    let ext = source_path
        .extension()
        .and_then(|ext| ext.to_str())
        .map_or_default(|ext| ext.to_ascii_lowercase());
    if ext != "zip" {
        return Err(anyhow!("Only .zip backup files are supported"));
    }

    let file_name = source_path
        .file_name()
        .and_then(|name| name.to_str())
        .ok_or_else(|| anyhow!("Invalid backup file name"))?;

    let backup_dir = local_backup_dir()?;
    let target_path = backup_dir.join(file_name);

    if target_path == source_path {
        return Ok(file_name.to_string().into());
    }

    if let Some(parent) = target_path.parent() {
        fs::create_dir_all(parent).await?;
    }

    if target_path.exists() {
        return Err(anyhow!("Backup file already exists: {file_name}"));
    }

    fs::copy(&source_path, &target_path)
        .await
        .map_err(|err| anyhow!("Failed to import backup file: {err:#}"))?;

    Ok(file_name.to_string().into())
}

async fn move_file(from: PathBuf, to: PathBuf) -> Result<()> {
    if let Some(parent) = to.parent() {
        fs::create_dir_all(parent).await?;
    }

    match fs::rename(&from, &to).await {
        Ok(_) => Ok(()),
        Err(rename_err) => {
            // Rename can fail across filesystems; fall back to copy then remove.
            logging!(
                warn,
                Type::Backup,
                "Failed to rename backup file directly, fallback to copy/remove: {rename_err}"
            );
            fs::copy(&from, &to)
                .await
                .map_err(|err| anyhow!("Failed to copy backup file: {err:#}"))?;
            fs::remove_file(&from)
                .await
                .map_err(|err| anyhow!("Failed to remove temp backup file: {err:#}"))?;
            Ok(())
        }
    }
}

pub async fn list_local_backup() -> Result<Vec<LocalBackupFile>> {
    let backup_dir = local_backup_dir()?;
    if !backup_dir.exists() {
        return Ok(vec![]);
    }

    let mut backups = Vec::new();
    let mut dir = fs::read_dir(&backup_dir).await?;
    while let Some(entry) = dir.next_entry().await? {
        let path = entry.path();
        let metadata = entry.metadata().await?;
        if !metadata.is_file() {
            continue;
        }

        let file_name = match path.file_name().and_then(|name| name.to_str()) {
            Some(name) => name,
            None => continue,
        };
        let last_modified = metadata
            .modified()
            .map_or_default(|time| chrono::DateTime::<Utc>::from(time).to_rfc3339());
        backups.push(LocalBackupFile {
            filename: file_name.into(),
            path: path.to_string_lossy().into(),
            last_modified: last_modified.into(),
            content_length: metadata.len(),
        });
    }

    backups.sort_by(|a, b| b.filename.cmp(&a.filename));
    Ok(backups)
}

pub async fn delete_local_backup(filename: String) -> Result<()> {
    let backup_dir = local_backup_dir()?;
    let target_path = backup_dir.join(filename.as_str());
    if !target_path.exists() {
        logging!(debug, Type::Backup, "Local backup file not found: {}", filename);
        return Ok(());
    }
    target_path.remove_if_exists().await?;
    Ok(())
}

#[tracing::instrument(skip_all, level = "info", fields(filename = %filename))]
pub async fn restore_local_backup(filename: String) -> Result<()> {
    let backup_dir = local_backup_dir()?;
    let target_path = backup_dir.join(filename.as_str());
    if !target_path.exists() {
        return Err(anyhow!("Backup file not found: {}", filename));
    }

    restore_backup_archive(target_path).await
}

#[tracing::instrument(skip_all, level = "info", fields(filename = %filename, destination = %destination))]
pub async fn export_local_backup(filename: String, destination: String) -> Result<()> {
    let backup_dir = local_backup_dir()?;
    let source_path = backup_dir.join(filename.as_str());
    if !source_path.exists() {
        return Err(anyhow!("Backup file not found: {}", filename));
    }

    let dest_path = PathBuf::from(destination.as_str());
    if let Some(parent) = dest_path.parent() {
        fs::create_dir_all(parent).await?;
    }

    fs::copy(&source_path, &dest_path)
        .await
        .map(|_| ())
        .map_err(|err| anyhow!("Failed to export backup file: {err:#}"))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::migrate_legacy_verge_yaml;
    use crate::config::IFlux;

    #[test]
    fn migrates_legacy_verge_keys_and_core_names() {
        let legacy = "\
clash_core: verge-mihomo-alpha
verge_mixed_port: 7898
verge_socks_port: 7899
verge_socks_enabled: true
verge_port: 7890
verge_http_enabled: true
";
        let migrated = migrate_legacy_verge_yaml(legacy).expect("migration should succeed");
        let parsed: IFlux = serde_yaml_ng::from_str(&migrated).expect("migrated yaml should parse as IFlux");
        assert_eq!(parsed.flux_core.as_deref(), Some("flux-core-alpha"));
        assert_eq!(parsed.flux_mixed_port, Some(7898));
        assert_eq!(parsed.flux_socks_port, Some(7899));
        assert_eq!(parsed.flux_socks_enabled, Some(true));
        assert_eq!(parsed.flux_port, Some(7890));
        assert_eq!(parsed.flux_http_enabled, Some(true));
    }
}
