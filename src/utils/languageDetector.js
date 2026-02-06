// Detect Monaco Editor language from file extension
export const getLanguageFromExtension = (filename) => {
    if (!filename) return 'plaintext';

    const ext = filename.split('.').pop()?.toLowerCase();

    const languageMap = {
        'html': 'html',
        'htm': 'html',
        'css': 'css',
        'js': 'javascript',
        'jsx': 'javascript',
        'ts': 'typescript',
        'tsx': 'typescript',
        'php': 'php',
        'py': 'python',
        'json': 'json',
        'md': 'markdown',
        'txt': 'plaintext',
    };

    return languageMap[ext] || 'plaintext';
};

// Detect execution environment from file extension
export const getExecutionEnvironment = (filename) => {
    if (!filename) return null;

    const ext = filename.split('.').pop()?.toLowerCase();

    // Client-side web files
    if (['html', 'htm', 'css'].includes(ext)) {
        return 'web-client';
    }

    // JavaScript can be both client and Node.js
    if (['js', 'jsx'].includes(ext)) {
        return 'javascript'; // Will be determined by mode
    }

    // PHP is always server-side web
    if (ext === 'php') {
        return 'web-server-php';
    }

    // Python can be web (CGI) or native
    if (ext === 'py') {
        return 'python'; // Will be determined by mode
    }

    return null;
};

// Get Piston API language identifier
export const getPistonLanguage = (filename) => {
    if (!filename) return null;

    const ext = filename.split('.').pop()?.toLowerCase();

    const pistonMap = {
        'php': 'php',
        'py': 'python',
        'js': 'javascript',
    };

    return pistonMap[ext] || null;
};
