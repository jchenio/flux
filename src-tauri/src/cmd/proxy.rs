use super::CmdResult;
use crate::{cmd::StringifyErr as _, config::Config, core::handle::Handle};
use flux_proxy_view::ProxyViewV1;

/// Merges one selection pair into fresh backend state to avoid stale-list overwrites.
#[tauri::command]
#[specta::specta]
pub async fn record_selected_node(group_name: String, node: String) -> CmdResult<()> {
    crate::config::profiles::record_selected_node(&group_name, &node)
        .await
        .stringify_err()
}

#[tauri::command]
#[specta::specta]
pub async fn switch_proxy_node(group_name: String, proxy_name: String, unfix: bool) -> CmdResult<()> {
    crate::feat::switch_proxy_node(&group_name, &proxy_name, unfix)
        .await
        .stringify_err()
}

#[tauri::command]
#[specta::specta]
pub async fn get_proxy_view() -> CmdResult<ProxyViewV1> {
    let runtime = Config::runtime().await.latest_arc();
    let flux_core = Handle::flux_core();
    crate::feat::proxy_view::load_proxy_view(
        runtime.config.as_ref(),
        flux_core.get_proxies(),
        flux_core.get_proxy_providers(),
    )
    .await
    .stringify_err()
}
