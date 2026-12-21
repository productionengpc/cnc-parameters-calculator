use std::env;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::thread;
use std::time::Duration;
use cnc_parameters_calculator::cli;
use cnc_parameters_calculator::server::http::{bind_listener, start_with_listener, ServerConfig};

fn main() {
    let args: Vec<String> = env::args().collect();

    // Determine paths relative to current executable or current working directory
    let exe_dir = env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(|p| p.to_path_buf()))
        .unwrap_or_else(|| PathBuf::from("."));

    // Candidate locations for static/ and tools/
    let static_dir = find_dir(&exe_dir, "static");
    let tools_dir = find_dir(&exe_dir, "tools");

    // CLI mode check
    if args.iter().any(|a| a == "--cli" || a == "-i" || a == "cli") {
        cli::interactive::run_interactive_cli(&tools_dir);
        return;
    }

    if args.iter().any(|a| a == "--help" || a == "-h") {
        print_help();
        return;
    }

    let port: u16 = args
        .iter()
        .position(|a| a == "--port" || a == "-p")
        .and_then(|idx| args.get(idx + 1))
        .and_then(|p| p.parse().ok())
        .unwrap_or(8080);

    let no_browser = args.iter().any(|a| a == "--no-browser" || a == "-n");

    let host = "127.0.0.1";
    let (listener, actual_port) = match bind_listener(host, port) {
        Ok(res) => res,
        Err(e) => {
            eprintln!("Failed to bind network port: {}", e);
            launch_browser_app(port);
            return;
        }
    };

    println!();
    println!("  ================================================================");
    println!("  🚀 CNC Parameters Calculator — Milling, Drilling, Tapping & Turning");
    println!("  🦀 Native Rust Core & High-Performance Embedded Server");
    println!("  ================================================================");
    println!("  • Static Directory : {:?}", static_dir);
    println!("  • Tools Directory  : {:?}", tools_dir);
    println!("  • Server Address   : http://127.0.0.1:{}", actual_port);
    println!("  • CLI Mode         : Run with `--cli` for terminal interactive tool");
    println!("  ================================================================");

    // Launch desktop app window in background thread
    if !no_browser {
        let launch_port = actual_port;
        thread::spawn(move || {
            thread::sleep(Duration::from_millis(200));
            launch_browser_app(launch_port);
        });
    }

    let config = ServerConfig {
        host: host.to_string(),
        port: actual_port,
        static_dir,
        tools_dir,
    };

    if let Err(e) = start_with_listener(listener, config) {
        eprintln!("Error running server: {}", e);
    }
}

fn find_dir(base: &Path, name: &str) -> PathBuf {
    let local = PathBuf::from(name);
    if local.is_dir() {
        return local;
    }
    let from_exe = base.join(name);
    if from_exe.is_dir() {
        return from_exe;
    }
    // Also check parent (target/debug/../../static)
    if let Some(parent) = base.parent().and_then(|p| p.parent()) {
        let from_parent = parent.join(name);
        if from_parent.is_dir() {
            return from_parent;
        }
    }
    local
}

fn launch_browser_app(port: u16) {
    let url = format!("http://127.0.0.1:{}", port);

    #[cfg(target_os = "windows")]
    {
        let brave_path = r"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe";
        let chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe";
        let edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe";
        let edge_path64 = r"C:\Program Files\Microsoft\Edge\Application\msedge.exe";

        let browsers = [brave_path, chrome_path, edge_path, edge_path64];
        let app_arg = format!("--app={}", url);

        for browser in &browsers {
            if Path::new(browser).exists() {
                if let Ok(mut child) = Command::new(browser)
                    .args(&[&app_arg, "--window-size=1380,900"])
                    .spawn()
                {
                    thread::sleep(Duration::from_millis(250));
                    if let Ok(None) = child.try_wait() {
                        return;
                    }
                }
            }
        }

        // Fallback to default browser
        let _ = Command::new("cmd")
            .args(&["/C", "start", "", &url])
            .spawn();
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = Command::new("xdg-open").arg(&url).spawn();
    }
}

fn print_help() {
    println!("CNC Parameters Calculator — Rust CNC Engineering Suite");
    println!();
    println!("Usage:");
    println!("  cnc_parameters_calculator [OPTIONS]");
    println!();
    println!("Options:");
    println!("  -i, --cli           Run the interactive terminal CLI menu");
    println!("  -p, --port <PORT>   Specify HTTP server port (default: 8080)");
    println!("  -n, --no-browser    Start server without automatically opening browser");
    println!("  -h, --help          Show this help message");
}
