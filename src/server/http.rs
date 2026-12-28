use std::fs;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::thread;
use std::time::Duration;
use super::api::handle_api;

pub struct ServerConfig {
    pub host: String,
    pub port: u16,
    pub static_dir: PathBuf,
    pub tools_dir: PathBuf,
}

pub fn bind_listener(host: &str, preferred_port: u16) -> Result<(TcpListener, u16), Box<dyn std::error::Error>> {
    if let Ok(listener) = TcpListener::bind(format!("{}:{}", host, preferred_port)) {
        let p = listener.local_addr()?.port();
        return Ok((listener, p));
    }
    for p in (preferred_port + 1)..=(preferred_port + 20) {
        if let Ok(listener) = TcpListener::bind(format!("{}:{}", host, p)) {
            let actual = listener.local_addr()?.port();
            return Ok((listener, actual));
        }
    }
    let listener = TcpListener::bind(format!("{}:0", host))?;
    let actual = listener.local_addr()?.port();
    Ok((listener, actual))
}

pub fn start_server(config: ServerConfig) -> Result<(), Box<dyn std::error::Error>> {
    let (listener, port) = bind_listener(&config.host, config.port)?;
    let mut actual_config = config;
    actual_config.port = port;
    start_with_listener(listener, actual_config)
}

pub fn start_with_listener(listener: TcpListener, config: ServerConfig) -> Result<(), Box<dyn std::error::Error>> {
    let local_port = listener.local_addr()?.port();
    println!("  ================================================================");
    println!("  ⚡ CNC Parameters Calculator — Rust Desktop Server Running!");
    println!("  🚀 URL: http://127.0.0.1:{}", local_port);
    println!("  ================================================================");

    let config_arc = Arc::new(config);

    for stream in listener.incoming() {
        match stream {
            Ok(stream) => {
                let cfg = Arc::clone(&config_arc);
                thread::spawn(move || {
                    handle_connection(stream, &cfg);
                });
            }
            Err(e) => {
                eprintln!("Connection failed: {}", e);
            }
        }
    }

    Ok(())
}

fn handle_connection(mut stream: TcpStream, config: &ServerConfig) {
    let _ = stream.set_read_timeout(Some(Duration::from_secs(3)));

    const MAX_REQUEST_BYTES: usize = 1024 * 1024;
    let mut data: Vec<u8> = Vec::with_capacity(4096);
    let mut chunk = [0u8; 4096];
    let mut header_end: Option<usize> = None;
    let mut content_length: usize = 0;
    let mut sent_continue = false;

    loop {
        match stream.read(&mut chunk) {
            Ok(0) => break,
            Ok(n) => {
                data.extend_from_slice(&chunk[..n]);
                if data.len() > MAX_REQUEST_BYTES {
                    return;
                }
                if header_end.is_none() {
                    if let Some(pos) = find_header_body_split(&data) {
                        header_end = Some(pos);
                        let header_str = String::from_utf8_lossy(&data[..pos]);
                        for line in header_str.lines() {
                            if let Some((k, v)) = line.split_once(':') {
                                let key_lower = k.trim().to_ascii_lowercase();
                                if key_lower == "content-length" {
                                    content_length = v.trim().parse::<usize>().unwrap_or(0);
                                } else if key_lower == "expect"
                                    && v.trim().eq_ignore_ascii_case("100-continue")
                                    && !sent_continue
                                {
                                    let _ = stream.write_all(b"HTTP/1.1 100 Continue\r\n\r\n");
                                    let _ = stream.flush();
                                    sent_continue = true;
                                }
                            }
                        }
                    }
                }
                if let Some(pos) = header_end {
                    if data.len() >= pos + content_length {
                        break;
                    }
                }
            }
            Err(_) => break,
        }
    }

    if data.is_empty() {
        return;
    }

    let head_slice = match header_end {
        Some(pos) => &data[..pos],
        None => &data[..],
    };
    let request_str = String::from_utf8_lossy(head_slice);
    let mut lines = request_str.lines();
    let request_line = match lines.next() {
        Some(line) => line,
        None => return,
    };

    let parts: Vec<&str> = request_line.split_whitespace().collect();
    if parts.len() < 2 {
        return;
    }
    let method = parts[0];
    let raw_path = parts[1];

    // Strip query parameters
    let path = raw_path.split('?').next().unwrap_or(raw_path);

    // Handle OPTIONS preflight
    if method == "OPTIONS" {
        let response = "HTTP/1.1 204 No Content\r\n\
Access-Control-Allow-Origin: *\r\n\
Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS\r\n\
Access-Control-Allow-Headers: Content-Type\r\n\
\r\n";
        let _ = stream.write_all(response.as_bytes());
        return;
    }

    // Route API requests
    if path.starts_with("/api") {
        let body_bytes = if let Some(pos) = header_end {
            let end = (pos + content_length).min(data.len());
            if content_length > 0 {
                &data[pos..end]
            } else {
                &data[pos..]
            }
        } else {
            &[]
        };

        let api_resp = handle_api(method, path, body_bytes, &config.tools_dir);
        send_response(&mut stream, api_resp.status, api_resp.content_type, &api_resp.body);
        return;
    }

    // Serve static files
    serve_static_file(&mut stream, path, &config.static_dir);
}

fn find_header_body_split(buf: &[u8]) -> Option<usize> {
    for i in 0..buf.len().saturating_sub(3) {
        if buf[i] == b'\r' && buf[i + 1] == b'\n' && buf[i + 2] == b'\r' && buf[i + 3] == b'\n' {
            return Some(i + 4);
        }
    }
    None
}

fn serve_static_file(stream: &mut TcpStream, req_path: &str, static_dir: &Path) {
    let rel_path = if req_path == "/" || req_path.is_empty() {
        "index.html"
    } else {
        req_path.trim_start_matches('/')
    };

    let safe_rel = sanitize_path(rel_path);
    let full_path = static_dir.join(&safe_rel);

    if full_path.is_file() {
        match fs::read(&full_path) {
            Ok(content) => {
                let content_type = mime_for_path(&full_path);
                send_response(stream, 200, content_type, &content);
            }
            Err(_) => {
                let err_msg = b"403 Forbidden";
                send_response(stream, 403, "text/plain", err_msg);
            }
        }
    } else {
        // Fallback to index.html for SPA/client routing
        let index_path = static_dir.join("index.html");
        if index_path.is_file() {
            if let Ok(content) = fs::read(&index_path) {
                send_response(stream, 200, "text/html; charset=utf-8", &content);
                return;
            }
        }
        let not_found = b"404 Not Found";
        send_response(stream, 404, "text/plain", not_found);
    }
}

fn sanitize_path(p: &str) -> PathBuf {
    let mut clean = PathBuf::new();
    for part in p.split('/') {
        if part == ".." || part.is_empty() || part == "." {
            continue;
        }
        clean.push(part);
    }
    clean
}

fn mime_for_path(p: &Path) -> &'static str {
    match p.extension().and_then(|ext| ext.to_str()).unwrap_or("") {
        "html" | "htm" => "text/html; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "js" => "application/javascript; charset=utf-8",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "ico" => "image/x-icon",
        "svg" => "image/svg+xml",
        "json" => "application/json; charset=utf-8",
        "woff2" => "font/woff2",
        "woff" => "font/woff",
        "ttf" => "font/ttf",
        _ => "application/octet-stream",
    }
}

fn send_response(stream: &mut TcpStream, status: u16, content_type: &str, body: &[u8]) {
    let status_line = match status {
        200 => "200 OK",
        201 => "201 Created",
        204 => "204 No Content",
        400 => "400 Bad Request",
        403 => "403 Forbidden",
        404 => "404 Not Found",
        500 => "500 Internal Server Error",
        _ => "200 OK",
    };

    let header = format!(
        "HTTP/1.1 {}\r\n\
Content-Type: {}\r\n\
Content-Length: {}\r\n\
Access-Control-Allow-Origin: *\r\n\
Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS\r\n\
Access-Control-Allow-Headers: Content-Type\r\n\
Connection: close\r\n\
\r\n",
        status_line,
        content_type,
        body.len()
    );

    let _ = stream.write_all(header.as_bytes());
    let _ = stream.write_all(body);
}
