import { useState, useRef, useEffect } from 'react';
import {
    ChevronRight,
    ChevronDown,
    FilePlus,
    FolderPlus,
    Trash2,
    Pencil,
    MoreVertical
} from 'lucide-react';
import { getFileIcon, getFileIconColor } from '../utils/fileIcons';

/**
 * File Explorer Component
 * 
 * Sidebar for virtual file system with folder/file management.
 */

// Context Menu Component
const ContextMenu = ({ x, y, onClose, onAction, isFolder }) => {
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    return (
        <div
            ref={menuRef}
            className="context-menu"
            style={{ left: x, top: y }}
        >
            {isFolder && (
                <>
                    <div className="context-menu-item" onClick={() => onAction('newFile')}>
                        <FilePlus size={14} />
                        New File
                    </div>
                    <div className="context-menu-item" onClick={() => onAction('newFolder')}>
                        <FolderPlus size={14} />
                        New Folder
                    </div>
                </>
            )}
            <div className="context-menu-item" onClick={() => onAction('rename')}>
                <Pencil size={14} />
                Rename
            </div>
            <div className="context-menu-item" style={{ color: 'var(--accent-red)' }} onClick={() => onAction('delete')}>
                <Trash2 size={14} />
                Delete
            </div>
        </div>
    );
};

// Tree Item Component (File or Folder)
const TreeItem = ({
    item,
    level,
    activeFileId,
    onSelect,
    onToggle,
    onContextMenu,
    isRenaming,
    onRename,
    onRenameComplete
}) => {
    const [inputValue, setInputValue] = useState(item.name);
    const inputRef = useRef(null);
    const isFolder = item.type === 'folder';
    const isActive = item.id === activeFileId;
    const Icon = getFileIcon(isFolder ? '/' : item.name, item.isOpen);
    const iconColor = isFolder ? '#f9e2af' : getFileIconColor(item.name);

    useEffect(() => {
        if (isRenaming && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isRenaming]);

    const handleClick = () => {
        if (isFolder) {
            onToggle(item.id);
        } else {
            onSelect(item.id);
        }
    };

    const handleContextMenu = (e) => {
        e.preventDefault();
        onContextMenu(e, item);
    };

    const handleRenameKeyDown = (e) => {
        if (e.key === 'Enter') {
            onRenameComplete(item.id, inputValue);
        } else if (e.key === 'Escape') {
            onRenameComplete(null);
        }
    };

    const handleRenameBlur = () => {
        onRenameComplete(item.id, inputValue);
    };

    return (
        <div>
            <div
                className={`tree-item ${isActive ? 'active' : ''}`}
                style={{ paddingLeft: `${level * 16 + 8}px` }}
                onClick={handleClick}
                onContextMenu={handleContextMenu}
            >
                {/* Folder chevron */}
                {isFolder && (
                    <span style={{ marginRight: 4, color: 'var(--text-muted)' }}>
                        {item.isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </span>
                )}

                {/* File/Folder icon */}
                <Icon size={16} style={{ color: iconColor, marginRight: 8, flexShrink: 0 }} />

                {/* Name or input */}
                {isRenaming ? (
                    <input
                        ref={inputRef}
                        className="tree-input"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleRenameKeyDown}
                        onBlur={handleRenameBlur}
                        onClick={(e) => e.stopPropagation()}
                    />
                ) : (
                    <span style={{
                        fontSize: 13,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                    }}>
                        {item.name}
                    </span>
                )}
            </div>

            {/* Children (if folder is open) */}
            {isFolder && item.isOpen && item.children && (
                <div>
                    {item.children.map(child => (
                        <TreeItem
                            key={child.id}
                            item={child}
                            level={level + 1}
                            activeFileId={activeFileId}
                            onSelect={onSelect}
                            onToggle={onToggle}
                            onContextMenu={onContextMenu}
                            isRenaming={false}
                            onRename={onRename}
                            onRenameComplete={onRenameComplete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

// New Item Input Component
const NewItemInput = ({ parentId, type, onComplete, level }) => {
    const [value, setValue] = useState('');
    const inputRef = useRef(null);

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && value.trim()) {
            onComplete(parentId, type, value.trim());
        } else if (e.key === 'Escape') {
            onComplete(null);
        }
    };

    return (
        <div className="tree-item" style={{ paddingLeft: `${(level + 1) * 16 + 8}px` }}>
            <input
                ref={inputRef}
                className="tree-input"
                placeholder={type === 'file' ? 'filename.ext' : 'folder name'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={() => onComplete(null)}
            />
        </div>
    );
};

// Main FileExplorer Component
const FileExplorer = ({
    fileSystem,
    activeFileId,
    onFileSelect,
    onToggleFolder,
    onCreateFile,
    onCreateFolder,
    onDeleteItem,
    onRenameItem
}) => {
    const [contextMenu, setContextMenu] = useState(null);
    const [renamingId, setRenamingId] = useState(null);
    const [newItem, setNewItem] = useState(null);

    const handleContextMenu = (e, item) => {
        setContextMenu({
            x: e.clientX,
            y: e.clientY,
            item
        });
    };

    const closeContextMenu = () => {
        setContextMenu(null);
    };

    const handleContextAction = (action) => {
        const item = contextMenu.item;
        closeContextMenu();

        switch (action) {
            case 'newFile':
                setNewItem({ parentId: item.id, type: 'file', level: 0 });
                break;
            case 'newFolder':
                setNewItem({ parentId: item.id, type: 'folder', level: 0 });
                break;
            case 'rename':
                setRenamingId(item.id);
                break;
            case 'delete':
                if (confirm(`Delete "${item.name}"?`)) {
                    onDeleteItem(item.id);
                }
                break;
        }
    };

    const handleRenameComplete = (id, newName) => {
        if (id && newName && newName.trim()) {
            onRenameItem(id, newName.trim());
        }
        setRenamingId(null);
    };

    const handleNewItemComplete = (parentId, type, name) => {
        if (parentId && type && name) {
            if (type === 'file') {
                onCreateFile(parentId, name);
            } else {
                onCreateFolder(parentId, name);
            }
        }
        setNewItem(null);
    };

    const handleAddFileToRoot = () => {
        setNewItem({ parentId: fileSystem.id, type: 'file', level: 0 });
    };

    const handleAddFolderToRoot = () => {
        setNewItem({ parentId: fileSystem.id, type: 'folder', level: 0 });
    };

    return (
        <div className="h-full flex flex-col" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 border-b" style={{ borderColor: 'var(--border-color)' }}>
                <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                    Explorer
                </span>
                <div className="flex gap-1">
                    <button
                        className="p-1 rounded hover:bg-white/10 transition-colors"
                        onClick={handleAddFileToRoot}
                        title="New File"
                    >
                        <FilePlus size={14} style={{ color: 'var(--text-secondary)' }} />
                    </button>
                    <button
                        className="p-1 rounded hover:bg-white/10 transition-colors"
                        onClick={handleAddFolderToRoot}
                        title="New Folder"
                    >
                        <FolderPlus size={14} style={{ color: 'var(--text-secondary)' }} />
                    </button>
                </div>
            </div>

            {/* Tree */}
            <div className="flex-1 overflow-auto py-2">
                <TreeItem
                    item={fileSystem}
                    level={0}
                    activeFileId={activeFileId}
                    onSelect={onFileSelect}
                    onToggle={onToggleFolder}
                    onContextMenu={handleContextMenu}
                    isRenaming={renamingId === fileSystem.id}
                    onRename={setRenamingId}
                    onRenameComplete={handleRenameComplete}
                />

                {/* New item input (shown inside the tree) */}
                {newItem && (
                    <NewItemInput
                        parentId={newItem.parentId}
                        type={newItem.type}
                        level={newItem.level}
                        onComplete={handleNewItemComplete}
                    />
                )}
            </div>

            {/* Context Menu */}
            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    isFolder={contextMenu.item.type === 'folder'}
                    onClose={closeContextMenu}
                    onAction={handleContextAction}
                />
            )}
        </div>
    );
};

export default FileExplorer;
