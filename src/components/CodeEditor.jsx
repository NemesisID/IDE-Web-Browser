import Editor from '@monaco-editor/react';
import { getLanguageFromExtension } from '../utils/languageDetector';

/**
 * Code Editor Component
 * 
 * Monaco Editor wrapper with language detection and theming.
 */

const CodeEditor = ({
    file,
    onChange,
    readOnly = false
}) => {
    // Detect language from file extension
    const language = file ? getLanguageFromExtension(file.name) : 'plaintext';

    // Handle content change
    const handleChange = (value) => {
        if (onChange && file) {
            onChange(file.id, value || '');
        }
    };

    // If no file selected
    if (!file) {
        return (
            <div className="h-full flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
                <div className="text-center" style={{ color: 'var(--text-muted)' }}>
                    <p className="text-lg mb-2">No file selected</p>
                    <p className="text-sm">Select a file from the explorer to start editing</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full w-full">
            <Editor
                height="100%"
                language={language}
                value={file.content || ''}
                onChange={handleChange}
                theme="vs-dark"
                options={{
                    minimap: { enabled: true },
                    fontSize: 14,
                    fontFamily: "'Cascadia Code', 'Fira Code', 'Consolas', monospace",
                    fontLigatures: true,
                    lineNumbers: 'on',
                    renderLineHighlight: 'all',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 2,
                    wordWrap: 'on',
                    padding: { top: 16 },
                    readOnly,
                    cursorBlinking: 'smooth',
                    cursorSmoothCaretAnimation: 'on',
                    smoothScrolling: true,
                    bracketPairColorization: { enabled: true },
                }}
                beforeMount={(monaco) => {
                    // Define custom theme
                    monaco.editor.defineTheme('ide-dark', {
                        base: 'vs-dark',
                        inherit: true,
                        rules: [
                            { token: 'comment', foreground: '6c7086', fontStyle: 'italic' },
                            { token: 'keyword', foreground: 'cba6f7' },
                            { token: 'string', foreground: 'a6e3a1' },
                            { token: 'number', foreground: 'fab387' },
                            { token: 'type', foreground: '89b4fa' },
                            { token: 'function', foreground: '89b4fa' },
                            { token: 'variable', foreground: 'cdd6f4' },
                            { token: 'tag', foreground: 'f38ba8' },
                            { token: 'attribute.name', foreground: 'f9e2af' },
                            { token: 'attribute.value', foreground: 'a6e3a1' },
                        ],
                        colors: {
                            'editor.background': '#1e1e2e',
                            'editor.foreground': '#cdd6f4',
                            'editor.lineHighlightBackground': '#313244',
                            'editor.selectionBackground': '#585b7066',
                            'editorCursor.foreground': '#f5e0dc',
                            'editorWhitespace.foreground': '#31324466',
                            'editorLineNumber.foreground': '#6c7086',
                            'editorLineNumber.activeForeground': '#cdd6f4',
                            'editor.selectionHighlightBackground': '#585b7044',
                            'editorBracketMatch.background': '#585b7066',
                            'editorBracketMatch.border': '#89b4fa',
                        }
                    });
                }}
                onMount={(editor, monaco) => {
                    // Set custom theme after mount
                    monaco.editor.setTheme('ide-dark');
                }}
            />
        </div>
    );
};

export default CodeEditor;
