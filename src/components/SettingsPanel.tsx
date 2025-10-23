/**
 * SettingsPanel Component
 * Configure recording settings and cursor effects
 */

import { Settings, Video, MousePointer, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useRecordingStore } from '../store/recordingStore';

export function SettingsPanel() {
    const { config, setConfig, setCursorEffects, recordingState } = useRecordingStore();
    const [isExpanded, setIsExpanded] = useState(false);
    const isDisabled = recordingState !== 'idle';

    return (
        <div className="flex flex-col gap-4 p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-800">
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center justify-between w-full"
            >
                <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Settings
                    </h3>
                </div>
                <span className="text-gray-500 dark:text-gray-400">
                    {isExpanded ? '−' : '+'}
                </span>
            </button>

            {isExpanded && (
                <div className="space-y-6 pt-2">
                    {/* Video Settings */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                            <Video className="w-4 h-4" />
                            <h4 className="font-medium">Video Quality</h4>
                        </div>

                        <div className="space-y-2">
                            {/* FPS Selector */}
                            <div className="flex items-center justify-between">
                                <label className="text-sm text-gray-600 dark:text-gray-400">
                                    Frame Rate (FPS)
                                </label>
                                <select
                                    value={config.fps}
                                    onChange={(e) => setConfig({ fps: parseInt(e.target.value) })}
                                    disabled={isDisabled}
                                    className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md text-sm disabled:opacity-50"
                                >
                                    <option value={30}>30 FPS</option>
                                    <option value={60}>60 FPS</option>
                                </select>
                            </div>

                            {/* Quality Selector */}
                            <div className="flex items-center justify-between">
                                <label className="text-sm text-gray-600 dark:text-gray-400">
                                    Quality
                                </label>
                                <select
                                    value={config.quality}
                                    onChange={(e) => setConfig({ quality: e.target.value as any })}
                                    disabled={isDisabled}
                                    className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md text-sm disabled:opacity-50"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="ultra">Ultra</option>
                                </select>
                            </div>

                            {/* Output Format */}
                            <div className="flex items-center justify-between">
                                <label className="text-sm text-gray-600 dark:text-gray-400">
                                    Format
                                </label>
                                <select
                                    value={config.outputFormat}
                                    onChange={(e) => setConfig({ outputFormat: e.target.value as any })}
                                    disabled={isDisabled}
                                    className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md text-sm disabled:opacity-50"
                                >
                                    <option value="mp4">MP4</option>
                                    <option value="webm">WebM</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Cursor Effects */}
                    <div className="space-y-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                            <MousePointer className="w-4 h-4" />
                            <h4 className="font-medium">Cursor Effects</h4>
                        </div>

                        <div className="space-y-3">
                            {/* Pan Effect Toggle */}
                            <div className="flex items-center justify-between">
                                <label className="text-sm text-gray-600 dark:text-gray-400">
                                    Smooth Pan
                                </label>
                                <button
                                    onClick={() => setCursorEffects({ enablePan: !config.cursorEffects.enablePan })}
                                    disabled={isDisabled}
                                    className={`relative w-12 h-6 rounded-full transition-colors ${config.cursorEffects.enablePan
                                            ? 'bg-blue-600'
                                            : 'bg-gray-300 dark:bg-gray-600'
                                        } disabled:opacity-50`}
                                >
                                    <div
                                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${config.cursorEffects.enablePan ? 'translate-x-6' : ''
                                            }`}
                                    />
                                </button>
                            </div>

                            {/* Pan Speed Slider */}
                            {config.cursorEffects.enablePan && (
                                <div className="space-y-1">
                                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                        <span>Pan Speed</span>
                                        <span>{config.cursorEffects.panSpeed}%</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="10"
                                        max="100"
                                        value={config.cursorEffects.panSpeed}
                                        onChange={(e) => setCursorEffects({ panSpeed: parseInt(e.target.value) })}
                                        disabled={isDisabled}
                                        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                                    />
                                </div>
                            )}

                            {/* Zoom Effect Toggle */}
                            <div className="flex items-center justify-between">
                                <label className="text-sm text-gray-600 dark:text-gray-400">
                                    Zoom on Click
                                </label>
                                <button
                                    onClick={() => setCursorEffects({ enableZoom: !config.cursorEffects.enableZoom })}
                                    disabled={isDisabled}
                                    className={`relative w-12 h-6 rounded-full transition-colors ${config.cursorEffects.enableZoom
                                            ? 'bg-blue-600'
                                            : 'bg-gray-300 dark:bg-gray-600'
                                        } disabled:opacity-50`}
                                >
                                    <div
                                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${config.cursorEffects.enableZoom ? 'translate-x-6' : ''
                                            }`}
                                    />
                                </button>
                            </div>

                            {/* Spotlight Effect Toggle */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                                    <label className="text-sm text-gray-600 dark:text-gray-400">
                                        Cursor Spotlight
                                    </label>
                                </div>
                                <button
                                    onClick={() => setCursorEffects({ enableSpotlight: !config.cursorEffects.enableSpotlight })}
                                    disabled={isDisabled}
                                    className={`relative w-12 h-6 rounded-full transition-colors ${config.cursorEffects.enableSpotlight
                                            ? 'bg-blue-600'
                                            : 'bg-gray-300 dark:bg-gray-600'
                                        } disabled:opacity-50`}
                                >
                                    <div
                                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${config.cursorEffects.enableSpotlight ? 'translate-x-6' : ''
                                            }`}
                                    />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
