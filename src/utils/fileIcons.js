import {
    FileCode,
    FileType,
    FileJson,
    Braces,
    Globe,
    Folder,
    FolderOpen,
    File
} from 'lucide-react';

// Get icon component based on file extension
export const getFileIcon = (filename, isOpen = false) => {
    if (!filename || filename.endsWith('/')) {
        return isOpen ? FolderOpen : Folder;
    }

    const ext = filename.split('.').pop()?.toLowerCase();

    const iconMap = {
        'html': Globe,
        'htm': Globe,
        'css': FileType,
        'js': FileJson,
        'jsx': FileJson,
        'ts': FileCode,
        'tsx': FileCode,
        'php': Braces,
        'py': FileCode,
        'json': FileJson,
    };

    return iconMap[ext] || File;
};

// Get icon color based on file extension
export const getFileIconColor = (filename) => {
    if (!filename) return '#6c7086';

    const ext = filename.split('.').pop()?.toLowerCase();

    const colorMap = {
        'html': '#f38ba8',    // Red/Pink for HTML
        'htm': '#f38ba8',
        'css': '#89b4fa',     // Blue for CSS
        'js': '#f9e2af',      // Yellow for JS
        'jsx': '#f9e2af',
        'ts': '#89b4fa',      // Blue for TypeScript
        'tsx': '#89b4fa',
        'php': '#cba6f7',     // Purple for PHP
        'py': '#a6e3a1',      // Green for Python
        'json': '#fab387',    // Orange for JSON
    };

    return colorMap[ext] || '#6c7086';
};

// Check if file is a folder
export const isFolder = (item) => item.type === 'folder';
