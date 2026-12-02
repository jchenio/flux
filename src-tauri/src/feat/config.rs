use crate::config::{Config, IFlux};
use anyhow::Result;
use flux_draft::SharedDraft;
use serde_yaml_ng::Mapping;
use tokio::sync::MutexGuard;

pub async fn patch_flux_core(patch: &Mapping) -> Result<()> {
    let config_write = Config::try_lock_config_write()?;
    super::executor::apply(
        &config_write,
        super::executor::Patch::Core(patch),
        super::effects::flux_effects_core(patch),
    )
    .await
}

/// Apply a patch, then reconcile TUN when its setting changes.
///
/// TUN patches do not always produce a Run State transition, so reconciliation is explicit.
pub async fn patch_flux(patch: &IFlux, not_save_file: bool) -> Result<()> {
    apply_flux_patch(patch, not_save_file).await?;
    if patch.enable_tun_mode.is_some() {
        super::reconcile_tun_availability().await;
    }
    Ok(())
}

/// Apply a patch without post-update reconciliation.
pub(super) async fn apply_flux_patch(patch: &IFlux, not_save_file: bool) -> Result<()> {
    let config_write = Config::lock_config_write().await;
    apply_flux_patch_locked(&config_write, patch, not_save_file).await
}

/// Apply a patch with the shared configuration write lock already held.
/// Callers must pass the guard returned by [`Config::lock_config_write`].
pub(super) async fn apply_flux_patch_locked(
    _config_write: &MutexGuard<'_, ()>,
    patch: &IFlux,
    not_save_file: bool,
) -> Result<()> {
    super::executor::apply(
        _config_write,
        super::executor::Patch::App {
            patch,
            persist: !not_save_file,
        },
        super::effects::flux_effects(patch),
    )
    .await
}

pub async fn fetch_flux_config() -> Result<SharedDraft<IFlux>> {
    let draft = Config::flux().await;
    let data = draft.data_arc();
    Ok(data)
}
