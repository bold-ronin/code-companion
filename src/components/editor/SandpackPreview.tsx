import { useMemo, useState, forwardRef, useEffect } from "react";
import {
  SandpackProvider,
  SandpackPreview as Preview,
  SandpackCodeEditor,
  useSandpack,
  SandpackConsole,
} from "@codesandbox/sandpack-react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Maximize2, Minimize2, Code, Eye, AlertTriangle, Terminal, Wand2, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useErrorFixer } from "@/hooks/useErrorFixer";

interface SandpackPreviewProps {
  files: Record<string, string>;
  isLoading: boolean;
  showEditor?: boolean;
  onFilesUpdate?: (files: Record<string, string>) => void;
}

interface PreviewControlsProps {
  onRefresh: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  showCode: boolean;
  onToggleCode: () => void;
  showConsole: boolean;
  onToggleConsole: () => void;
  hasErrors: boolean;
  onTryFix?: () => void;
  isFixing?: boolean;
}

const PreviewControls = forwardRef<HTMLDivElement, PreviewControlsProps>(({ 
  onRefresh, 
  isFullscreen, 
  onToggleFullscreen,
  showCode,
  onToggleCode,
  showConsole,
  onToggleConsole,
  hasErrors,
  onTryFix,
  isFixing
}, ref) => {

  const { sandpack } = useSandpack();

  return (
    <div ref={ref} className="flex items-center justify-between px-4 py-2 border-b border-border bg-card/50 shrink-0">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${hasErrors ? 'bg-destructive' : 'bg-green-500'} animate-pulse`} />
        <span className="text-xs text-muted-foreground font-medium">
          Live Preview
        </span>
        {sandpack.status === "running" && !hasErrors && (
          <span className="text-xs text-primary animate-pulse ml-2">
            Running...
          </span>
        )}
        {hasErrors && (
          <span className="text-xs text-destructive ml-2 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Error
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        {hasErrors && onTryFix && (
          <Button
            variant="default"
            size="sm"
            className="h-7 text-xs gap-1.5 bg-primary hover:bg-primary/90"
            onClick={onTryFix}
            disabled={isFixing}
          >
            {isFixing ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                Fixing...
              </>
            ) : (
              <>
                <Wand2 className="w-3 h-3" />
                Try to Fix
              </>
            )}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={`h-7 w-7 ${showConsole ? 'bg-accent' : ''}`}
          onClick={onToggleConsole}
          title="Toggle Console"
        >
          <Terminal className="w-3.5 h-3.5" />
        </Button>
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
});

PreviewControls.displayName = "PreviewControls";

interface PreviewContentProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  showCode: boolean;
  onToggleCode: () => void;
  files: Record<string, string>;
  onFilesUpdate?: (files: Record<string, string>) => void;
}

const PreviewContent = forwardRef<HTMLDivElement, PreviewContentProps>(({ 
  isFullscreen, 
  onToggleFullscreen,
  showCode,
  onToggleCode,
  files,
  onFilesUpdate
}, ref) => {
  const { sandpack } = useSandpack();
  const [showConsole, setShowConsole] = useState(false);
  const { isFixing, tryFix } = useErrorFixer();
  
  const hasErrors = sandpack.error !== null;
  const errorMessage = sandpack.error?.message || "";

  const handleRefresh = () => {
    sandpack.runSandpack();
  };

  const handleTryFix = async () => {
    if (!errorMessage) return;
    
    const result = await tryFix(errorMessage, files);
    
    if (result.success && result.fixedFiles && onFilesUpdate) {
      onFilesUpdate(result.fixedFiles);
    }
  };

  return (
    <div ref={ref} className={`h-full flex flex-col bg-background ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      <PreviewControls 
        onRefresh={handleRefresh} 
        isFullscreen={isFullscreen} 
        onToggleFullscreen={onToggleFullscreen}
        showCode={showCode}
        onToggleCode={onToggleCode}
        showConsole={showConsole}
        onToggleConsole={() => setShowConsole(!showConsole)}
        hasErrors={hasErrors}
        onTryFix={handleTryFix}
        isFixing={isFixing}
      />
      
      {/* Error Banner */}
      {hasErrors && (
        <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-3 shrink-0">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-destructive">Something went wrong</p>
                {onFilesUpdate && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 text-xs border-destructive/30 text-destructive hover:bg-destructive/10"
                    onClick={handleTryFix}
                    disabled={isFixing}
                  >
                    {isFixing ? (
                      <>
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        Fixing...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3 h-3 mr-1" />
                        Try to Fix
                      </>
                    )}
                  </Button>
                )}
              </div>
              <ScrollArea className="max-h-32 mt-2">
                <pre className="text-xs text-destructive/80 font-mono whitespace-pre-wrap break-all">
                  {errorMessage}
                </pre>
              </ScrollArea>
            </div>
          </div>
        </div>
      )}
      
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 flex overflow-hidden">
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
        
        {/* Console Panel */}
        {showConsole && (
          <div className="h-48 border-t border-border bg-card/50 overflow-hidden">
            <div className="px-3 py-1.5 border-b border-border flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">Console</span>
            </div>
            <SandpackConsole style={{ height: "calc(100% - 32px)" }} />
          </div>
        )}
      </div>
    </div>
  );
});

PreviewContent.displayName = "PreviewContent";

export const SandpackPreview = ({ files, isLoading, onFilesUpdate }: SandpackPreviewProps) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const hasFiles = useMemo(() => Object.keys(files).length > 0, [files]);

  const handleFilesUpdate = (fixedFiles: Record<string, string>) => {
    if (onFilesUpdate) {
      onFilesUpdate({ ...files, ...fixedFiles });
    }
  };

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
          "react-hook-form": "^7.48.0",
          "@hookform/resolvers": "^3.3.0",
          "zod": "^3.22.0",
          "date-fns": "^3.0.0",
          "recharts": "^2.10.0",
          "react-router-dom": "^6.20.0",
          "@radix-ui/react-slot": "^1.0.0",
          "@radix-ui/react-dialog": "^1.0.0",
          "@radix-ui/react-dropdown-menu": "^2.0.0",
          "@radix-ui/react-tabs": "^1.0.0",
          "@radix-ui/react-toast": "^1.0.0",
          "@radix-ui/react-tooltip": "^1.0.0",
          "@radix-ui/react-avatar": "^1.0.0",
          "@radix-ui/react-checkbox": "^1.0.0",
          "@radix-ui/react-select": "^2.0.0",
          "@radix-ui/react-label": "^2.0.0",
          "@radix-ui/react-separator": "^1.0.0",
          "@radix-ui/react-switch": "^1.0.0",
          "@radix-ui/react-popover": "^1.0.0",
          "@radix-ui/react-scroll-area": "^1.0.0",
          "@tanstack/react-query": "^5.0.0",
          "sonner": "^1.2.0",
          "framer-motion": "^10.16.0",
          "embla-carousel-react": "^8.0.0",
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
        files={files}
        onFilesUpdate={handleFilesUpdate}
      />
    </SandpackProvider>
  );
};
