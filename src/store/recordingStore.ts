/**
 * Zustand store for managing recording state
 * Handles all application state in a type-safe, centralized manner
 */

import { create } from 'zustand';
import { invoke } from '@tauri-apps/api/core';
import type {
    RecordingStore,
    RecordingState,
    RecordingConfig,
    RecordingSession,
    ScreenSource,
    CursorPosition,
    CursorEffectConfig,
    TauriScreenSource,
    TauriRecordingConfig,
    TauriRecordingResult,
} from '../types/recording.types';

// Default cursor effects configuration
const DEFAULT_CURSOR_EFFECTS: CursorEffectConfig = {
    enablePan: true,
    panSpeed: 60,
    panSmoothing: 0.7,
    enableZoom: false,
    zoomLevel: 1.2,
    zoomOnClick: true,
    enableSpotlight: false,
    spotlightRadius: 200,
    spotlightIntensity: 0.5,
};

// Default recording configuration
const DEFAULT_CONFIG: RecordingConfig = {
    fps: 30,
    quality: 'high',
    cursorEffects: DEFAULT_CURSOR_EFFECTS,
    source: null,
    includeAudio: false,
    includeSystemAudio: false,
    outputFormat: 'mp4',
    outputPath: '',
};

export const useRecordingStore = create<RecordingStore>((set, get) => ({
    // ============================================================================
    // Initial State
    // ============================================================================
    recordingState: 'idle',
    currentSession: null,
    config: DEFAULT_CONFIG,
    availableSources: [],
    cursorPosition: null,
    error: null,

    // ============================================================================
    // State Setters
    // ============================================================================
    setRecordingState: (state: RecordingState) => {
        set({ recordingState: state });
    },

    setConfig: (partialConfig: Partial<RecordingConfig>) => {
        set((state) => ({
            config: { ...state.config, ...partialConfig },
        }));
    },

    setCursorEffects: (effects: Partial<CursorEffectConfig>) => {
        set((state) => ({
            config: {
                ...state.config,
                cursorEffects: { ...state.config.cursorEffects, ...effects },
            },
        }));
    },

    setAvailableSources: (sources: ScreenSource[]) => {
        set({ availableSources: sources });
    },

    selectSource: (source: ScreenSource) => {
        set((state) => ({
            config: { ...state.config, source },
        }));
    },

    updateCursorPosition: (position: CursorPosition) => {
        set({ cursorPosition: position });
    },

    setError: (error: string | null) => {
        set({ error, recordingState: error ? 'error' : get().recordingState });
    },

    // ============================================================================
    // Recording Actions
    // ============================================================================
    startRecording: async () => {
        const state = get();

        if (!state.config.source) {
            set({ error: 'No screen source selected' });
            return;
        }

        try {
            set({ recordingState: 'processing', error: null });

            // Create session
            const session: RecordingSession = {
                id: `session_${Date.now()}`,
                startTime: Date.now(),
                duration: 0,
                frameCount: 0,
                config: state.config,
            };

            // Convert config to Tauri format
            const tauriConfig: TauriRecordingConfig = {
                fps: state.config.fps,
                quality: state.config.quality,
                source_id: state.config.source.id,
                include_audio: state.config.includeAudio,
                include_system_audio: state.config.includeSystemAudio,
                output_format: state.config.outputFormat,
                output_path: state.config.outputPath || `${session.id}.${state.config.outputFormat}`,
                cursor_effects: {
                    enable_pan: state.config.cursorEffects.enablePan,
                    pan_speed: state.config.cursorEffects.panSpeed,
                    pan_smoothing: state.config.cursorEffects.panSmoothing,
                    enable_zoom: state.config.cursorEffects.enableZoom,
                    zoom_level: state.config.cursorEffects.zoomLevel,
                    zoom_on_click: state.config.cursorEffects.zoomOnClick,
                    enable_spotlight: state.config.cursorEffects.enableSpotlight,
                    spotlight_radius: state.config.cursorEffects.spotlightRadius,
                    spotlight_intensity: state.config.cursorEffects.spotlightIntensity,
                },
            };

            // Call Tauri backend to start recording
            await invoke('start_recording', { config: tauriConfig });

            set({
                recordingState: 'recording',
                currentSession: session,
                error: null,
            });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to start recording';
            set({ error: errorMessage, recordingState: 'error' });
        }
    },

    pauseRecording: async () => {
        try {
            await invoke('pause_recording');
            set({ recordingState: 'paused' });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to pause recording';
            set({ error: errorMessage });
        }
    },

    resumeRecording: async () => {
        try {
            await invoke('resume_recording');
            set({ recordingState: 'recording' });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to resume recording';
            set({ error: errorMessage });
        }
    },

    stopRecording: async () => {
        const state = get();

        if (!state.currentSession) {
            return;
        }

        try {
            set({ recordingState: 'processing' });

            // Call Tauri backend to stop recording
            const result = await invoke<TauriRecordingResult>('stop_recording');

            if (result.success) {
                const updatedSession: RecordingSession = {
                    ...state.currentSession,
                    endTime: Date.now(),
                    duration: result.duration || (Date.now() - state.currentSession.startTime),
                    frameCount: result.frame_count || 0,
                    outputFile: result.output_file,
                };

                set({
                    recordingState: 'idle',
                    currentSession: updatedSession,
                    error: null,
                });
            } else {
                throw new Error(result.error || 'Recording failed');
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to stop recording';
            set({ error: errorMessage, recordingState: 'error' });
        }
    },

    reset: () => {
        set({
            recordingState: 'idle',
            currentSession: null,
            config: DEFAULT_CONFIG,
            cursorPosition: null,
            error: null,
        });
    },
}));

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Load available screen sources from Tauri backend
 */
export async function loadScreenSources(): Promise<ScreenSource[]> {
    try {
        const sources = await invoke<TauriScreenSource[]>('get_screen_sources');
        return sources.map((source) => ({
            id: source.id,
            name: source.name,
            type: source.source_type,
            width: source.width,
            height: source.height,
        }));
    } catch (error) {
        console.error('Failed to load screen sources:', error);
        return [];
    }
}

/**
 * Start cursor tracking
 */
export async function startCursorTracking(
    onPosition: (position: CursorPosition) => void
): Promise<() => void> {
    try {
        // Start cursor tracking in backend
        await invoke('start_cursor_tracking');

        // Poll for cursor position (will be replaced with event listener)
        const interval = setInterval(async () => {
            try {
                const position = await invoke<CursorPosition>('get_cursor_position');
                onPosition(position);
            } catch (error) {
                console.error('Failed to get cursor position:', error);
            }
        }, 16); // ~60fps

        // Return cleanup function
        return () => {
            clearInterval(interval);
            invoke('stop_cursor_tracking').catch(console.error);
        };
    } catch (error) {
        console.error('Failed to start cursor tracking:', error);
        return () => { };
    }
}
