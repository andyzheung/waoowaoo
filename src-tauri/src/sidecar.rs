//! Sidecar Lifecycle Management
//!
//! 管理 Node.js Sidecar (Next.js Server) 的启动和停止

use std::sync::atomic::{AtomicBool, AtomicU16, Ordering};
use std::time::Duration;

use tauri::{AppHandle, Manager};
use tauri_plugin_shell::ShellExt;
use tokio::sync::RwLock;
use tokio::time::sleep;

// Sidecar 状态
static SIDECAR_RUNNING: AtomicBool = AtomicBool::new(false);
static SIDECAR_PORT: AtomicU16 = AtomicU16::new(0);
static SIDECAR_PID: RwLock<Option<u32>> = RwLock::const_new(None);

/// 获取 Sidecar 端口
pub fn get_sidecar_port() -> u16 {
    SIDECAR_PORT.load(Ordering::Relaxed)
}

/// 检查 Sidecar 是否运行中
pub fn is_sidecar_running() -> bool {
    SIDECAR_RUNNING.load(Ordering::Relaxed)
}

/// 启动 Sidecar
pub async fn start_sidecar(app: AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    if SIDECAR_RUNNING.load(Ordering::Relaxed) {
        log::info!("[Sidecar] Already running");
        return Ok(());
    }

    log::info!("[Sidecar] Starting...");

    // 获取可用端口
    let port = portpicker::pick_unused_port().ok_or("No available port found")?;
    SIDECAR_PORT.store(port, Ordering::Relaxed);

    log::info!("[Sidecar] Using port: {}", port);

    // 获取应用数据目录
    let app_data_dir = app.path().app_data_dir()?;
    std::fs::create_dir_all(&app_data_dir)?;

    let data_dir = app_data_dir.to_string_lossy().to_string();
    let db_path = format!("{}/data/waoowaoo.db", data_dir);
    let upload_dir = format!("{}/uploads", data_dir);

    // 创建必要目录
    std::fs::create_dir_all(format!("{}/data", data_dir))?;
    std::fs::create_dir_all(&upload_dir)?;

    log::info!("[Sidecar] Data directory: {}", data_dir);
    log::info!("[Sidecar] Database path: {}", db_path);

    // 设置环境变量
    std::env::set_var("APP_MODE", "desktop");
    std::env::set_var("TAURI_ENABLED", "true");
    std::env::set_var("PORT", port.to_string());
    std::env::set_var("DATABASE_URL", format!("file:{}", db_path));
    std::env::set_var("UPLOAD_DIR", upload_dir);
    std::env::set_var("STORAGE_TYPE", "local");
    std::env::set_var("BILLING_MODE", "OFF");
    std::env::set_var("NEXTAUTH_URL", format!("http://localhost:{}", port));

    // 生成 NEXTAUTH_SECRET（如果没有）
    let secret_path = format!("{}/.nextauth_secret", data_dir);
    if !std::path::Path::new(&secret_path).exists() {
        let secret = generate_random_secret();
        std::fs::write(&secret_path, &secret)?;
        log::info!("[Sidecar] Generated new NEXTAUTH_SECRET");
    }
    let secret = std::fs::read_to_string(&secret_path)?;
    std::env::set_var("NEXTAUTH_SECRET", secret);

    // 启动 Sidecar
    let shell = app.shell();
    let sidecar = shell.sidecar("node-server")?;

    let (mut rx, _child) = sidecar.spawn()?;

    SIDECAR_RUNNING.store(true, Ordering::Relaxed);

    // 在后台监听 Sidecar 输出
    tauri::async_runtime::spawn(async move {
        use tauri_plugin_shell::process::CommandEvent;

        while let Some(event) = rx.recv().await {
            match event {
                CommandEvent::Stdout(line) => {
                    log::info!("[Sidecar] {}", String::from_utf8_lossy(&line));
                }
                CommandEvent::Stderr(line) => {
                    log::warn!("[Sidecar] {}", String::from_utf8_lossy(&line));
                }
                CommandEvent::Error(err) => {
                    log::error!("[Sidecar] Error: {}", err);
                }
                CommandEvent::Terminated(payload) => {
                    log::info!("[Sidecar] Terminated with code: {:?}", payload.code);
                    SIDECAR_RUNNING.store(false, Ordering::Relaxed);
                    break;
                }
                _ => {}
            }
        }
    });

    // 等待 Sidecar 就绪
    log::info!("[Sidecar] Waiting for server to be ready...");
    let ready = wait_for_server(port, Duration::from_secs(30)).await;

    if ready {
        log::info!("[Sidecar] Server is ready on port {}", port);

        // 更新 WebView URL
        if let Some(window) = app.get_webview_window("main") {
            let url = format!("http://localhost:{}", port);
            let _ = window.eval(&format!("window.location.href = '{}'", url));
        }
    } else {
        log::error!("[Sidecar] Server failed to start within timeout");
        return Err("Sidecar failed to start".into());
    }

    Ok(())
}

/// 停止 Sidecar
pub async fn stop_sidecar(app: &AppHandle) {
    if !SIDECAR_RUNNING.load(Ordering::Relaxed) {
        return;
    }

    log::info!("[Sidecar] Stopping...");

    // 发送关闭信号
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.eval("window.__SIDECAR_SHUTDOWN__ = true");
    }

    // 等待 Sidecar 优雅关闭
    sleep(Duration::from_secs(2)).await;

    SIDECAR_RUNNING.store(false, Ordering::Relaxed);
    log::info!("[Sidecar] Stopped");
}

/// 等待服务器就绪
async fn wait_for_server(port: u16, timeout: Duration) -> bool {
    let start = std::time::Instant::now();
    let url = format!("http://localhost:{}/api/health", port);

    while start.elapsed() < timeout {
        match reqwest::get(&url).await {
            Ok(resp) if resp.status().is_success() => return true,
            _ => sleep(Duration::from_millis(500)).await,
        }
    }

    false
}

/// 生成随机密钥
fn generate_random_secret() -> String {
    const CHARSET: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let mut rng = rand::thread_rng();

    (0..64)
        .map(|_| {
            let idx = rng.gen_range(0..CHARSET.len());
            CHARSET[idx] as char
        })
        .collect()
}

// 添加 rand 依赖
mod rand {
    use std::time::{SystemTime, UNIX_EPOCH};

    pub struct ThreadRng;

    pub fn thread_rng() -> ThreadRng {
        ThreadRng
    }

    impl ThreadRng {
        pub fn gen_range(&mut self, range: std::ops::Range<usize>) -> usize {
            let now = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_nanos() as usize;
            now % range.len() + range.start
        }
    }

    pub trait Rng {
        fn gen_range(&mut self, range: std::ops::Range<usize>) -> usize;
    }

    impl Rng for ThreadRng {
        fn gen_range(&mut self, range: std::ops::Range<usize>) -> usize {
            ThreadRng::gen_range(self, range)
        }
    }
}
