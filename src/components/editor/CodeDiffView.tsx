import { useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, X, ArrowRight } from "lucide-react";

interface CodeDiffViewProps {
  isOpen: boolean;
  onClose: () => void;
  originalFiles: Record<string, string>;
  fixedFiles: Record<string, string>;
  onApply: () => void;
  onReject: () => void;
}

interface DiffLine {
  type: "unchanged" | "added" | "removed";
  content: string;
  lineNumber: number | null;
  originalLineNumber: number | null;
}

function computeDiff(original: string, modified: string): DiffLine[] {
  const originalLines = original.split('\n');
  const modifiedLines = modified.split('\n');
  const diff: DiffLine[] = [];

  // Simple line-by-line diff
  const maxLen = Math.max(originalLines.length, modifiedLines.length);
  let origIdx = 0;
  let modIdx = 0;

  while (origIdx < originalLines.length || modIdx < modifiedLines.length) {
    const origLine = originalLines[origIdx];
    const modLine = modifiedLines[modIdx];

    if (origLine === modLine) {
      diff.push({
        type: "unchanged",
        content: origLine || "",
        lineNumber: modIdx + 1,
        originalLineNumber: origIdx + 1,
      });
      origIdx++;
      modIdx++;
    } else if (origIdx < originalLines.length && modIdx < modifiedLines.length) {
      // Look ahead for matches
      const origInMod = modifiedLines.indexOf(origLine, modIdx);
      const modInOrig = originalLines.indexOf(modLine, origIdx);

      if (origInMod !== -1 && (modInOrig === -1 || origInMod - modIdx < modInOrig - origIdx)) {
        // Added lines
        while (modIdx < origInMod) {
          diff.push({
            type: "added",
            content: modifiedLines[modIdx],
            lineNumber: modIdx + 1,
            originalLineNumber: null,
          });
          modIdx++;
        }
      } else if (modInOrig !== -1) {
        // Removed lines
        while (origIdx < modInOrig) {
          diff.push({
            type: "removed",
            content: originalLines[origIdx],
            lineNumber: null,
            originalLineNumber: origIdx + 1,
          });
          origIdx++;
        }
      } else {
        // Modified line
        diff.push({
          type: "removed",
          content: origLine,
          lineNumber: null,
          originalLineNumber: origIdx + 1,
        });
        diff.push({
          type: "added",
          content: modLine,
          lineNumber: modIdx + 1,
          originalLineNumber: null,
        });
        origIdx++;
        modIdx++;
      }
    } else if (origIdx < originalLines.length) {
      diff.push({
        type: "removed",
        content: origLine,
        lineNumber: null,
        originalLineNumber: origIdx + 1,
      });
      origIdx++;
    } else {
      diff.push({
        type: "added",
        content: modLine,
        lineNumber: modIdx + 1,
        originalLineNumber: null,
      });
      modIdx++;
    }
  }

  return diff;
}

export const CodeDiffView = ({
  isOpen,
  onClose,
  originalFiles,
  fixedFiles,
  onApply,
  onReject,
}: CodeDiffViewProps) => {
  const changedFiles = useMemo(() => {
    const changes: { path: string; diff: DiffLine[] }[] = [];
    
    for (const [path, content] of Object.entries(fixedFiles)) {
      const original = originalFiles[path] || "";
      if (original !== content) {
        changes.push({
          path,
          diff: computeDiff(original, content),
        });
      }
    }

    return changes;
  }, [originalFiles, fixedFiles]);

  const stats = useMemo(() => {
    let added = 0;
    let removed = 0;

    for (const file of changedFiles) {
      for (const line of file.diff) {
        if (line.type === "added") added++;
        if (line.type === "removed") removed++;
      }
    }

    return { added, removed, files: changedFiles.length };
  }, [changedFiles]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Review Changes
            <span className="text-sm font-normal text-muted-foreground">
              {stats.files} file(s) changed
            </span>
            <span className="text-xs text-green-500 font-mono">+{stats.added}</span>
            <span className="text-xs text-red-500 font-mono">-{stats.removed}</span>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0">
          <div className="space-y-4 p-1">
            {changedFiles.map((file) => (
              <div key={file.path} className="border border-border rounded-lg overflow-hidden">
                <div className="bg-muted/50 px-3 py-2 text-sm font-mono text-muted-foreground border-b border-border">
                  {file.path}
                </div>
                <div className="bg-card font-mono text-xs overflow-x-auto">
                  {file.diff.map((line, idx) => (
                    <div
                      key={idx}
                      className={`flex ${
                        line.type === "added"
                          ? "bg-green-500/10 text-green-400"
                          : line.type === "removed"
                          ? "bg-red-500/10 text-red-400"
                          : "text-muted-foreground"
                      }`}
                    >
                      <span className="w-12 flex-shrink-0 text-right pr-2 select-none opacity-50 border-r border-border">
                        {line.originalLineNumber || ""}
                      </span>
                      <span className="w-12 flex-shrink-0 text-right pr-2 select-none opacity-50 border-r border-border">
                        {line.lineNumber || ""}
                      </span>
                      <span className="w-6 flex-shrink-0 text-center select-none">
                        {line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}
                      </span>
                      <span className="flex-1 px-2 whitespace-pre">
                        {line.content}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {changedFiles.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No changes detected
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <Button variant="outline" onClick={onReject}>
            <X className="w-4 h-4 mr-2" />
            Reject
          </Button>
          <Button onClick={onApply} disabled={changedFiles.length === 0}>
            <Check className="w-4 h-4 mr-2" />
            Apply Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
