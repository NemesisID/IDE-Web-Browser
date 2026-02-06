/**
 * Code Runner Service
 * 
 * The "Brain" of the app - routes code execution to the appropriate environment
 * based on file extension and execution mode.
 */

import { executeCode } from './pistonApi';
import { getPistonLanguage } from '../utils/languageDetector';

/**
 * Execution targets
 */
export const ExecutionTarget = {
    WEB_IFRAME: 'web-iframe',      // Client-side HTML/CSS/JS
    WEB_SERVER: 'web-server',      // PHP, Python CGI -> renders HTML
    NATIVE_TERMINAL: 'native-terminal', // Python script, Node.js
};

/**
 * Determine execution target based on file extension and mode
 * @param {string} filename - Name of the file
 * @param {string} mode - Execution mode ('web' or 'native')
 * @returns {string} - Execution target
 */
export const getExecutionTarget = (filename, mode = 'auto') => {
    if (!filename) return null;

    const ext = filename.split('.').pop()?.toLowerCase();

    // HTML always goes to web iframe
    if (ext === 'html' || ext === 'htm') {
        return ExecutionTarget.WEB_IFRAME;
    }

    // CSS alone doesn't run, but if selected, show in web iframe
    if (ext === 'css') {
        return ExecutionTarget.WEB_IFRAME;
    }

    // PHP always runs server-side and outputs HTML
    if (ext === 'php') {
        return ExecutionTarget.WEB_SERVER;
    }

    // Python: depends on mode
    if (ext === 'py') {
        return mode === 'web'
            ? ExecutionTarget.WEB_SERVER
            : ExecutionTarget.NATIVE_TERMINAL;
    }

    // JavaScript: depends on mode
    if (ext === 'js' || ext === 'jsx') {
        return mode === 'web'
            ? ExecutionTarget.WEB_IFRAME
            : ExecutionTarget.NATIVE_TERMINAL;
    }

    return null;
};

/**
 * Bundle HTML with related CSS and JS files
 * @param {string} htmlContent - HTML file content
 * @param {Object} files - Virtual file system to find related files
 * @param {string} currentFileId - ID of the current HTML file
 * @returns {string} - Bundled HTML with inline CSS and JS
 */
export const bundleWebContent = (htmlContent, files, currentFileId) => {
    let bundledHtml = htmlContent;

    // Find all files in the same directory level
    const allFiles = flattenFiles(files);

    // Find CSS files referenced in HTML
    const cssRegex = /<link[^>]+href=["']([^"']+\.css)["'][^>]*>/gi;
    const cssMatches = [...htmlContent.matchAll(cssRegex)];

    for (const match of cssMatches) {
        const cssFilename = match[1];
        const cssFile = allFiles.find(f => f.name === cssFilename || f.name.endsWith('/' + cssFilename));

        if (cssFile && cssFile.content) {
            // Replace link tag with inline style
            bundledHtml = bundledHtml.replace(
                match[0],
                `<style>/* ${cssFilename} */\n${cssFile.content}\n</style>`
            );
        }
    }

    // Find JS files referenced in HTML
    const jsRegex = /<script[^>]+src=["']([^"']+\.js)["'][^>]*><\/script>/gi;
    const jsMatches = [...htmlContent.matchAll(jsRegex)];

    for (const match of jsMatches) {
        const jsFilename = match[1];
        const jsFile = allFiles.find(f => f.name === jsFilename || f.name.endsWith('/' + jsFilename));

        if (jsFile && jsFile.content) {
            // Replace script tag with inline script
            bundledHtml = bundledHtml.replace(
                match[0],
                `<script>/* ${jsFilename} */\n${jsFile.content}\n</script>`
            );
        }
    }

    return bundledHtml;
};

/**
 * Flatten file tree into array
 */
const flattenFiles = (node, path = '') => {
    const result = [];

    if (!node) return result;

    if (node.type === 'file') {
        result.push({ ...node, path: path + node.name });
    }

    if (node.children) {
        for (const child of node.children) {
            result.push(...flattenFiles(child, path + node.name + '/'));
        }
    }

    return result;
};

/**
 * Create sandboxed HTML for iframe with console interception
 * @param {string} html - HTML content to render
 * @returns {string} - HTML with console interception
 */
export const createSandboxedHtml = (html) => {
    // Inject console interceptor script at the beginning of body or html
    const consoleInterceptor = `
<script>
(function() {
  const originalConsole = {
    log: console.log,
    error: console.error,
    warn: console.warn,
    info: console.info
  };
  
  function sendToParent(type, args) {
    try {
      const message = {
        type: 'console',
        method: type,
        args: Array.from(args).map(arg => {
          try {
            if (typeof arg === 'object') {
              return JSON.stringify(arg, null, 2);
            }
            return String(arg);
          } catch (e) {
            return String(arg);
          }
        })
      };
      window.parent.postMessage(message, '*');
    } catch (e) {}
  }
  
  console.log = function() {
    sendToParent('log', arguments);
    originalConsole.log.apply(console, arguments);
  };
  
  console.error = function() {
    sendToParent('error', arguments);
    originalConsole.error.apply(console, arguments);
  };
  
  console.warn = function() {
    sendToParent('warn', arguments);
    originalConsole.warn.apply(console, arguments);
  };
  
  console.info = function() {
    sendToParent('info', arguments);
    originalConsole.info.apply(console, arguments);
  };
  
  // Catch unhandled errors
  window.onerror = function(message, source, lineno, colno, error) {
    sendToParent('error', ['Uncaught Error: ' + message + ' at line ' + lineno]);
    return false;
  };
  
  // Notify parent that page loaded
  window.addEventListener('load', function() {
    window.parent.postMessage({ type: 'loaded' }, '*');
  });
})();
</script>
`;

    // Insert interceptor after <head> or at the beginning
    if (html.includes('<head>')) {
        return html.replace('<head>', '<head>' + consoleInterceptor);
    } else if (html.includes('<html>')) {
        return html.replace('<html>', '<html><head>' + consoleInterceptor + '</head>');
    } else {
        return consoleInterceptor + html;
    }
};

/**
 * Execute code and return result based on target
 * @param {string} filename - File name
 * @param {string} content - File content
 * @param {Object} fileSystem - Virtual file system
 * @param {string} mode - Execution mode
 * @returns {Promise<{target: string, result: any}>}
 */
export const runCode = async (filename, content, fileSystem, mode = 'auto') => {
    const target = getExecutionTarget(filename, mode);

    if (!target) {
        throw new Error(`Cannot determine execution target for file: ${filename}`);
    }

    const ext = filename.split('.').pop()?.toLowerCase();

    // Scenario A: Client-side web (HTML/CSS/JS in browser)
    if (target === ExecutionTarget.WEB_IFRAME) {
        let htmlContent = content;

        // If it's an HTML file, bundle with CSS and JS
        if (ext === 'html' || ext === 'htm') {
            htmlContent = bundleWebContent(content, fileSystem, null);
        } else if (ext === 'css') {
            // Wrap CSS in a simple HTML page
            htmlContent = `<!DOCTYPE html>
<html>
<head><style>${content}</style></head>
<body><p>CSS file preview - no HTML content</p></body>
</html>`;
        } else if (ext === 'js') {
            // Wrap JS in a simple HTML page for browser execution
            htmlContent = `<!DOCTYPE html>
<html>
<head></head>
<body>
<p>JavaScript file preview - check console for output</p>
<script>${content}</script>
</body>
</html>`;
        }

        return {
            target: ExecutionTarget.WEB_IFRAME,
            result: {
                html: createSandboxedHtml(htmlContent),
            },
        };
    }

    // Scenario B & C: Server-side execution via Piston
    if (target === ExecutionTarget.WEB_SERVER || target === ExecutionTarget.NATIVE_TERMINAL) {
        const language = getPistonLanguage(filename);

        if (!language) {
            throw new Error(`No Piston language mapping for: ${filename}`);
        }

        const result = await executeCode(language, content, filename.split('.')[0]);

        return {
            target,
            result: {
                stdout: result.stdout,
                stderr: result.stderr,
                exitCode: result.code,
            },
        };
    }

    throw new Error(`Unknown execution target: ${target}`);
};

export default {
    ExecutionTarget,
    getExecutionTarget,
    bundleWebContent,
    createSandboxedHtml,
    runCode,
};
