// Module declarations
mod commands;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            commands::screen_capture::get_screen_sources,
            commands::screen_capture::capture_screen_preview,
            commands::cursor_tracking::get_cursor_position,
            commands::cursor_tracking::start_cursor_tracking,
            commands::cursor_tracking::stop_cursor_tracking,
            commands::recording::start_recording,
            commands::recording::pause_recording,
            commands::recording::resume_recording,
            commands::recording::stop_recording,
            commands::recording::get_recording_status,
            commands::recording::get_recordings,
            commands::recording::open_recordings_folder,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
