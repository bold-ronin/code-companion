import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, Trash2, Code2, Loader2 } from "lucide-react";
import { savedCodeService, SavedCode } from "@/services/savedCodeService";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface SavedCodePanelProps {
  isOpen: boolean;
  onClose: () => void;
  onLoad: (code: SavedCode) => void;
}

export const SavedCodePanel = ({ isOpen, onClose, onLoad }: SavedCodePanelProps) => {
  const [savedCodes, setSavedCodes] = useState<SavedCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      loadSavedCodes();
    }
  }, [isOpen]);

  const loadSavedCodes = async () => {
    setIsLoading(true);
    try {
      const codes = await savedCodeService.getAll();
      setSavedCodes(codes);
    } catch (error) {
      toast({
        title: "Failed to load saved code",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await savedCodeService.delete(id);
      setSavedCodes(prev => prev.filter(c => c.id !== id));
      toast({ title: "Code deleted" });
    } catch (error) {
      toast({
        title: "Failed to delete",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[80vh] glass-card rounded-xl overflow-hidden gradient-border">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold gradient-text">My Saved Code</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <ScrollArea className="h-[60vh]">
          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : savedCodes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <Code2 className="w-12 h-12 mb-2 opacity-30" />
              <p>No saved code yet</p>
              <p className="text-sm">Generate some code and save it!</p>
            </div>
          ) : (
            <div className="p-4 space-y-2">
              {savedCodes.map((code) => (
                <button
                  key={code.id}
                  onClick={() => {
                    onLoad(code);
                    onClose();
                  }}
                  className="w-full text-left p-4 rounded-lg bg-card/50 hover:bg-card border border-border/50 hover:border-primary/50 transition-all group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{code.title}</h3>
                      <p className="text-sm text-muted-foreground truncate mt-1">
                        {code.prompt}
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <span className="px-2 py-0.5 rounded bg-secondary">
                          {code.language}
                        </span>
                        <span>
                          {formatDistanceToNow(new Date(code.updated_at), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive"
                      onClick={(e) => handleDelete(code.id, e)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
};
