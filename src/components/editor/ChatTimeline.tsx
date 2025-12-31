import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  RotateCcw, 
  Check, 
  Sparkles, 
  User, 
  Bot,
  Copy,
  ChevronDown,
  ChevronUp,
  Loader2
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  files?: Record<string, string>;
  status?: "pending" | "generating" | "complete" | "error";
}

interface ChatTimelineProps {
  messages: ChatMessage[];
  isGenerating: boolean;
  onRegenerate: (messageId: string) => void;
  onApplyChanges: (files: Record<string, string>) => void;
  currentPrompt: string;
}

export const ChatTimeline = ({
  messages,
  isGenerating,
  onRegenerate,
  onApplyChanges,
  currentPrompt,
}: ChatTimelineProps) => {
  const [expandedMessages, setExpandedMessages] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpandedMessages(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="h-full flex flex-col bg-card/30">
      {/* Header */}
      <div className="p-4 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-lg">Iterations</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Chat history & changes
        </p>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No iterations yet</p>
              <p className="text-xs mt-1">Start building to see your changes here</p>
            </div>
          ) : (
            messages.map((message) => {
              const isExpanded = expandedMessages.has(message.id);
              const isAssistant = message.role === "assistant";
              const hasFiles = message.files && Object.keys(message.files).length > 0;
              
              return (
                <div
                  key={message.id}
                  className={cn(
                    "rounded-lg border transition-all",
                    isAssistant 
                      ? "bg-primary/5 border-primary/20" 
                      : "bg-muted/50 border-border",
                    message.status === "generating" && "animate-pulse"
                  )}
                >
                  {/* Message Header */}
                  <div className="p-3 flex items-start gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                      isAssistant ? "bg-primary/20" : "bg-muted"
                    )}>
                      {isAssistant ? (
                        message.status === "generating" ? (
                          <Loader2 className="w-4 h-4 text-primary animate-spin" />
                        ) : (
                          <Bot className="w-4 h-4 text-primary" />
                        )
                      ) : (
                        <User className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-muted-foreground">
                          {isAssistant ? "NovaAI" : "You"}
                        </span>
                        <span className="text-xs text-muted-foreground/60">
                          {message.timestamp.toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </span>
                      </div>
                      
                      <p className={cn(
                        "text-sm mt-1",
                        !isExpanded && "line-clamp-2"
                      )}>
                        {message.content}
                      </p>
                      
                      {message.content.length > 100 && (
                        <button
                          onClick={() => toggleExpand(message.id)}
                          className="text-xs text-primary hover:underline mt-1 flex items-center gap-1"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="w-3 h-3" />
                              Show less
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3 h-3" />
                              Show more
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Files Preview (for assistant messages) */}
                  {isAssistant && hasFiles && (
                    <div className="px-3 pb-2">
                      <div className="text-xs text-muted-foreground mb-2">
                        {Object.keys(message.files!).length} file(s) generated
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {Object.keys(message.files!).slice(0, 5).map((file) => (
                          <span
                            key={file}
                            className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground"
                          >
                            {file.split('/').pop()}
                          </span>
                        ))}
                        {Object.keys(message.files!).length > 5 && (
                          <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">
                            +{Object.keys(message.files!).length - 5} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  {isAssistant && message.status === "complete" && (
                    <div className="px-3 pb-3 flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => copyToClipboard(message.content)}
                      >
                        <Copy className="w-3 h-3 mr-1.5" />
                        Copy
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => onRegenerate(message.id)}
                        disabled={isGenerating}
                      >
                        <RotateCcw className="w-3 h-3 mr-1.5" />
                        Regenerate
                      </Button>
                      {hasFiles && (
                        <Button
                          variant="default"
                          size="sm"
                          className="h-7 text-xs ml-auto"
                          onClick={() => onApplyChanges(message.files!)}
                        >
                          <Check className="w-3 h-3 mr-1.5" />
                          Apply
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Current generating indicator */}
          {isGenerating && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground animate-pulse">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generating...</span>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
