import { useRef, useEffect, useState } from 'react';

/**
 * Web Preview Component
 * 
 * Renders HTML content in a sandboxed iframe with console interception.
 * Top 70%: Iframe for rendering
 * Bottom 30%: Dev Console for logs/errors
 */

const WebPreview = ({ htmlContent, logs, onClearLogs }) => {
    const iframeRef = useRef(null);
    const consoleRef = useRef(null);

    // Update iframe content when htmlContent changes
    useEffect(() => {
        if (iframeRef.current && htmlContent) {
            const iframe = iframeRef.current;

            // Create blob URL for the HTML content
            const blob = new Blob([htmlContent], { type: 'text/html' });
            const url = URL.createObjectURL(blob);

            iframe.src = url;

            // Cleanup blob URL when done
            return () => URL.revokeObjectURL(url);
        }
    }, [htmlContent]);

    // Auto-scroll console to bottom
    useEffect(() => {
        if (consoleRef.current) {
            consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
        }
    }, [logs]);

    // Get log color based on type
    const getLogColor = (type) => {
        switch (type) {
            case 'error': return 'var(--accent-red)';
            case 'warn': return 'var(--accent-yellow)';
            case 'info': return 'var(--accent-primary)';
            default: return 'var(--text-primary)';
        }
    };

    // Get log prefix based on type
    const getLogPrefix = (type) => {
        switch (type) {
            case 'error': return '✗';
            case 'warn': return '⚠';
            case 'info': return 'ℹ';
            default: return '›';
        }
    };

    return (
        <div className="h-full flex flex-col">
            {/* Iframe Container - 70% height */}
            <div className="flex-[7] relative overflow-hidden" style={{ backgroundColor: '#ffffff' }}>
                {htmlContent ? (
                    <iframe
                        ref={iframeRef}
                        title="Web Preview"
                        sandbox="allow-scripts allow-same-origin"
                        className="absolute inset-0 w-full h-full border-0"
                    />
                ) : (
                    <div className="h-full flex items-center justify-center bg-gray-100">
                        <div className="text-center text-gray-500">
                            <div className="text-4xl mb-4">🌐</div>
                            <p className="text-lg">Web Preview</p>
                            <p className="text-sm">Run HTML, CSS, JS, PHP, or Python (Web) to see output here</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Console - 30% height */}
            <div className="flex-[3] flex flex-col" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                {/* Console Header */}
                <div
                    className="flex items-center justify-between px-3 py-2 border-t border-b"
                    style={{ borderColor: 'var(--border-color)' }}
                >
                    <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                        Dev Console
                    </span>
                    <button
                        className="text-xs px-2 py-1 rounded hover:bg-white/10 transition-colors"
                        style={{ color: 'var(--text-secondary)' }}
                        onClick={onClearLogs}
                    >
                        Clear
                    </button>
                </div>

                {/* Console Content */}
                <div
                    ref={consoleRef}
                    className="flex-1 overflow-auto p-2 font-mono text-xs"
                >
                    {logs.length === 0 ? (
                        <div style={{ color: 'var(--text-muted)' }}>
                            Console output will appear here...
                        </div>
                    ) : (
                        logs.map((log, index) => (
                            <div
                                key={index}
                                className="py-0.5"
                                style={{ color: getLogColor(log.type) }}
                            >
                                <span style={{ marginRight: 8, opacity: 0.6 }}>{getLogPrefix(log.type)}</span>
                                {log.message}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default WebPreview;
