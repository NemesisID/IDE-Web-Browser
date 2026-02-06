import { useState, useCallback } from 'react';
import { getTemplateContent } from '../utils/templates';

/**
 * Virtual File System Hook
 * 
 * Manages the file tree structure in React state.
 * Provides operations for create, delete, rename, and content updates.
 */

// Initial file structure with example files
const createInitialFileSystem = () => ({
    id: 1,
    name: 'project',
    type: 'folder',
    isOpen: true,
    children: [
        {
            id: 2,
            name: 'index.html',
            type: 'file',
            content: getTemplateContent('index.html'),
        },
        {
            id: 3,
            name: 'style.css',
            type: 'file',
            content: getTemplateContent('style.css'),
        },
        {
            id: 4,
            name: 'script.js',
            type: 'file',
            content: getTemplateContent('script.js'),
        },
        {
            id: 5,
            name: 'server',
            type: 'folder',
            isOpen: false,
            children: [
                {
                    id: 6,
                    name: 'api.php',
                    type: 'file',
                    content: getTemplateContent('api.php'),
                },
                {
                    id: 7,
                    name: 'web_app.py',
                    type: 'file',
                    content: getTemplateContent('web_app.py', 'web'),
                },
            ],
        },
        {
            id: 8,
            name: 'scripts',
            type: 'folder',
            isOpen: false,
            children: [
                {
                    id: 9,
                    name: 'algorithm.py',
                    type: 'file',
                    content: getTemplateContent('algorithm.py', 'native'),
                },
                {
                    id: 10,
                    name: 'node_app.js',
                    type: 'file',
                    content: getTemplateContent('node_app.js', 'node'),
                },
            ],
        },
    ],
});

// Generate unique ID
let nextId = 100;
const generateId = () => nextId++;

export const useFileSystem = () => {
    const [fileSystem, setFileSystem] = useState(createInitialFileSystem);
    const [activeFileId, setActiveFileId] = useState(2); // Default to index.html
    const [openFiles, setOpenFiles] = useState([2]); // Track open tabs

    // Find a node by ID recursively
    const findNode = useCallback((node, id) => {
        if (node.id === id) return node;
        if (node.children) {
            for (const child of node.children) {
                const found = findNode(child, id);
                if (found) return found;
            }
        }
        return null;
    }, []);

    // Find parent of a node by ID
    const findParent = useCallback((node, id, parent = null) => {
        if (node.id === id) return parent;
        if (node.children) {
            for (const child of node.children) {
                const found = findParent(child, id, node);
                if (found) return found;
            }
        }
        return null;
    }, []);

    // Update a node in the tree
    const updateNode = useCallback((tree, id, updates) => {
        if (tree.id === id) {
            return { ...tree, ...updates };
        }
        if (tree.children) {
            return {
                ...tree,
                children: tree.children.map(child => updateNode(child, id, updates)),
            };
        }
        return tree;
    }, []);

    // Add a child to a folder
    const addChild = useCallback((tree, parentId, newChild) => {
        if (tree.id === parentId && tree.type === 'folder') {
            return {
                ...tree,
                children: [...(tree.children || []), newChild],
                isOpen: true,
            };
        }
        if (tree.children) {
            return {
                ...tree,
                children: tree.children.map(child => addChild(child, parentId, newChild)),
            };
        }
        return tree;
    }, []);

    // Remove a node from the tree
    const removeNode = useCallback((tree, id) => {
        if (tree.children) {
            const filtered = tree.children.filter(child => child.id !== id);
            return {
                ...tree,
                children: filtered.map(child => removeNode(child, id)),
            };
        }
        return tree;
    }, []);

    // Get active file
    const getActiveFile = useCallback(() => {
        return findNode(fileSystem, activeFileId);
    }, [fileSystem, activeFileId, findNode]);

    // Set active file
    const setActiveFile = useCallback((id) => {
        const file = findNode(fileSystem, id);
        if (file && file.type === 'file') {
            setActiveFileId(id);
            if (!openFiles.includes(id)) {
                setOpenFiles(prev => [...prev, id]);
            }
        }
    }, [fileSystem, findNode, openFiles]);

    // Close a file tab
    const closeFile = useCallback((id) => {
        setOpenFiles(prev => {
            const newOpenFiles = prev.filter(fid => fid !== id);
            if (activeFileId === id && newOpenFiles.length > 0) {
                setActiveFileId(newOpenFiles[newOpenFiles.length - 1]);
            }
            return newOpenFiles;
        });
    }, [activeFileId]);

    // Toggle folder open/closed
    const toggleFolder = useCallback((id) => {
        setFileSystem(prev => {
            const node = findNode(prev, id);
            if (node && node.type === 'folder') {
                return updateNode(prev, id, { isOpen: !node.isOpen });
            }
            return prev;
        });
    }, [findNode, updateNode]);

    // Create new file
    const createFile = useCallback((parentId, name) => {
        const newFile = {
            id: generateId(),
            name,
            type: 'file',
            content: getTemplateContent(name),
        };
        setFileSystem(prev => addChild(prev, parentId, newFile));
        return newFile.id;
    }, [addChild]);

    // Create new folder
    const createFolder = useCallback((parentId, name) => {
        const newFolder = {
            id: generateId(),
            name,
            type: 'folder',
            isOpen: true,
            children: [],
        };
        setFileSystem(prev => addChild(prev, parentId, newFolder));
        return newFolder.id;
    }, [addChild]);

    // Delete file or folder
    const deleteItem = useCallback((id) => {
        // Don't delete root
        if (id === fileSystem.id) return;

        setFileSystem(prev => removeNode(prev, id));

        // Close file if it was open
        if (openFiles.includes(id)) {
            closeFile(id);
        }
    }, [fileSystem.id, openFiles, closeFile, removeNode]);

    // Rename file or folder
    const renameItem = useCallback((id, newName) => {
        setFileSystem(prev => updateNode(prev, id, { name: newName }));
    }, [updateNode]);

    // Update file content
    const updateFileContent = useCallback((id, content) => {
        setFileSystem(prev => updateNode(prev, id, { content }));
    }, [updateNode]);

    // Get file by ID
    const getFileById = useCallback((id) => {
        return findNode(fileSystem, id);
    }, [fileSystem, findNode]);

    // Get all open files data
    const getOpenFilesData = useCallback(() => {
        return openFiles
            .map(id => findNode(fileSystem, id))
            .filter(Boolean);
    }, [openFiles, fileSystem, findNode]);

    return {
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
        getFileById,
        getOpenFilesData,
        findNode,
    };
};

export default useFileSystem;
