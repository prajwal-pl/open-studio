/**
 * Video Recording Module
 * Handles the recording session, frame capture, and video encoding
 */

use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use std::path::PathBuf;
use std::fs;
use chrono::Utc;
use dirs;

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
        
        // Get user's Videos directory
        let videos_dir = get_recordings_directory()?;
        
        // Generate output filename with timestamp
        let timestamp = Utc::now().format("%Y%m%d_%H%M%S");
        let filename = format!("open-studio_{}.{}", timestamp, s.config.output_format);
        let output_path = videos_dir.join(&filename);
        
        // TODO: Finalize video encoding and save file
        // For now, create a placeholder file to demonstrate the feature
        fs::write(&output_path, b"")
            .map_err(|e| format!("Failed to create output file: {}", e))?;
        
        Ok(RecordingResult {
            success: true,
            output_file: Some(output_path.to_string_lossy().to_string()),
            error: None,
            duration: Some(duration),
            frame_count: Some(s.frame_count),
        })
    } else {
        Err("No recording in progress".to_string())
    }
}

/// Get the directory where recordings are saved
fn get_recordings_directory() -> Result<PathBuf, String> {
    // Try to get Videos directory, fall back to home
    let base_dir = dirs::video_dir()
        .or_else(|| dirs::home_dir())
        .ok_or_else(|| "Could not determine home directory".to_string())?;
    
    let recordings_dir = base_dir.join("OpenStudio");
    
    // Create directory if it doesn't exist
    if !recordings_dir.exists() {
        fs::create_dir_all(&recordings_dir)
            .map_err(|e| format!("Failed to create recordings directory: {}", e))?;
    }
    
    Ok(recordings_dir)
}

/// Get list of all recordings
#[tauri::command]
pub fn get_recordings() -> Result<Vec<RecordingFileInfo>, String> {
    let recordings_dir = get_recordings_directory()?;
    
    let mut recordings = Vec::new();
    
    if let Ok(entries) = fs::read_dir(&recordings_dir) {
        for entry in entries.flatten() {
            if let Ok(metadata) = entry.metadata() {
                if metadata.is_file() {
                    let path = entry.path();
                    if let Some(ext) = path.extension() {
                        if ext == "mp4" || ext == "webm" {
                            if let Some(filename) = path.file_name() {
                                recordings.push(RecordingFileInfo {
                                    filename: filename.to_string_lossy().to_string(),
                                    path: path.to_string_lossy().to_string(),
                                    size: metadata.len(),
                                    created: metadata.created()
                                        .ok()
                                        .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
                                        .map(|d| d.as_secs())
                                        .unwrap_or(0),
                                });
                            }
                        }
                    }
                }
            }
        }
    }
    
    // Sort by creation time, newest first
    recordings.sort_by(|a, b| b.created.cmp(&a.created));
    
    Ok(recordings)
}

/// Open the recordings directory in file manager
#[tauri::command]
pub fn open_recordings_folder() -> Result<(), String> {
    let recordings_dir = get_recordings_directory()?;
    
    #[cfg(target_os = "linux")]
    {
        std::process::Command::new("xdg-open")
            .arg(&recordings_dir)
            .spawn()
            .map_err(|e| format!("Failed to open folder: {}", e))?;
    }
    
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(&recordings_dir)
            .spawn()
            .map_err(|e| format!("Failed to open folder: {}", e))?;
    }
    
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(&recordings_dir)
            .spawn()
            .map_err(|e| format!("Failed to open folder: {}", e))?;
    }
    
    Ok(())
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecordingFileInfo {
    pub filename: String,
    pub path: String,
    pub size: u64,
    pub created: u64,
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
