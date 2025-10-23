/**
 * PreviewWindow Component
 * Shows real-time preview of what's being recorded with cursor effects
 */

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { useRecordingStore } from '../store/recordingStore';
import { startCursorTracking } from '../store/recordingStore';

export function PreviewWindow() {
    const { config, recordingState, cursorPosition, updateCursorPosition } = useRecordingStore();
    const [showPreview, setShowPreview] = useState(true);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    // Start cursor tracking when recording
    useEffect(() => {
        if (recordingState === 'recording' || recordingState === 'paused') {
            let cleanup: (() => void) | undefined;

            startCursorTracking((position) => {
                updateCursorPosition(position);
            }).then((fn) => {
                cleanup = fn;
            });

            return () => {
                if (cleanup) cleanup();
            };
        }
    }, [recordingState, updateCursorPosition]);

    // Capture screen preview when source is selected
    useEffect(() => {
        if (!config.source) {
            setPreviewImage(null);
            return;
        }

        let active = true;
        let intervalId: number;

        const capturePreview = async () => {
            try {
                const imageData = await invoke<string>('capture_screen_preview', {
                    screenId: config.source!.id,
                });
                if (active) {
                    setPreviewImage(imageData);
                }
            } catch (error) {
                console.error('Failed to capture preview:', error);
            }
        };

        // Initial capture
        capturePreview();

        // Update preview every 100ms when not recording (for preview)
        // When recording, we'd capture at the configured FPS
        if (recordingState === 'idle' || recordingState === 'ready') {
            intervalId = window.setInterval(capturePreview, 100);
        }

        return () => {
            active = false;
            if (intervalId) window.clearInterval(intervalId);
        };
    }, [config.source, recordingState]);

    // Calculate viewport transform based on cursor position
    const getViewportTransform = () => {
        if (!cursorPosition || !config.source || !config.cursorEffects.enablePan) {
            return { x: 0, y: 0, scale: 1 };
        }

        const { x, y } = cursorPosition;
        const { width, height } = config.source;
        const { panSpeed, panSmoothing } = config.cursorEffects;

        // Calculate offset to center cursor
        const offsetX = (width / 2 - x) * (panSpeed / 100);
        const offsetY = (height / 2 - y) * (panSpeed / 100);

        // Apply smoothing
        const smoothX = offsetX * panSmoothing;
        const smoothY = offsetY * panSmoothing;

        const scale = config.cursorEffects.enableZoom ? config.cursorEffects.zoomLevel : 1;

        return { x: smoothX, y: smoothY, scale };
    };

    const transform = getViewportTransform();

    const isRecording = recordingState === 'recording';
    const isPaused = recordingState === 'paused';

    return (
        <div className="flex flex-col gap-4 p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-800">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Eye className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Preview
                    </h3>
                </div>
                <button
                    onClick={() => setShowPreview(!showPreview)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                    {showPreview ? (
                        <Eye className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    ) : (
                        <EyeOff className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    )}
                </button>
            </div>

            {/* Preview Area */}
            {showPreview && (
                <div
                    ref={containerRef}
                    className="relative w-full aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden"
                >
                    {config.source ? (
                        <motion.div
                            className="w-full h-full flex items-center justify-center relative"
                            animate={{
                                x: transform.x,
                                y: transform.y,
                                scale: transform.scale,
                            }}
                            transition={{
                                type: 'spring',
                                stiffness: 100,
                                damping: 20,
                            }}
                        >
                            {/* Actual Screen Capture */}
                            {previewImage ? (
                                <img
                                    ref={imageRef}
                                    src={previewImage}
                                    alt="Screen preview"
                                    className="w-full h-full object-contain"
                                />
                            ) : (
                                <div className="text-center p-6 bg-black/50 backdrop-blur-sm rounded-lg">
                                    <p className="text-white font-medium mb-2">Loading preview...</p>
                                    <p className="text-white/70 text-sm">
                                        {config.source.width} × {config.source.height}
                                    </p>
                                </div>
                            )}

                            {/* Recording Status Overlay */}
                            {(isRecording || isPaused) && (
                                <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 bg-black/70 backdrop-blur-sm rounded-lg">
                                    <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-yellow-500'}`} />
                                    <span className="text-white text-sm font-medium">
                                        {isRecording ? 'Recording' : 'Paused'}
                                    </span>
                                </div>
                            )}

                            {/* Cursor Position Indicator */}
                            {cursorPosition && config.cursorEffects.enableSpotlight && (
                                <motion.div
                                    className="absolute pointer-events-none"
                                    style={{
                                        left: cursorPosition.x,
                                        top: cursorPosition.y,
                                        width: config.cursorEffects.spotlightRadius * 2,
                                        height: config.cursorEffects.spotlightRadius * 2,
                                        marginLeft: -config.cursorEffects.spotlightRadius,
                                        marginTop: -config.cursorEffects.spotlightRadius,
                                    }}
                                    animate={{
                                        opacity: config.cursorEffects.spotlightIntensity,
                                    }}
                                >
                                    <div className="w-full h-full rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/40" />
                                </motion.div>
                            )}
                        </motion.div>
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                            <div className="text-center">
                                <Eye className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p>Select a screen source to preview</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Preview Info */}
            {showPreview && config.source && (
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>
                        {config.fps} FPS · {config.quality} quality
                    </span>
                    {cursorPosition && (
                        <span>
                            Cursor: {Math.round(cursorPosition.x)}, {Math.round(cursorPosition.y)}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
