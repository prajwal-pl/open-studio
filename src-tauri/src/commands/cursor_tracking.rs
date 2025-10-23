/**
 * Cursor Tracking Module
 * Tracks cursor position at high frequency for smooth motion effects
 */

use mouse_position::mouse_position::Mouse;
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CursorPosition {
    pub x: f64,
    pub y: f64,
    pub timestamp: u64,
}

lazy_static::lazy_static! {
    static ref TRACKING_ACTIVE: Arc<Mutex<bool>> = Arc::new(Mutex::new(false));
}

/// Get current cursor position
#[tauri::command]
pub fn get_cursor_position() -> Result<CursorPosition, String> {
    let position = Mouse::get_mouse_position();
    
    match position {
        Mouse::Position { x, y } => {
            let timestamp = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .map_err(|e| format!("Time error: {}", e))?
                .as_millis() as u64;
            
            Ok(CursorPosition {
                x: x as f64,
                y: y as f64,
                timestamp,
            })
        }
        Mouse::Error => Err("Failed to get mouse position".to_string()),
    }
}

/// Start cursor tracking
#[tauri::command]
pub fn start_cursor_tracking() -> Result<(), String> {
    let mut tracking = TRACKING_ACTIVE
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    *tracking = true;
    Ok(())
}

/// Stop cursor tracking
#[tauri::command]
pub fn stop_cursor_tracking() -> Result<(), String> {
    let mut tracking = TRACKING_ACTIVE
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    *tracking = false;
    Ok(())
}
