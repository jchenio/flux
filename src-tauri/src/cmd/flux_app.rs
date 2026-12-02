use super::{CmdResult, proxy_aware_error};
use crate::{
    cmd::StringifyErr as _,
    config::IFlux,
    core::notification::{self, FailedOperation},
    feat,
};
use flux_draft::SharedDraft;

/// 获取Flux配置
#[tauri::command]
#[specta::specta]
pub async fn get_flux_config() -> CmdResult<SharedDraft<IFlux>> {
    feat::fetch_flux_config().await.stringify_err()
}

/// 修改Flux配置
#[tauri::command]
#[specta::specta]
pub async fn patch_flux_config(payload: IFlux) -> CmdResult {
    let operation = system_proxy_operation(&payload);
    let result = match operation {
        Some(operation) => notification::asking_for(operation, Box::pin(feat::patch_flux(&payload, false))).await,
        None => feat::patch_flux(&payload, false).await,
    };
    result.map_err(|error| proxy_aware_error(&error).asking_for(operation))
}

/// Extract a system proxy operation from a Flux patch.
const fn system_proxy_operation(payload: &IFlux) -> Option<FailedOperation> {
    match payload.enable_system_proxy {
        Some(true) => Some(FailedOperation::SystemProxyEnable),
        Some(false) => Some(FailedOperation::SystemProxyDisable),
        None => None,
    }
}
