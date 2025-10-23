/**
 * Video Recording Module
 * Handles the recording session, frame capture, and video encoding
 */

use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use chrono::Utc;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecordingConfig {
    pub fps: u32,
    pub quality: String,
    pub source_id: String,
    pub include_audio: bool,
    pub include_system_audio: bool,
    pub output_format: String,
    pub output_path: String,
    pub cursor_effects: CursorEffectsConfig,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CursorEffectsConfig {
    pub enable_pan: bool,
    pub pan_speed: f32,
    pub pan_smoothing: f32,
    pub enable_zoom: bool,
    pub zoom_level: f32,
    pub zoom_on_click: bool,
    pub enable_spotlight: bool,
    pub spotlight_radius: f32,
    pub spotlight_intensity: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecordingResult {
    pub success: bool,
    pub output_file: Option<String>,
    pub error: Option<String>,
    pub duration: Option<u64>,
    pub frame_count: Option<u32>,
}

#[derive(Debug, Clone)]
struct RecordingSession {
    config: RecordingConfig,
    start_time: i64,
    frame_count: u32,
    is_paused: bool,
}

lazy_static::lazy_static! {
    static ref CURRENT_SESSION: Arc<Mutex<Option<RecordingSession>>> = Arc::new(Mutex::new(None));
}

/// Start a new recording session
#[tauri::command]
pub async fn start_recording(config: RecordingConfig) -> Result<(), String> {
    let mut session = CURRENT_SESSION
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    
    if session.is_some() {
        return Err("Recording already in progress".to_string());
    }
    
    // Validate config
    if config.source_id.is_empty() {
        return Err("No source selected".to_string());
    }
    
    // Create new session
    *session = Some(RecordingSession {
        config: config.clone(),
        start_time: Utc::now().timestamp_millis(),
        frame_count: 0,
        is_paused: false,
    });
    
    // TODO: Initialize video encoder and start capture loop
    // For now, just create the session
    
    Ok(())
}

/// Pause the current recording
#[tauri::command]
pub async fn pause_recording() -> Result<(), String> {
    let mut session = CURRENT_SESSION
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    
    if let Some(ref mut s) = *session {
        s.is_paused = true;
        Ok(())
    } else {
        Err("No recording in progress".to_string())
    }
}

/// Resume a paused recording
#[tauri::command]
pub async fn resume_recording() -> Result<(), String> {
    let mut session = CURRENT_SESSION
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    
    if let Some(ref mut s) = *session {
        s.is_paused = false;
        Ok(())
    } else {
        Err("No recording in progress".to_string())
    }
}

/// Stop the current recording and save the file
#[tauri::command]
pub async fn stop_recording() -> Result<RecordingResult, String> {
    let mut session = CURRENT_SESSION
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    
    if let Some(s) = session.take() {
        let end_time = Utc::now().timestamp_millis();
        let duration = (end_time - s.start_time) as u64;
        
        // Generate output filename if not specified
        let output_file = if s.config.output_path.is_empty() {
            let timestamp = Utc::now().format("%Y%m%d_%H%M%S");
            format!("recording_{}. {}", timestamp, s.config.output_format)
        } else {
            s.config.output_path.clone()
        };
        
        // TODO: Finalize video encoding and save file
        // For now, just return success
        
        Ok(RecordingResult {
            success: true,
            output_file: Some(output_file),
            error: None,
            duration: Some(duration),
            frame_count: Some(s.frame_count),
        })
    } else {
        Err("No recording in progress".to_string())
    }
}

/// Get current recording status
#[tauri::command]
pub fn get_recording_status() -> Result<Option<String>, String> {
    let session = CURRENT_SESSION
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    
    if let Some(ref s) = *session {
        let status = if s.is_paused {
            "paused"
        } else {
            "recording"
        };
        Ok(Some(status.to_string()))
    } else {
        Ok(None)
    }
}
