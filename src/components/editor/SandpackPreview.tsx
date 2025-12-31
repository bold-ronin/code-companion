import { useMemo } from "react";
import {
  SandpackProvider,
  SandpackPreview as Preview,
  SandpackCodeEditor,
  useSandpack,
} from "@codesandbox/sandpack-react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Maximize2, Minimize2, Code, Eye } from "lucide-react";
import { useState } from "react";

interface SandpackPreviewProps {
  files: Record<string, string>;
  isLoading: boolean;
  showEditor?: boolean;
}

const PreviewControls = ({ 
  onRefresh, 
  isFullscreen, 
  onToggleFullscreen,
  showCode,
  onToggleCode 
}: {
  onRefresh: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  showCode: boolean;
  onToggleCode: () => void;
}) => {
  const { sandpack } = useSandpack();

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card/50 shrink-0">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-xs text-muted-foreground font-medium">
          Sandpack Preview
        </span>
        {sandpack.status === "running" && (
          <span className="text-xs text-primary animate-pulse ml-2">
            Running...
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onToggleCode}
        >
          {showCode ? <Eye className="w-3.5 h-3.5" /> : <Code className="w-3.5 h-3.5" />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onRefresh}
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onToggleFullscreen}
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
        </Button>
      </div>
    </div>
  );
};

const PreviewContent = ({ 
  isFullscreen, 
  onToggleFullscreen,
  showCode,
  onToggleCode 
}: { 
  isFullscreen: boolean; 
  onToggleFullscreen: () => void;
  showCode: boolean;
  onToggleCode: () => void;
}) => {
  const { sandpack } = useSandpack();

  const handleRefresh = () => {
    sandpack.runSandpack();
  };

  return (
    <div className={`h-full flex flex-col bg-background ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      <PreviewControls 
        onRefresh={handleRefresh} 
        isFullscreen={isFullscreen} 
        onToggleFullscreen={onToggleFullscreen}
        showCode={showCode}
        onToggleCode={onToggleCode}
      />
      <div className="flex-1 overflow-hidden flex">
        {showCode && (
          <div className="w-1/2 border-r border-border overflow-hidden">
            <SandpackCodeEditor 
              showLineNumbers 
              showTabs 
              style={{ height: "100%" }}
            />
          </div>
        )}
        <div className={showCode ? "w-1/2" : "w-full"}>
          <Preview 
            showRefreshButton={false}
            showOpenInCodeSandbox={false}
            style={{ height: "100%" }}
          />
        </div>
      </div>
    </div>
  );
};

export const SandpackPreview = ({ files, isLoading }: SandpackPreviewProps) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const hasFiles = useMemo(() => Object.keys(files).length > 0, [files]);

  if (!hasFiles && !isLoading) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground bg-background">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
            <div className="text-4xl">🚀</div>
          </div>
          <div>
            <p className="font-medium">App Preview</p>
            <p className="text-sm text-muted-foreground">Your app will render here</p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading && !hasFiles) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 mx-auto border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Building your app...</p>
        </div>
      </div>
    );
  }

  return (
    <SandpackProvider
      template="react-ts"
      theme="dark"
      files={files}
      customSetup={{
        dependencies: {
          "lucide-react": "latest",
          "class-variance-authority": "latest",
          "clsx": "latest",
          "tailwind-merge": "latest",
        },
      }}
      options={{
        externalResources: [
          "https://cdn.tailwindcss.com",
        ],
        classes: {
          "sp-wrapper": "h-full",
          "sp-layout": "h-full",
          "sp-stack": "h-full",
        },
      }}
    >
      <PreviewContent 
        isFullscreen={isFullscreen} 
        onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
        showCode={showCode}
        onToggleCode={() => setShowCode(!showCode)}
      />
    </SandpackProvider>
  );
};
