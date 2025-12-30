import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Copy, Check, Download, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CodeOutputProps {
  code: string;
  isLoading: boolean;
  onClear: () => void;
}

export const CodeOutput = ({ code, isLoading, onClear }: CodeOutputProps) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  // Extract code from markdown code blocks
  const extractCode = (text: string) => {
    const codeBlockMatch = text.match(/```[\w]*\n?([\s\S]*?)```/);
    if (codeBlockMatch) {
      return codeBlockMatch[1].trim();
    }
    return text;
  };

  // Detect language from markdown
  const detectLanguage = (text: string) => {
    const langMatch = text.match(/```(\w+)/);
    return langMatch ? langMatch[1] : "typescript";
  };

  const cleanCode = extractCode(code);
  const language = detectLanguage(code);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(cleanCode);
    setCopied(true);
    toast({ title: "Copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCode = () => {
    const extensions: Record<string, string> = {
      typescript: "tsx",
      javascript: "js",
      python: "py",
      html: "html",
      css: "css",
      json: "json",
    };
    const ext = extensions[language] || "txt";
    const blob = new Blob([cleanCode], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `generated-code.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!code && !isLoading) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        <div className="text-center space-y-2">
          <div className="text-6xl opacity-20">{"</>"}</div>
          <p>Your generated code will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card/50">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-destructive/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-xs text-muted-foreground font-mono ml-2">
            {language}
          </span>
          {isLoading && (
            <span className="text-xs text-primary animate-pulse ml-2">
              Generating...
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={copyToClipboard}
            disabled={!cleanCode}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={downloadCode}
            disabled={!cleanCode}
          >
            <Download className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
            onClick={onClear}
            disabled={!code}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Code content */}
      <div className="flex-1 overflow-auto p-4">
        <pre className="font-mono text-sm leading-relaxed">
          <code className="text-foreground whitespace-pre-wrap break-words">
            {cleanCode}
            {isLoading && <span className="animate-blink text-primary">▋</span>}
          </code>
        </pre>
      </div>
    </div>
  );
};
