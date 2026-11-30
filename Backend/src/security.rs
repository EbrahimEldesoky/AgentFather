use axum::{
    body::Body,
    extract::{ConnectInfo, State},
    http::{HeaderMap, Request, StatusCode},
    middleware::Next,
    response::{IntoResponse, Json, Response},
};
use serde_json::json;
use std::{
    collections::HashMap,
    net::SocketAddr,
    path::PathBuf,
    sync::{Arc, Mutex},
    time::{Duration, Instant, SystemTime},
};

use crate::AppState;

pub struct RateLimiter {
    buckets: Mutex<HashMap<String, Vec<Instant>>>,
}

impl RateLimiter {
    pub fn new() -> Self {
        Self {
            buckets: Mutex::new(HashMap::new()),
        }
    }

    pub fn allow(&self, key: &str, max_requests: usize, window: Duration) -> bool {
        let now = Instant::now();
        let mut map = self.buckets.lock().unwrap();
        if map.len() > 5000 {
            map.retain(|_, timestamps| {
                timestamps.retain(|t| now.duration_since(*t) < window);
                !timestamps.is_empty()
            });
        }
        let entries = map.entry(key.to_string()).or_default();
        entries.retain(|t| now.duration_since(*t) < window);
        if entries.len() >= max_requests {
            return false;
        }
        entries.push(now);
        true
    }
}

fn client_ip(headers: &HeaderMap, peer: Option<SocketAddr>) -> String {
    if let Some(v) = headers.get("cf-connecting-ip").and_then(|h| h.to_str().ok()) {
        let trimmed = v.trim();
        if !trimmed.is_empty() {
            return trimmed.to_string();
        }
    }
    if let Some(v) = headers.get("x-forwarded-for").and_then(|h| h.to_str().ok()) {
        if let Some(first) = v.split(',').next() {
            let trimmed = first.trim();
            if !trimmed.is_empty() {
                return trimmed.to_string();
            }
        }
    }
    if let Some(v) = headers.get("x-real-ip").and_then(|h| h.to_str().ok()) {
        let trimmed = v.trim();
        if !trimmed.is_empty() {
            return trimmed.to_string();
        }
    }
    peer.map(|p| p.ip().to_string())
        .unwrap_or_else(|| "unknown".to_string())
}

pub fn check_internal_request(headers: &HeaderMap, peer: Option<SocketAddr>) -> bool {
    let has_proxy_header = [
        "x-forwarded-for",
        "forwarded",
        "cf-connecting-ip",
        "x-real-ip",
        "x-forwarded-host",
        "cf-ray",
    ]
    .iter()
    .any(|h| headers.contains_key(*h));

    let is_loopback = peer.map(|addr| addr.ip().is_loopback()).unwrap_or(false);
    is_loopback && !has_proxy_header
}

pub async fn require_internal_loopback(
    req: Request<Body>,
    next: Next,
) -> Result<Response, (StatusCode, Json<serde_json::Value>)> {
    let peer = req
        .extensions()
        .get::<ConnectInfo<SocketAddr>>()
        .map(|ci| ci.0);

    if !check_internal_request(req.headers(), peer) {
        return Err((
            StatusCode::FORBIDDEN,
            Json(json!({"error": "Forbidden: internal endpoint"})),
        ));
    }

    Ok(next.run(req).await)
}

async fn enforce_rate_limit(
    state: Arc<AppState>,
    bucket: &str,
    max_requests: usize,
    window_secs: u64,
    req: Request<Body>,
    next: Next,
) -> Response {
    let peer = req
        .extensions()
        .get::<ConnectInfo<SocketAddr>>()
        .map(|ci| ci.0);
    let ip = client_ip(req.headers(), peer);
    let key = format!("{}:{}", bucket, ip);

    if !state
        .rate_limiter
        .allow(&key, max_requests, Duration::from_secs(window_secs))
    {
        return (
            StatusCode::TOO_MANY_REQUESTS,
            Json(json!({"error": "Too many requests. Please wait a moment and try again."})),
        )
            .into_response();
    }

    next.run(req).await
}

pub async fn rate_limit_auth(
    State(state): State<Arc<AppState>>,
    req: Request<Body>,
    next: Next,
) -> Response {
    enforce_rate_limit(state, "auth", 15, 60, req, next).await
}

pub async fn rate_limit_otp(
    State(state): State<Arc<AppState>>,
    req: Request<Body>,
    next: Next,
) -> Response {
    enforce_rate_limit(state, "otp", 5, 60, req, next).await
}

pub async fn rate_limit_chat(
    State(state): State<Arc<AppState>>,
    req: Request<Body>,
    next: Next,
) -> Response {
    enforce_rate_limit(state, "chat", 30, 60, req, next).await
}

pub fn schedule_temp_file_cleanup(path: PathBuf) {
    tokio::spawn(async move {
        tokio::time::sleep(Duration::from_secs(15)).await;
        let _ = std::fs::remove_file(&path);
    });
}

pub fn spawn_audio_cleanup_task(audio_dir: PathBuf) {
    tokio::spawn(async move {
        let max_age = Duration::from_secs(24 * 60 * 60);
        loop {
            cleanup_old_audio(&audio_dir, max_age);
            tokio::time::sleep(Duration::from_secs(60 * 60)).await;
        }
    });
}

fn cleanup_old_audio(audio_dir: &PathBuf, max_age: Duration) {
    let Ok(entries) = std::fs::read_dir(audio_dir) else {
        return;
    };
    let now = SystemTime::now();
    for entry in entries.flatten() {
        let path = entry.path();
        if !path.is_file() {
            continue;
        }
        let ext = path
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("")
            .to_ascii_lowercase();
        if !matches!(ext.as_str(), "ogg" | "mp3" | "wav") {
            continue;
        }
        if let Ok(meta) = entry.metadata() {
            if let Ok(modified) = meta.modified() {
                if let Ok(age) = now.duration_since(modified) {
                    if age > max_age {
                        let _ = std::fs::remove_file(&path);
                    }
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::http::HeaderValue;

    #[test]
    fn rate_limiter_blocks_over_limit_within_window() {
        let rl = RateLimiter::new();
        let win = Duration::from_secs(60);
        assert!(rl.allow("otp:1.2.3.4", 3, win));
        assert!(rl.allow("otp:1.2.3.4", 3, win));
        assert!(rl.allow("otp:1.2.3.4", 3, win));
        assert!(!rl.allow("otp:1.2.3.4", 3, win));
        assert!(rl.allow("otp:5.6.7.8", 3, win));
    }

    #[test]
    fn internal_request_blocks_non_loopback_and_proxy_headers() {
        let empty_headers = HeaderMap::new();
        let loopback: SocketAddr = "127.0.0.1:40000".parse().unwrap();
        let external: SocketAddr = "172.18.0.5:12345".parse().unwrap();

        assert!(!check_internal_request(&empty_headers, None));
        assert!(!check_internal_request(&empty_headers, Some(external)));
        assert!(check_internal_request(&empty_headers, Some(loopback)));

        let mut proxied = HeaderMap::new();
        proxied.insert("x-forwarded-for", HeaderValue::from_static("1.2.3.4"));
        assert!(!check_internal_request(&proxied, Some(loopback)));

        let mut cf_proxied = HeaderMap::new();
        cf_proxied.insert("cf-connecting-ip", HeaderValue::from_static("8.8.8.8"));
        assert!(!check_internal_request(&cf_proxied, Some(loopback)));
    }

    #[test]
    fn client_ip_prefers_forwarded_headers() {
        let mut h = HeaderMap::new();
        h.insert("x-forwarded-for", HeaderValue::from_static("203.0.113.10, 10.0.0.1"));
        assert_eq!(client_ip(&h, None), "203.0.113.10");

        h.insert("cf-connecting-ip", HeaderValue::from_static("198.51.100.7"));
        assert_eq!(client_ip(&h, None), "198.51.100.7");
    }
}
