/**
 * SourceSelector Component
 * Allows user to select which screen/window to record
 */

import { useEffect, useState } from 'react';
import { Monitor, Square, Grid } from 'lucide-react';
import { useRecordingStore } from '../store/recordingStore';
import { loadScreenSources } from '../store/recordingStore';
import type { ScreenSource } from '../types/recording.types';

export function SourceSelector() {
    const { config, availableSources, setAvailableSources, selectSource, recordingState } = useRecordingStore();
    const [loading, setLoading] = useState(false);

    // Load screen sources on mount
    useEffect(() => {
        const loadSources = async () => {
            setLoading(true);
            const sources = await loadScreenSources();
            setAvailableSources(sources);
            setLoading(false);
        };
        loadSources();
    }, [setAvailableSources]);

    const handleRefresh = async () => {
        setLoading(true);
        const sources = await loadScreenSources();
        setAvailableSources(sources);
        setLoading(false);
    };

    const getSourceIcon = (type: ScreenSource['type']) => {
        switch (type) {
            case 'screen':
                return <Monitor className="w-5 h-5" />;
            case 'window':
                return <Square className="w-5 h-5" />;
            case 'area':
                return <Grid className="w-5 h-5" />;
        }
    };

    const isDisabled = recordingState !== 'idle';

    return (
        <div className="flex flex-col gap-4 p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Screen Source
                </h3>
                <button
                    onClick={handleRefresh}
                    disabled={loading || isDisabled}
                    className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? 'Loading...' : 'Refresh'}
                </button>
            </div>

            {/* Source List */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
                {availableSources.length === 0 && !loading && (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        No screen sources available
                    </div>
                )}

                {loading && (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        Loading sources...
                    </div>
                )}

                {availableSources.map((source) => (
                    <button
                        key={source.id}
                        onClick={() => selectSource(source)}
                        disabled={isDisabled}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${config.source?.id === source.id
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                            } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <div className="flex-shrink-0 text-gray-600 dark:text-gray-400">
                            {getSourceIcon(source.type)}
                        </div>
                        <div className="flex-1 text-left">
                            <p className="font-medium text-gray-900 dark:text-gray-100">
                                {source.name}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {source.width} × {source.height} · {source.type}
                            </p>
                        </div>
                        {config.source?.id === source.id && (
                            <div className="flex-shrink-0">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            </div>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
