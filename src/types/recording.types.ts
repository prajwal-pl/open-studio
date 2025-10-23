/**
 * Core type definitions for Open Studio screen recording
 */

// ============================================================================
// Screen Source Types
// ============================================================================

export type SourceType = 'screen' | 'window' | 'area';

export interface ScreenSource {
    id: string;
    name: string;
    type: SourceType;
    thumbnail?: string;
    width: number;
    height: number;
}

// ============================================================================
// Cursor Effect Types
// ============================================================================

export interface CursorPosition {
    x: number;
    y: number;
    timestamp: number;
}

export interface CursorEffectConfig {
    enablePan: boolean;
    panSpeed: number; // 0-100, how fast viewport follows cursor
    panSmoothing: number; // 0-1, easing factor
    enableZoom: boolean;
    zoomLevel: number; // 1.0-3.0
    zoomOnClick: boolean;
    enableSpotlight: boolean;
    spotlightRadius: number; // px
    spotlightIntensity: number; // 0-1
}

// ============================================================================
// Recording Configuration Types
// ============================================================================

export type VideoQuality = 'low' | 'medium' | 'high' | 'ultra';
export type RecordingState = 'idle' | 'ready' | 'recording' | 'paused' | 'processing' | 'error';

export interface RecordingConfig {
    fps: number; // 30, 60
    quality: VideoQuality;
    cursorEffects: CursorEffectConfig;
    source: ScreenSource | null;
    includeAudio: boolean;
    includeSystemAudio: boolean;
    outputFormat: 'mp4' | 'webm';
    outputPath: string;
}

// ============================================================================
// Recording Session Types
// ============================================================================

export interface RecordingSession {
    id: string;
    startTime: number;
    endTime?: number;
    duration: number; // milliseconds
    frameCount: number;
    config: RecordingConfig;
    outputFile?: string;
}

// ============================================================================
// Recording State Store Types
// ============================================================================

export interface RecordingStore {
    // State
    recordingState: RecordingState;
    currentSession: RecordingSession | null;
    config: RecordingConfig;
    availableSources: ScreenSource[];
    cursorPosition: CursorPosition | null;
    error: string | null;

    // Actions
    setRecordingState: (state: RecordingState) => void;
    setConfig: (config: Partial<RecordingConfig>) => void;
    setCursorEffects: (effects: Partial<CursorEffectConfig>) => void;
    setAvailableSources: (sources: ScreenSource[]) => void;
    selectSource: (source: ScreenSource) => void;
    updateCursorPosition: (position: CursorPosition) => void;
    startRecording: () => Promise<void>;
    pauseRecording: () => Promise<void>;
    resumeRecording: () => Promise<void>;
    stopRecording: () => Promise<void>;
    setError: (error: string | null) => void;
    reset: () => void;
}

// ============================================================================
// Tauri Command Types (for backend communication)
// ============================================================================

export interface TauriScreenSource {
    id: string;
    name: string;
    source_type: SourceType;
    width: number;
    height: number;
}

export interface TauriCursorPosition {
    x: number;
    y: number;
    timestamp: number;
}

export interface TauriRecordingConfig {
    fps: number;
    quality: string;
    source_id: string;
    include_audio: boolean;
    include_system_audio: boolean;
    output_format: string;
    output_path: string;
    cursor_effects: {
        enable_pan: boolean;
        pan_speed: number;
        pan_smoothing: number;
        enable_zoom: boolean;
        zoom_level: number;
        zoom_on_click: boolean;
        enable_spotlight: boolean;
        spotlight_radius: number;
        spotlight_intensity: number;
    };
}

export interface TauriRecordingResult {
    success: boolean;
    output_file?: string;
    error?: string;
    duration?: number;
    frame_count?: number;
}

// ============================================================================
// Utility Types
// ============================================================================

export interface ViewportTransform {
    x: number;
    y: number;
    scale: number;
}

export interface FrameMetadata {
    timestamp: number;
    cursorPosition: CursorPosition;
    viewport: ViewportTransform;
}

export interface RecordingFileInfo {
    filename: string;
    path: string;
    size: number;
    created: number;
}