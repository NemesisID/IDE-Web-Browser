import { useState, useEffect, useCallback } from 'react';
import { Play, Square, Settings, Zap } from 'lucide-react';
import FileExplorer from './components/FileExplorer';
import CodeEditor from './components/CodeEditor';
import OutputPanel from './components/OutputPanel';
import { useFileSystem } from './hooks/useFileSystem';
import { runCode, ExecutionTarget } from './services/codeRunner';
import './App.css';

/**
 * Exam Coding Platform - Main Application
 * 
 * A browser-based IDE for university final exams where students
 * can code in Web (HTML/CSS/JS/PHP/Python) or Native (Python/Node.js) environments.
 */

function App() {
  const {
    fileSystem,
    activeFileId,
    openFiles,
    getActiveFile,
    setActiveFile,
    closeFile,
    toggleFolder,
    createFile,
    createFolder,
    deleteItem,
    renameItem,
    updateFileContent,
    getOpenFilesData,
  } = useFileSystem();

  // Output state
  const [webHtml, setWebHtml] = useState('');
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [terminalOutput, setTerminalOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [runMode, setRunMode] = useState('auto'); // 'auto', 'web', 'native'
  const [executionError, setExecutionError] = useState(null);

  // Listen for console messages from iframe
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data && event.data.type === 'console') {
        const { method, args } = event.data;
        setConsoleLogs(prev => [...prev, {
          type: method,
          message: args.join(' '),
          timestamp: new Date().toLocaleTimeString()
        }]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Get active file
  const activeFile = getActiveFile();

  // Handle run button click
  const handleRun = useCallback(async () => {
    if (!activeFile) {
      setExecutionError('No file selected');
      return;
    }

    setIsRunning(true);
    setExecutionError(null);

    try {
      // Determine execution mode
      const mode = runMode === 'auto'
        ? (activeFile.name.endsWith('.py') || activeFile.name.endsWith('.js') ? 'native' : 'web')
        : runMode;

      const result = await runCode(
        activeFile.name,
        activeFile.content || '',
        fileSystem,
        mode
      );

      // Route output based on target
      if (result.target === ExecutionTarget.WEB_IFRAME) {
        setWebHtml(result.result.html);
        setConsoleLogs([]); // Clear previous logs
      } else if (result.target === ExecutionTarget.WEB_SERVER) {
        // Server-side generates HTML, render in iframe
        setWebHtml(result.result.stdout);
        setConsoleLogs([]);

        // Add stderr to console if any
        if (result.result.stderr) {
          setConsoleLogs([{
            type: 'error',
            message: result.result.stderr,
            timestamp: new Date().toLocaleTimeString()
          }]);
        }
      } else if (result.target === ExecutionTarget.NATIVE_TERMINAL) {
        // Native script output goes to terminal
        let output = result.result.stdout || '';
        if (result.result.stderr) {
          output += '\n\x1b[31m' + result.result.stderr + '\x1b[0m';
        }
        if (result.result.exitCode !== 0) {
          output += `\n\x1b[33mProcess exited with code: ${result.result.exitCode}\x1b[0m`;
        }
        setTerminalOutput(output);
      }
    } catch (error) {
      console.error('Execution error:', error);
      setExecutionError(error.message);
      setConsoleLogs(prev => [...prev, {
        type: 'error',
        message: `Execution failed: ${error.message}`,
        timestamp: new Date().toLocaleTimeString()
      }]);
    } finally {
      setIsRunning(false);
    }
  }, [activeFile, fileSystem, runMode]);

  // Handle clear logs
  const handleClearLogs = useCallback(() => {
    setConsoleLogs([]);
  }, []);

  // Get mode display text
  const getModeDisplay = () => {
    if (!activeFile) return 'Select a file';

    const ext = activeFile.name.split('.').pop()?.toLowerCase();

    if (runMode === 'web') {
      if (ext === 'py') return 'Python Web (CGI)';
      if (ext === 'js') return 'Browser JS';
      return 'Web Preview';
    }
    if (runMode === 'native') {
      if (ext === 'py') return 'Python Native';
      if (ext === 'js') return 'Node.js';
      return 'Terminal';
    }

    // Auto mode
    if (['html', 'htm', 'css'].includes(ext)) return 'Web Preview';
    if (ext === 'php') return 'PHP → Web';
    if (ext === 'py') return 'Python Native';
    if (ext === 'js') return 'Node.js';

    return 'Unknown';
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      {/* Header / Toolbar */}
      <header
        className="flex items-center justify-between px-4 py-2 border-b"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
      >
        {/* Left: Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Zap size={24} style={{ color: 'var(--accent-primary)' }} />
            <span className="font-bold text-lg">ExamCode IDE</span>
          </div>
          <span className="text-xs px-2 py-0.5 rounded" style={{
            backgroundColor: 'var(--accent-green)',
            color: 'var(--bg-tertiary)',
            fontWeight: 600
          }}>
            v1.0
          </span>
        </div>

        {/* Center: File tabs (simplified) */}
        <div className="flex items-center gap-1">
          {activeFile && (
            <div
              className="px-3 py-1 rounded text-sm flex items-center gap-2"
              style={{ backgroundColor: 'var(--bg-tertiary)' }}
            >
              <span style={{ color: 'var(--text-primary)' }}>{activeFile.name}</span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                ({getModeDisplay()})
              </span>
            </div>
          )}
        </div>

        {/* Right: Run controls */}
        <div className="flex items-center gap-3">
          {/* Mode selector */}
          <select
            value={runMode}
            onChange={(e) => setRunMode(e.target.value)}
            className="text-sm px-2 py-1 rounded border"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)'
            }}
          >
            <option value="auto">Auto Detect</option>
            <option value="web">Web Mode</option>
            <option value="native">Native Mode</option>
          </select>

          {/* Run button */}
          <button
            className="run-button"
            onClick={handleRun}
            disabled={isRunning || !activeFile}
          >
            {isRunning ? (
              <>
                <Square size={16} />
                Running...
              </>
            ) : (
              <>
                <Play size={16} />
                Run
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: File Explorer */}
        <div
          className="w-60 flex-shrink-0 border-r"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <FileExplorer
            fileSystem={fileSystem}
            activeFileId={activeFileId}
            onFileSelect={setActiveFile}
            onToggleFolder={toggleFolder}
            onCreateFile={createFile}
            onCreateFolder={createFolder}
            onDeleteItem={deleteItem}
            onRenameItem={renameItem}
          />
        </div>

        {/* Center: Code Editor */}
        <div className="flex-1 min-w-0">
          <CodeEditor
            file={activeFile}
            onChange={updateFileContent}
          />
        </div>

        {/* Right: Output Panel */}
        <div
          className="w-[40%] flex-shrink-0 border-l"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <OutputPanel
            webHtml={webHtml}
            consoleLogs={consoleLogs}
            terminalOutput={terminalOutput}
            isRunning={isRunning}
            onClearLogs={handleClearLogs}
          />
        </div>
      </div>

      {/* Status Bar */}
      <footer
        className="flex items-center justify-between px-4 py-1 text-xs border-t"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
      >
        <div className="flex items-center gap-4">
          <span>Exam Coding Platform</span>
          {executionError && (
            <span style={{ color: 'var(--accent-red)' }}>
              Error: {executionError}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span>Piston API</span>
          <span>UTF-8</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
