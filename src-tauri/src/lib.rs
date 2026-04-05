//! Waoowaoo Desktop Application
//!
//! Tauri 2.0 桌面应用入口

mod sidecar;

use tauri::Manager;
use tauri_plugin_log::{Target, TargetKind};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_log::Builder::default()
                .level(log::LevelFilter::Info)
                .targets([
                    Target::new(TargetKind::Stdout),
                    Target::new(TargetKind::Webview),
                ])
                .build(),
        )
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|app| {
            let handle = app.handle().clone();

            // Dev 模式下跳过 Sidecar（前端通过 devUrl 直接加载）
            // Production 模式下启动 Sidecar (Node.js + Next.js)
            #[cfg(not(debug_assertions))]
            tauri::async_runtime::spawn(async move {
                if let Err(e) = sidecar::start_sidecar(handle).await {
                    log::error!("Failed to start sidecar: {}", e);
                }
            });

            #[cfg(debug_assertions)]
            log::info!("Dev mode: skipping sidecar, using devUrl");

            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { .. } = event {
                // 关闭窗口时停止 Sidecar
                let app_handle = window.app_handle().clone();
                tauri::async_runtime::spawn(async move {
                    sidecar::stop_sidecar(&app_handle).await;
                });
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
