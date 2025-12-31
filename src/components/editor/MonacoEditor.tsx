import { useState } from "react";
import Editor from "@monaco-editor/react";
import { cn } from "@/lib/utils";

interface MonacoEditorProps {
  files: Record<string, string>;
  activeFile: string | null;
  onFileChange?: (path: string, content: string) => void;
  readOnly?: boolean;
}

const getLanguageFromPath = (path: string): string => {
  const ext = path.split('.').pop()?.toLowerCase();
  const langMap: Record<string, string> = {
    tsx: "typescript",
    ts: "typescript",
    jsx: "javascript",
    js: "javascript",
    css: "css",
    scss: "scss",
    json: "json",
    html: "html",
    md: "markdown",
    py: "python",
  };
  return langMap[ext || ""] || "plaintext";
};

export const MonacoEditor = ({ 
  files, 
  activeFile, 
  onFileChange,
  readOnly = false 
}: MonacoEditorProps) => {
  const [openTabs, setOpenTabs] = useState<string[]>(
    activeFile ? [activeFile] : []
  );

  const currentContent = activeFile ? files[activeFile] || "" : "";
  const language = activeFile ? getLanguageFromPath(activeFile) : "plaintext";

  // Ensure active file is in tabs
  if (activeFile && !openTabs.includes(activeFile)) {
    setOpenTabs([...openTabs, activeFile]);
  }

  const handleEditorChange = (value: string | undefined) => {
    if (activeFile && onFileChange && value !== undefined) {
      onFileChange(activeFile, value);
    }
  };

  if (!activeFile) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground bg-background">
        <div className="text-center space-y-2">
          <div className="text-6xl opacity-20">{"</>"}</div>
          <p className="text-sm">Select a file to view</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Tabs */}
      <div className="h-9 border-b border-border bg-card/50 flex items-center overflow-x-auto shrink-0">
        <div className="flex">
          {openTabs.map((tab) => (
            <button
              key={tab}
              className={cn(
                "px-4 py-2 text-xs font-medium border-r border-border flex items-center gap-2 shrink-0 transition-colors",
                tab === activeFile
                  ? "bg-background text-foreground"
                  : "bg-card/30 text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="truncate max-w-[120px]">
                {tab.split('/').pop()}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          language={language}
          value={currentContent}
          theme="vs-dark"
          onChange={handleEditorChange}
          options={{
            readOnly,
            minimap: { enabled: true, scale: 0.75 },
            fontSize: 13,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            wordWrap: "off",
            automaticLayout: true,
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: "line",
            folding: true,
            lineDecorationsWidth: 8,
            lineNumbersMinChars: 4,
            tabSize: 2,
            formatOnPaste: true,
            formatOnType: true,
          }}
        />
      </div>
    </div>
  );
};
