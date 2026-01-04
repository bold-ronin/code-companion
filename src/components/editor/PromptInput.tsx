import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2, Sparkles } from "lucide-react";

interface PromptInputProps {
  onSubmit: (prompt: string) => void;
  isLoading: boolean;
  onCancel: () => void;
  placeholder?: string;
}

const promptSuggestions = [
  "Create a React login form with email and password",
  "Build a responsive navbar with mobile menu",
  "Generate a data table with sorting and filtering",
  "Create an animated card component with hover effects",
];

export const PromptInput = ({ onSubmit, isLoading, onCancel, placeholder }: PromptInputProps) => {
  const [prompt, setPrompt] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onSubmit(prompt);
      setPrompt("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [prompt]);

  return (
    <div className="space-y-4">
      {/* Suggestions - horizontal swipable */}
      {!prompt && (
        <div className="overflow-x-auto scrollbar-hide -mx-2 px-2">
          <div className="flex gap-2 w-max pb-1">
            {promptSuggestions.map((suggestion, i) => (
              <button
                key={i}
                onClick={() => setPrompt(suggestion)}
                className="px-3 py-1.5 text-xs rounded-full glass-card text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3 h-3 inline mr-1" />
                {suggestion.slice(0, 40)}...
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative">
        <div className="glass-card rounded-xl p-1 gradient-border">
          <div className="flex items-end gap-2 p-2">
            <Textarea
              ref={textareaRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder || "Describe the code you want to generate..."}
              className="flex-1 min-h-[48px] max-h-[200px] resize-none border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground placeholder:text-muted-foreground"
              disabled={isLoading}
            />
            {isLoading ? (
              <Button
                type="button"
                variant="destructive"
                size="icon"
                onClick={onCancel}
                className="shrink-0"
              >
                <Loader2 className="w-4 h-4 animate-spin" />
              </Button>
            ) : (
              <Button
                type="submit"
                variant="default"
                size="icon"
                disabled={!prompt.trim()}
                className="shrink-0 glow-primary"
              >
                <Send className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
