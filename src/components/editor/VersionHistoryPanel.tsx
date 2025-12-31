import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Version } from "@/hooks/useVersionHistory";
import { formatDistanceToNow } from "date-fns";
import { X, History, RotateCcw, Clock, ChevronLeft, ChevronRight } from "lucide-react";

interface VersionHistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  versions: Version[];
  currentVersionIndex: number;
  canGoBack: boolean;
  canGoForward: boolean;
  onRestore: (versionId: string) => void;
  onGoBack: () => void;
  onGoForward: () => void;
}

export const VersionHistoryPanel = ({
  isOpen,
  onClose,
  versions,
  currentVersionIndex,
  canGoBack,
  canGoForward,
  onRestore,
  onGoBack,
  onGoForward,
}: VersionHistoryPanelProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-lg max-h-[80vh] glass-card rounded-xl overflow-hidden gradient-border">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold gradient-text">Version History</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onGoBack}
              disabled={!canGoBack}
              className="h-8 w-8"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onGoForward}
              disabled={!canGoForward}
              className="h-8 w-8"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <ScrollArea className="h-[60vh]">
          {versions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <Clock className="w-12 h-12 mb-2 opacity-30" />
              <p>No versions yet</p>
              <p className="text-sm">Versions are saved when you generate or modify code</p>
            </div>
          ) : (
            <div className="p-4 space-y-2">
              {versions.map((version, index) => (
                <div
                  key={version.id}
                  className={`p-4 rounded-lg border transition-all ${
                    index === currentVersionIndex
                      ? "bg-primary/10 border-primary/50"
                      : "bg-card/50 border-border/50 hover:border-primary/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium truncate">{version.description}</h3>
                        {index === currentVersionIndex && (
                          <span className="px-2 py-0.5 text-xs rounded bg-primary/20 text-primary">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span>{Object.keys(version.files).length} file(s)</span>
                        <span>•</span>
                        <span>
                          {formatDistanceToNow(version.timestamp, { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    {index !== currentVersionIndex && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRestore(version.id)}
                        className="text-primary hover:text-primary"
                      >
                        <RotateCcw className="w-4 h-4 mr-1" />
                        Restore
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
};
