mod auth;
mod chat;
mod db;
mod key_pool;
mod security;
mod whatsapp;

use axum::{
    http::{header, HeaderValue, Method},
    middleware,
    routing::{delete, get, post, put},
    Json, Router,
};
use serde_json::json;
use std::{net::SocketAddr, path::PathBuf, sync::Arc};
use tower_http::{
    cors::{AllowOrigin, CorsLayer},
    services::{ServeDir, ServeFile},
};

use db::Database;
use key_pool::KeyPool;
use security::RateLimiter;

pub struct AppState {
    pub db: Database,
    pub key_pool: KeyPool,
    pub rate_limiter: RateLimiter,
}

async fn health_handler() -> Json<serde_json::Value> {
    Json(json!({"status": "ok", "service": "Agent Father"}))
}

fn is_allowed_origin(origin: &HeaderValue, extra_origins: &[String]) -> bool {
    let Ok(s) = origin.to_str() else {
        return false;
    };
    if s == "https://agentfather.82.112.253.149.sslip.io"
        || s.starts_with("http://localhost:")
        || s == "http://localhost"
        || s.starts_with("http://127.0.0.1:")
        || s == "http://127.0.0.1"
        || (s.starts_with("https://") && s.ends_with(".trycloudflare.com"))
    {
        return true;
    }
    extra_origins.iter().any(|allowed| allowed == s)
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    let db_path = std::env::var("DATABASE_PATH")
        .unwrap_or_else(|_| "/app/data/agentfather.db".to_string());
    let db = Database::open(&db_path).expect("Failed to open SQLite database");
    let key_pool = KeyPool::new();
    let rate_limiter = RateLimiter::new();
    let state = Arc::new(AppState {
        db,
        key_pool,
        rate_limiter,
    });

    let audio_dir = std::env::var("AUDIO_DIR")
        .unwrap_or_else(|_| "/app/hermes_data/audio".to_string());
    security::spawn_audio_cleanup_task(PathBuf::from(&audio_dir));

    let frontend_dist = std::env::var("FRONTEND_DIST")
        .unwrap_or_else(|_| "/app/frontend/dist".to_string());
    let assets_dir = std::env::var("ASSETS_DIR")
        .unwrap_or_else(|_| "/app/assets".to_string());

    let spa_service = ServeDir::new(&frontend_dist)
        .not_found_service(ServeFile::new(format!("{}/index.html", frontend_dist)));

    let extra_origins: Vec<String> = std::env::var("ALLOWED_ORIGINS")
        .unwrap_or_default()
        .split(',')
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .collect();

    let cors = CorsLayer::new()
        .allow_origin(AllowOrigin::predicate(move |origin, _| {
            is_allowed_origin(origin, &extra_origins)
        }))
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::PUT,
            Method::DELETE,
            Method::OPTIONS,
        ])
        .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE]);

    let auth_rate_limited = Router::new()
        .route("/api/auth/signup", post(auth::signup_handler))
        .route("/api/auth/login", post(auth::login_handler))
        .layer(middleware::from_fn_with_state(
            state.clone(),
            security::rate_limit_auth,
        ));

    let otp_rate_limited = Router::new()
        .route(
            "/api/whatsapp/request-otp",
            post(whatsapp::request_otp_handler),
        )
        .route(
            "/api/whatsapp/verify-otp",
            post(whatsapp::verify_otp_handler),
        )
        .layer(middleware::from_fn_with_state(
            state.clone(),
            security::rate_limit_otp,
        ));

    let chat_rate_limited = Router::new()
        .route("/api/chat", post(chat::chat_handler))
        .route("/api/chat/transcribe", post(chat::transcribe_audio_handler))
        .layer(middleware::from_fn_with_state(
            state.clone(),
            security::rate_limit_chat,
        ));

    let internal_routes = Router::new()
        .route("/internal/llm/v1/models", get(key_pool::openai_models_handler))
        .route(
            "/internal/llm/v1/chat/completions",
            post(key_pool::openai_chat_handler),
        )
        .route("/internal/tts", post(key_pool::internal_tts_handler))
        .route("/internal/keys/status", get(key_pool::key_pool_status_handler))
        .route("/internal/whatsapp/send", post(whatsapp::internal_send_handler))
        .layer(middleware::from_fn(security::require_internal_loopback));

    let app = Router::new()
        .route("/api/health", get(health_handler))
        .merge(auth_rate_limited)
        .route("/api/auth/logout", post(auth::logout_handler))
        .route("/api/auth/me", get(auth::me_handler))
        .route("/api/auth/google/status", get(auth::google_auth_status_handler))
        .route("/api/auth/google", get(auth::google_auth_start_handler))
        .route("/api/auth/google/callback", get(auth::google_callback_handler))
        .route("/api/gmail/messages", get(auth::gmail_messages_handler))
        .merge(otp_rate_limited)
        .merge(chat_rate_limited)
        .route("/api/chat/history", get(chat::chat_history_handler))
        .route("/api/chat/sessions", get(chat::list_sessions_handler))
        .route("/api/chat/sessions", post(chat::create_session_handler))
        .route("/api/chat/sessions/{id}", delete(chat::delete_session_handler))
        // Sub-Agents
        .route("/api/sub-agents", get(chat::list_subagents_handler))
        .route("/api/sub-agents", post(chat::create_subagent_handler))
        .route("/api/sub-agents/{id}", put(chat::update_subagent_handler))
        .route("/api/sub-agents/{id}", delete(chat::delete_subagent_handler))
        .route("/api/sub-agents/{id}/share", post(chat::share_subagent_handler))
        .merge(internal_routes)
        // Static assets & SPA
        .nest_service("/brand-assets", ServeDir::new(&assets_dir))
        .nest_service("/media-audio", ServeDir::new(&audio_dir))
        .fallback_service(spa_service)
        .layer(cors)
        .with_state(state);

    let addr = "0.0.0.0:8090";
    tracing::info!("Agent Father Backend listening on http://{}", addr);
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(
        listener,
        app.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .await
    .unwrap();
}
