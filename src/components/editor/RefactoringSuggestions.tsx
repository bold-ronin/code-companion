import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, Sparkles, Check, Loader2, Lightbulb, AlertTriangle, Zap } from "lucide-react";

export interface Suggestion {
  id: string;
  type: "performance" | "readability" | "best-practice" | "security";
  title: string;
  description: string;
  file: string;
  originalCode?: string;
  suggestedCode?: string;
}

interface RefactoringSuggestionsProps {
  isOpen: boolean;
  onClose: () => void;
  suggestions: Suggestion[];
  isAnalyzing: boolean;
  onApplySuggestion: (suggestion: Suggestion) => void;
  onAnalyze: () => void;
}

const typeIcons = {
  performance: Zap,
  readability: Lightbulb,
  "best-practice": Check,
  security: AlertTriangle,
};

const typeColors = {
  performance: "text-yellow-500",
  readability: "text-blue-500",
  "best-practice": "text-green-500",
  security: "text-red-500",
};

export const RefactoringSuggestions = ({
  isOpen,
  onClose,
  suggestions,
  isAnalyzing,
  onApplySuggestion,
  onAnalyze,
}: RefactoringSuggestionsProps) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[80vh] glass-card rounded-xl overflow-hidden gradient-border">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold gradient-text">AI Refactoring Suggestions</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onAnalyze}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Analyze Code
                </>
              )}
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <ScrollArea className="h-[60vh]">
          {isAnalyzing ? (
            <div className="flex flex-col items-center justify-center h-40">
              <Loader2 className="w-8 h-8 animate-spin text-primary mb-2" />
              <p className="text-muted-foreground">Analyzing your code...</p>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <Sparkles className="w-12 h-12 mb-2 opacity-30" />
              <p>No suggestions yet</p>
              <p className="text-sm">Click "Analyze Code" to get AI-powered improvements</p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {suggestions.map((suggestion) => {
                const Icon = typeIcons[suggestion.type];
                const isExpanded = expandedId === suggestion.id;
                
                return (
                  <div
                    key={suggestion.id}
                    className="p-4 rounded-lg bg-card/50 border border-border/50 hover:border-primary/30 transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className={`w-4 h-4 ${typeColors[suggestion.type]}`} />
                          <span className="text-xs uppercase tracking-wide text-muted-foreground">
                            {suggestion.type.replace("-", " ")}
                          </span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">{suggestion.file}</span>
                        </div>
                        <h3 className="font-medium">{suggestion.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {suggestion.description}
                        </p>
                        
                        {suggestion.suggestedCode && (
                          <button
                            onClick={() => setExpandedId(isExpanded ? null : suggestion.id)}
                            className="text-xs text-primary hover:underline mt-2"
                          >
                            {isExpanded ? "Hide code" : "Show suggested code"}
                          </button>
                        )}
                        
                        {isExpanded && suggestion.suggestedCode && (
                          <pre className="mt-2 p-3 rounded bg-muted/50 text-xs overflow-x-auto">
                            <code>{suggestion.suggestedCode}</code>
                          </pre>
                        )}
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onApplySuggestion(suggestion)}
                        className="text-primary hover:text-primary shrink-0"
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Apply
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
};
