/**
 * Screen Capture Module
 * Handles screen source enumeration and capture using screenshots crate
 */

use screenshots::Screen;
use serde::{Deserialize, Serialize};
use image::ImageEncoder;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScreenSource {
    pub id: String,
    pub name: String,
    pub source_type: String,
    pub width: u32,
    pub height: u32,
}

/// Get all available screen sources
#[tauri::command]
pub fn get_screen_sources() -> Result<Vec<ScreenSource>, String> {
    let screens = Screen::all().map_err(|e| format!("Failed to get screens: {}", e))?;
    
    let mut sources = Vec::new();
    
    for (index, screen) in screens.iter().enumerate() {
        let display_info = screen.display_info;
        
        sources.push(ScreenSource {
            id: format!("screen_{}", index),
            name: format!("Display {}", index + 1),
            source_type: "screen".to_string(),
            width: display_info.width,
            height: display_info.height,
        });
    }
    
    if sources.is_empty() {
        return Err("No screens found".to_string());
    }
    
    Ok(sources)
}

/// Capture a screenshot preview and return as base64 PNG
#[tauri::command]
pub fn capture_screen_preview(screen_id: String) -> Result<String, String> {
    let png_bytes = capture_screen(&screen_id)?;
    
    // Convert to base64
    use base64::{Engine as _, engine::general_purpose};
    let base64_data = general_purpose::STANDARD.encode(&png_bytes);
    
    Ok(format!("data:image/png;base64,{}", base64_data))
}

/// Capture a screenshot from a specific screen
pub fn capture_screen(screen_id: &str) -> Result<Vec<u8>, String> {
    let screens = Screen::all().map_err(|e| format!("Failed to get screens: {}", e))?;
    
    // Parse screen index from ID
    let index: usize = screen_id
        .strip_prefix("screen_")
        .and_then(|s| s.parse().ok())
        .ok_or_else(|| "Invalid screen ID".to_string())?;
    
    let screen = screens
        .get(index)
        .ok_or_else(|| "Screen not found".to_string())?;
    
    let image = screen
        .capture()
        .map_err(|e| format!("Failed to capture screen: {}", e))?;
    
    // Save to PNG and return bytes
    // For now, we'll use a simple approach - save and read back
    // In production, we'd optimize this
    use std::io::Cursor;
    let mut png_data = Vec::new();
    
    // Create an image buffer from the screenshot
    let img_buffer = image::ImageBuffer::<image::Rgba<u8>, _>::from_raw(
        image.width(),
        image.height(),
        image.rgba().to_vec(),
    )
    .ok_or_else(|| "Failed to create image buffer".to_string())?;
    
    // Encode to PNG
    let encoder = image::codecs::png::PngEncoder::new(Cursor::new(&mut png_data));
    encoder
        .write_image(
            img_buffer.as_raw(),
            image.width(),
            image.height(),
            image::ExtendedColorType::Rgba8,
        )
        .map_err(|e| format!("Failed to encode PNG: {}", e))?;
    
    Ok(png_data)
}
