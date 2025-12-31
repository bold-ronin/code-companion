import { useEffect, useCallback } from "react";

interface KeyboardShortcutHandlers {
  onUndo?: () => void;
  onRedo?: () => void;
  onSave?: () => void;
  onExport?: () => void;
  onNewFile?: () => void;
  onTogglePreview?: () => void;
  onToggleCode?: () => void;
  onToggleConsole?: () => void;
  onClear?: () => void;
}

export const useKeyboardShortcuts = (handlers: KeyboardShortcutHandlers) => {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const modifier = isMac ? event.metaKey : event.ctrlKey;

    if (!modifier) return;

    switch (event.key.toLowerCase()) {
      case 'z':
        if (event.shiftKey) {
          // Ctrl/Cmd + Shift + Z = Redo
          event.preventDefault();
          handlers.onRedo?.();
        } else {
          // Ctrl/Cmd + Z = Undo
          event.preventDefault();
          handlers.onUndo?.();
        }
        break;

      case 'y':
        // Ctrl/Cmd + Y = Redo (Windows style)
        event.preventDefault();
        handlers.onRedo?.();
        break;

      case 's':
        // Ctrl/Cmd + S = Save/Export
        event.preventDefault();
        handlers.onSave?.();
        break;

      case 'e':
        // Ctrl/Cmd + E = Export
        if (event.shiftKey) {
          event.preventDefault();
          handlers.onExport?.();
        }
        break;

      case 'p':
        // Ctrl/Cmd + P = Toggle Preview
        if (event.shiftKey) {
          event.preventDefault();
          handlers.onTogglePreview?.();
        }
        break;

      case 'b':
        // Ctrl/Cmd + B = Toggle Code view
        if (event.shiftKey) {
          event.preventDefault();
          handlers.onToggleCode?.();
        }
        break;

      case '`':
        // Ctrl/Cmd + ` = Toggle Console
        event.preventDefault();
        handlers.onToggleConsole?.();
        break;
    }
  }, [handlers]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
};

export const getShortcutDisplay = (key: string, shift = false): string => {
  const isMac = typeof navigator !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const modifier = isMac ? '⌘' : 'Ctrl';
  const shiftKey = shift ? (isMac ? '⇧' : 'Shift+') : '';
  return `${modifier}+${shiftKey}${key.toUpperCase()}`;
};
