import { useState } from "react";
import { 
  ChevronRight, 
  ChevronDown, 
  File, 
  Folder,
  FolderOpen,
  FileCode,
  FileText,
  FileJson
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface FileExplorerProps {
  files: Record<string, string>;
  activeFile: string | null;
  onFileSelect: (path: string) => void;
}

interface FileNode {
  name: string;
  path: string;
  type: "file" | "folder";
  children?: FileNode[];
}

const getFileIcon = (filename: string) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'tsx':
    case 'ts':
    case 'jsx':
    case 'js':
      return <FileCode className="w-4 h-4 text-blue-400" />;
    case 'json':
      return <FileJson className="w-4 h-4 text-yellow-400" />;
    case 'css':
    case 'scss':
      return <FileText className="w-4 h-4 text-pink-400" />;
    case 'md':
      return <FileText className="w-4 h-4 text-muted-foreground" />;
    default:
      return <File className="w-4 h-4 text-muted-foreground" />;
  }
};

const buildFileTree = (files: Record<string, string>): FileNode[] => {
  const root: FileNode[] = [];
  
  Object.keys(files).sort().forEach(path => {
    const parts = path.split('/').filter(Boolean);
    let current = root;
    
    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      const currentPath = parts.slice(0, index + 1).join('/');
      
      let existing = current.find(n => n.name === part);
      
      if (!existing) {
        existing = {
          name: part,
          path: currentPath,
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : [],
        };
        current.push(existing);
      }
      
      if (!isFile && existing.children) {
        current = existing.children;
      }
    });
  });
  
  return root;
};

const FileTreeNode = ({ 
  node, 
  depth = 0, 
  activeFile, 
  onFileSelect,
  expandedFolders,
  onToggleFolder
}: { 
  node: FileNode;
  depth?: number;
  activeFile: string | null;
  onFileSelect: (path: string) => void;
  expandedFolders: Set<string>;
  onToggleFolder: (path: string) => void;
}) => {
  const isExpanded = expandedFolders.has(node.path);
  const isActive = activeFile === node.path;
  
  if (node.type === 'folder') {
    return (
      <div>
        <button
          onClick={() => onToggleFolder(node.path)}
          className={cn(
            "w-full flex items-center gap-1.5 px-2 py-1 text-sm hover:bg-muted/50 rounded transition-colors",
          )}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
        >
          {isExpanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          )}
          {isExpanded ? (
            <FolderOpen className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <Folder className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          <span className="truncate">{node.name}</span>
        </button>
        {isExpanded && node.children && (
          <div>
            {node.children.map(child => (
              <FileTreeNode
                key={child.path}
                node={child}
                depth={depth + 1}
                activeFile={activeFile}
                onFileSelect={onFileSelect}
                expandedFolders={expandedFolders}
                onToggleFolder={onToggleFolder}
              />
            ))}
          </div>
        )}
      </div>
    );
  }
  
  return (
    <button
      onClick={() => onFileSelect(node.path)}
      className={cn(
        "w-full flex items-center gap-1.5 px-2 py-1 text-sm hover:bg-muted/50 rounded transition-colors",
        isActive && "bg-primary/10 text-primary"
      )}
      style={{ paddingLeft: `${depth * 12 + 28}px` }}
    >
      {getFileIcon(node.name)}
      <span className="truncate">{node.name}</span>
    </button>
  );
};

export const FileExplorer = ({ files, activeFile, onFileSelect }: FileExplorerProps) => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['src', 'src/components']));
  
  const fileTree = buildFileTree(files);
  
  const toggleFolder = (path: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };
  
  if (Object.keys(files).length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground text-sm">
        <Folder className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>No files yet</p>
      </div>
    );
  }
  
  return (
    <ScrollArea className="h-full">
      <div className="py-2">
        {fileTree.map(node => (
          <FileTreeNode
            key={node.path}
            node={node}
            activeFile={activeFile}
            onFileSelect={onFileSelect}
            expandedFolders={expandedFolders}
            onToggleFolder={toggleFolder}
          />
        ))}
      </div>
    </ScrollArea>
  );
};
