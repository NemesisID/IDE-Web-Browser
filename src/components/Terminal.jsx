import { useEffect, useRef, useCallback } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

/**
 * Terminal Component
 * 
 * Xterm.js terminal for native script output (Python, Node.js)
 */

const Terminal = ({ output, isRunning }) => {
    const terminalRef = useRef(null);
    const xtermRef = useRef(null);
    const fitAddonRef = useRef(null);
    const lastOutputRef = useRef('');

    // Initialize terminal
    useEffect(() => {
        if (!terminalRef.current) return;

        // Create terminal instance
        const xterm = new XTerm({
            theme: {
                background: '#11111b',
                foreground: '#cdd6f4',
                cursor: '#f5e0dc',
                cursorAccent: '#11111b',
                selectionBackground: '#585b7066',
                black: '#45475a',
                red: '#f38ba8',
                green: '#a6e3a1',
                yellow: '#f9e2af',
                blue: '#89b4fa',
                magenta: '#cba6f7',
                cyan: '#94e2d5',
                white: '#bac2de',
                brightBlack: '#6c7086',
                brightRed: '#f38ba8',
                brightGreen: '#a6e3a1',
                brightYellow: '#f9e2af',
                brightBlue: '#89b4fa',
                brightMagenta: '#cba6f7',
                brightCyan: '#94e2d5',
                brightWhite: '#cdd6f4',
            },
            fontFamily: "'Cascadia Code', 'Fira Code', 'Consolas', monospace",
            fontSize: 14,
            lineHeight: 1.4,
            cursorBlink: true,
            cursorStyle: 'block',
            scrollback: 1000,
            convertEol: true,
        });

        // Create and load fit addon
        const fitAddon = new FitAddon();
        xterm.loadAddon(fitAddon);

        // Open terminal in container
        xterm.open(terminalRef.current);

        // Store references
        xtermRef.current = xterm;
        fitAddonRef.current = fitAddon;

        // Initial fit
        setTimeout(() => {
            try {
                fitAddon.fit();
            } catch (e) {
                // Ignore fit errors
            }
        }, 100);

        // Write welcome message
        xterm.writeln('\x1b[36m╔══════════════════════════════════════════════╗\x1b[0m');
        xterm.writeln('\x1b[36m║\x1b[0m   \x1b[1;32m📟 Native Terminal\x1b[0m                          \x1b[36m║\x1b[0m');
        xterm.writeln('\x1b[36m║\x1b[0m   Run Python or Node.js scripts here         \x1b[36m║\x1b[0m');
        xterm.writeln('\x1b[36m╚══════════════════════════════════════════════╝\x1b[0m');
        xterm.writeln('');

        // Cleanup
        return () => {
            xterm.dispose();
        };
    }, []);

    // Handle window resize
    useEffect(() => {
        const handleResize = () => {
            if (fitAddonRef.current) {
                try {
                    fitAddonRef.current.fit();
                } catch (e) {
                    // Ignore fit errors
                }
            }
        };

        window.addEventListener('resize', handleResize);

        // Also fit when component updates
        const timer = setTimeout(handleResize, 100);

        return () => {
            window.removeEventListener('resize', handleResize);
            clearTimeout(timer);
        };
    }, []);

    // Write output to terminal
    useEffect(() => {
        if (!xtermRef.current || !output) return;

        // Avoid duplicate output
        if (output === lastOutputRef.current) return;
        lastOutputRef.current = output;

        const xterm = xtermRef.current;

        // Clear and write new output
        xterm.writeln('\x1b[90m──────────────────────────────────────────────\x1b[0m');
        xterm.writeln(`\x1b[1;33m▶ Execution Output:\x1b[0m`);
        xterm.writeln('');

        // Write each line
        const lines = output.split('\n');
        lines.forEach(line => {
            xterm.writeln(line);
        });

        xterm.writeln('');
    }, [output]);

    // Clear terminal
    const clearTerminal = useCallback(() => {
        if (xtermRef.current) {
            xtermRef.current.clear();
            lastOutputRef.current = '';
        }
    }, []);

    return (
        <div className="h-full flex flex-col" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
            {/* Header */}
            <div
                className="flex items-center justify-between px-3 py-2 border-b"
                style={{ borderColor: 'var(--border-color)' }}
            >
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                        Terminal
                    </span>
                    {isRunning && (
                        <span className="status-badge status-running">
                            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                            Running...
                        </span>
                    )}
                </div>
                <button
                    className="text-xs px-2 py-1 rounded hover:bg-white/10 transition-colors"
                    style={{ color: 'var(--text-secondary)' }}
                    onClick={clearTerminal}
                >
                    Clear
                </button>
            </div>

            {/* Terminal Container */}
            <div
                ref={terminalRef}
                className="flex-1 overflow-hidden"
                style={{ minHeight: 0 }}
            />
        </div>
    );
};

export default Terminal;
