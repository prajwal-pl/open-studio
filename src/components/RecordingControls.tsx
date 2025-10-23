/**
 * RecordingControls Component
 * Main control panel for starting, pausing, and stopping recordings
 */

import { useState, useEffect } from 'react';
import { Play, Pause, Square, Circle, Check } from 'lucide-react';
import { useRecordingStore } from '../store/recordingStore';

export function RecordingControls() {
    const {
        recordingState,
        config,
        currentSession,
        startRecording,
        pauseRecording,
        resumeRecording,
        stopRecording,
        error,
    } = useRecordingStore();

    const [showSuccess, setShowSuccess] = useState(false);

    const isRecording = recordingState === 'recording';
    const isPaused = recordingState === 'paused';
    const isProcessing = recordingState === 'processing';
    const canStart = recordingState === 'idle' && config.source !== null;

    // Show success message when recording is completed
    useEffect(() => {
        if (currentSession?.outputFile && recordingState === 'idle') {
            setShowSuccess(true);
            const timer = setTimeout(() => setShowSuccess(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [currentSession, recordingState]);

    const handleStartStop = async () => {
        if (isRecording || isPaused) {
            await stopRecording();
        } else {
            await startRecording();
        }
    };

    const handlePauseResume = async () => {
        if (isPaused) {
            await resumeRecording();
        } else {
            await pauseRecording();
        }
    };

    return (
        <div className="flex flex-col gap-4 p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-800">
            {/* Status Indicator */}
            <div className="flex items-center gap-3">
                <div className="relative">
                    <Circle
                        className={`w-5 h-5 ${isRecording
                            ? 'fill-red-500 text-red-500 animate-pulse'
                            : isPaused
                                ? 'fill-yellow-500 text-yellow-500'
                                : 'fill-gray-400 text-gray-400'
                            }`}
                    />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {isRecording && 'Recording'}
                    {isPaused && 'Paused'}
                    {isProcessing && 'Processing...'}
                    {recordingState === 'idle' && 'Ready to Record'}
                    {recordingState === 'error' && 'Error'}
                </span>
            </div>

            {/* Control Buttons */}
            <div className="flex gap-3">
                {/* Start/Stop Button */}
                <button
                    onClick={handleStartStop}
                    disabled={!canStart && !isRecording && !isPaused}
                    className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${isRecording || isPaused
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : canStart
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                        }`}
                >
                    {isRecording || isPaused ? (
                        <>
                            <Square className="w-5 h-5" />
                            Stop
                        </>
                    ) : (
                        <>
                            <Play className="w-5 h-5" />
                            Start Recording
                        </>
                    )}
                </button>

                {/* Pause/Resume Button */}
                {(isRecording || isPaused) && (
                    <button
                        onClick={handlePauseResume}
                        className="px-6 py-3 rounded-lg font-medium bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 transition-all flex items-center gap-2"
                    >
                        {isPaused ? (
                            <>
                                <Play className="w-5 h-5" />
                                Resume
                            </>
                        ) : (
                            <>
                                <Pause className="w-5 h-5" />
                                Pause
                            </>
                        )}
                    </button>
                )}
            </div>

            {/* Error Message */}
            {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
            )}

            {/* Success Message */}
            {showSuccess && currentSession?.outputFile && (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                    <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                        <p className="text-sm text-green-600 dark:text-green-400">
                            Recording saved successfully!
                        </p>
                    </div>
                    <p className="text-xs text-green-600/70 dark:text-green-400/70 mt-1">
                        Check the Recordings list below
                    </p>
                </div>
            )}

            {/* Info */}
            {!config.source && recordingState === 'idle' && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                        Please select a screen source to start recording
                    </p>
                </div>
            )}
        </div>
    );
}
