/**
 * RecordingsList Component
 * Displays list of saved recordings with actions
 */

import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { Folder, Video, Trash2, ExternalLink } from 'lucide-react';
import { useRecordingStore } from '../store/recordingStore';
import type { RecordingFileInfo } from '../types/recording.types';

export function RecordingsList() {
    const [recordings, setRecordings] = useState<RecordingFileInfo[]>([]);
    const [loading, setLoading] = useState(false);
    const { currentSession, recordingState } = useRecordingStore();

    const loadRecordings = async () => {
        setLoading(true);
        try {
            const files = await invoke<RecordingFileInfo[]>('get_recordings');
            setRecordings(files);
        } catch (error) {
            console.error('Failed to load recordings:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRecordings();
    }, []);

    // Reload when a recording is completed
    useEffect(() => {
        if (currentSession?.outputFile && recordingState === 'idle') {
            // Small delay to ensure file is written
            const timer = setTimeout(loadRecordings, 500);
            return () => clearTimeout(timer);
        }
    }, [currentSession, recordingState]);

    const openRecordingsFolder = async () => {
        try {
            await invoke('open_recordings_folder');
        } catch (error) {
            console.error('Failed to open folder:', error);
        }
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
    };

    const formatDate = (timestamp: number): string => {
        if (timestamp === 0) return 'Unknown';
        const date = new Date(timestamp * 1000);
        return date.toLocaleString();
    };

    return (
        <div className="flex flex-col gap-4 p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-800">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Video className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Recordings
                    </h3>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={loadRecordings}
                        disabled={loading}
                        className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Loading...' : 'Refresh'}
                    </button>
                    <button
                        onClick={openRecordingsFolder}
                        className="px-3 py-1.5 text-sm bg-blue-100 dark:bg-blue-900/30 hover:bg-blue-200 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-md transition-colors flex items-center gap-1"
                    >
                        <Folder className="w-4 h-4" />
                        Open Folder
                    </button>
                </div>
            </div>

            {/* Recordings List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
                {loading && (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        Loading recordings...
                    </div>
                )}

                {!loading && recordings.length === 0 && (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <Video className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No recordings yet</p>
                        <p className="text-sm mt-1">Start recording to see your videos here</p>
                    </div>
                )}

                {!loading && recordings.map((recording) => (
                    <div
                        key={recording.path}
                        className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                    >
                        <div className="flex-shrink-0 text-blue-600 dark:text-blue-400">
                            <Video className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                                {recording.filename}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                <span>{formatFileSize(recording.size)}</span>
                                <span>•</span>
                                <span>{formatDate(recording.created)}</span>
                            </div>
                        </div>
                        <div className="flex-shrink-0 flex gap-2">
                            <button
                                onClick={() => {
                                    // Open file in default application
                                    invoke('plugin:opener|open', { path: recording.path }).catch(console.error);
                                }}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                                title="Open file"
                            >
                                <ExternalLink className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                            </button>
                            <button
                                onClick={async () => {
                                    if (confirm(`Delete ${recording.filename}?`)) {
                                        try {
                                            // TODO: Add delete command
                                            await loadRecordings();
                                        } catch (error) {
                                            console.error('Failed to delete:', error);
                                        }
                                    }
                                }}
                                className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                title="Delete file"
                            >
                                <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Info */}
            {recordings.length > 0 && (
                <div className="text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-3">
                    {recordings.length} recording{recordings.length !== 1 ? 's' : ''} found
                </div>
            )}
        </div>
    );
}
