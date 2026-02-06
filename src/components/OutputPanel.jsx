import { useState } from 'react';
import { Globe, TerminalSquare } from 'lucide-react';
import WebPreview from './WebPreview';
import Terminal from './Terminal';

/**
 * Output Panel Component
 * 
 * Tabbed panel switching between Web Preview and Terminal.
 */

const OutputPanel = ({
    webHtml,
    consoleLogs,
    terminalOutput,
    isRunning,
    onClearLogs
}) => {
    const [activeTab, setActiveTab] = useState('web'); // 'web' or 'terminal'

    const tabs = [
        { id: 'web', label: 'Web Preview', icon: Globe },
        { id: 'terminal', label: 'Terminal', icon: TerminalSquare },
    ];

    return (
        <div className="h-full flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
            {/* Tab Bar */}
            <div
                className="flex items-center border-b"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}
            >
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            className={`tab-button flex items-center gap-2 ${isActive ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <Icon size={14} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden">
                {activeTab === 'web' ? (
                    <WebPreview
                        htmlContent={webHtml}
                        logs={consoleLogs}
                        onClearLogs={onClearLogs}
                    />
                ) : (
                    <Terminal
                        output={terminalOutput}
                        isRunning={isRunning}
                    />
                )}
            </div>
        </div>
    );
};

export default OutputPanel;
