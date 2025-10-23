# Open Studio

A beautiful screen recording application for Ubuntu with smooth motion effects, built with Tauri + React + TypeScript.

## Features

✨ **Smooth Motion Effects** - Cursor-following pan and zoom animations for professional-looking recordings
🎥 **Screen Recording** - Capture your entire screen, specific windows, or custom areas
🎨 **Beautiful UI** - Modern, clean interface built with Tailwind CSS
⚡ **High Performance** - Rust backend for efficient screen capture and encoding
🎯 **Cursor Effects** - Spotlight, zoom on click, and smooth panning
⚙️ **Customizable** - Adjust FPS, quality, and effect parameters

## Tech Stack

### Frontend
- **React 19** with TypeScript
- **Tailwind CSS** for styling
- **Framer Motion** for smooth animations
- **Zustand** for state management
- **Lucide React** for icons

### Backend
- **Tauri 2.0** (Rust)
- **screenshots** crate for screen capture
- **mouse_position** for cursor tracking
- Native performance with Rust

## Project Structure

```
src/
├── components/          # React components
│   ├── RecordingControls.tsx   # Start/stop controls
│   ├── SourceSelector.tsx      # Screen selection
│   ├── PreviewWindow.tsx       # Real-time preview
│   └── SettingsPanel.tsx       # Settings configuration
├── store/
│   └── recordingStore.ts       # Zustand state management
├── types/
│   └── recording.types.ts      # TypeScript definitions
└── App.tsx                     # Main app component

src-tauri/
├── src/
│   ├── commands/               # Tauri command handlers
│   │   ├── screen_capture.rs   # Screen capture logic
│   │   ├── cursor_tracking.rs  # Cursor position tracking
│   │   └── recording.rs        # Recording session management
│   └── lib.rs                  # Entry point
└── Cargo.toml                  # Rust dependencies
```

## Development

### Prerequisites
- Rust (latest stable)
- Bun or Node.js
- Ubuntu 24.03 LTS (or compatible Linux distro)

### Setup

```bash
# Install frontend dependencies
bun install

# Run in development mode
bun run dev

# In another terminal, run Tauri
bun run tauri dev
```

### Type Checking

```bash
bun run check-types
```

### Building

```bash
# Build the app
bun run build
bun run tauri build
```

## Usage

1. **Select a Screen Source** - Choose which screen or window to record
2. **Configure Settings** - Adjust FPS, quality, and cursor effects
3. **Start Recording** - Click the record button to begin
4. **Use Cursor Effects** - Move your cursor to see smooth pan effects
5. **Stop Recording** - Save your beautifully recorded video

## Cursor Effects

- **Smooth Pan**: Viewport smoothly follows cursor movement
- **Zoom on Click**: Automatically zoom in when clicking
- **Cursor Spotlight**: Highlight cursor with a spotlight effect
- **Adjustable Parameters**: Fine-tune speed, smoothing, and intensity

## Architecture Decisions

### Type Safety
- All interfaces defined in `recording.types.ts`
- Strict TypeScript configuration
- Type-safe Tauri command communication

### State Management
- Zustand for lightweight, type-safe global state
- No prop drilling
- Easy debugging and testing

### Performance
- Screen capture handled in Rust for maximum performance
- Efficient frame buffering
- Minimal React re-renders with optimized state updates

### Maintainability
- Modular component structure
- Separated concerns (UI/logic/state)
- Clear file organization
- Comprehensive type definitions

## Roadmap

- [x] Basic screen recording
- [x] Cursor tracking
- [x] Smooth pan effects
- [x] Settings panel
- [ ] Video encoding and export
- [ ] Audio recording
- [ ] Keyboard shortcuts
- [ ] Recording timeline
- [ ] Export presets

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/)
- [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode)
- [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

## License

MIT
