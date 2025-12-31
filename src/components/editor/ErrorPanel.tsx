import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  Package, 
  Code, 
  Type, 
  FileQuestion,
  ChevronDown,
  ChevronRight,
  Filter,
  Wand2,
  Loader2
} from "lucide-react";

interface ErrorCategory {
  id: string;
  label: string;
  icon: React.ReactNode;
  pattern: RegExp[];
}

const ERROR_CATEGORIES: ErrorCategory[] = [
  {
    id: "dependency",
    label: "Missing Dependencies",
    icon: <Package className="w-3.5 h-3.5" />,
    pattern: [
      /Could not find dependency/i,
      /Cannot find module/i,
      /Module not found/i,
      /Unable to resolve/i,
    ],
  },
  {
    id: "type",
    label: "Type Errors",
    icon: <Type className="w-3.5 h-3.5" />,
    pattern: [
      /Type .* is not assignable/i,
      /Property .* does not exist/i,
      /Cannot find name/i,
      /Argument of type/i,
    ],
  },
  {
    id: "syntax",
    label: "Syntax Errors",
    icon: <Code className="w-3.5 h-3.5" />,
    pattern: [
      /Unexpected token/i,
      /Syntax error/i,
      /Expected/i,
      /Unterminated/i,
    ],
  },
  {
    id: "other",
    label: "Other Errors",
    icon: <FileQuestion className="w-3.5 h-3.5" />,
    pattern: [],
  },
];

interface ParsedError {
  message: string;
  file?: string;
  line?: number;
  category: ErrorCategory;
}

function parseErrors(errorMessage: string): ParsedError[] {
  if (!errorMessage) return [];

  const errors: ParsedError[] = [];
  const lines = errorMessage.split('\n').filter(l => l.trim());

  // Parse errors from the message
  const filePattern = /([\/\w\-\.]+\.(tsx?|jsx?|css)):?\s*(?:\((\d+):?\d*\))?/;
  
  for (const line of lines) {
    const fileMatch = line.match(filePattern);
    let category = ERROR_CATEGORIES.find(cat => 
      cat.pattern.some(p => p.test(line))
    ) || ERROR_CATEGORIES[ERROR_CATEGORIES.length - 1];

    errors.push({
      message: line.trim(),
      file: fileMatch?.[1],
      line: fileMatch?.[3] ? parseInt(fileMatch[3]) : undefined,
      category,
    });
  }

  return errors;
}

interface ErrorPanelProps {
  errorMessage: string;
  onTryFix: () => void;
  isFixing: boolean;
}

export const ErrorPanel = ({ errorMessage, onTryFix, isFixing }: ErrorPanelProps) => {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(["dependency", "syntax"]));
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const errors = useMemo(() => parseErrors(errorMessage), [errorMessage]);

  const groupedErrors = useMemo(() => {
    const groups: Record<string, ParsedError[]> = {};
    
    for (const error of errors) {
      const catId = error.category.id;
      if (!groups[catId]) groups[catId] = [];
      groups[catId].push(error);
    }

    return groups;
  }, [errors]);

  const filteredGroups = useMemo(() => {
    if (!activeFilter) return groupedErrors;
    return { [activeFilter]: groupedErrors[activeFilter] || [] };
  }, [groupedErrors, activeFilter]);

  const toggleCategory = (catId: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(catId)) {
        next.delete(catId);
      } else {
        next.add(catId);
      }
      return next;
    });
  };

  if (!errorMessage) return null;

  return (
    <div className="bg-destructive/10 border-b border-destructive/20 shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-destructive/20">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-destructive" />
          <span className="text-sm font-medium text-destructive">
            {errors.length} Error{errors.length !== 1 ? "s" : ""} Found
          </span>
          
          {/* Category filters */}
          <div className="flex items-center gap-1 ml-4">
            <Filter className="w-3 h-3 text-muted-foreground" />
            {ERROR_CATEGORIES.filter(cat => groupedErrors[cat.id]?.length > 0).map(cat => (
              <Badge
                key={cat.id}
                variant={activeFilter === cat.id ? "default" : "outline"}
                className="cursor-pointer text-xs h-5"
                onClick={() => setActiveFilter(activeFilter === cat.id ? null : cat.id)}
              >
                {cat.icon}
                <span className="ml-1">{groupedErrors[cat.id]?.length}</span>
              </Badge>
            ))}
          </div>
        </div>

        <Button
          size="sm"
          className="h-7 text-xs gap-1.5"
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
              Try to Fix All
            </>
          )}
        </Button>
      </div>

      {/* Error list */}
      <ScrollArea className="max-h-48">
        <div className="p-2 space-y-1">
          {Object.entries(filteredGroups).map(([catId, catErrors]) => {
            if (!catErrors?.length) return null;
            const category = ERROR_CATEGORIES.find(c => c.id === catId)!;
            const isExpanded = expandedCategories.has(catId);

            return (
              <div key={catId} className="border border-border/50 rounded-md overflow-hidden">
                <button
                  className="w-full flex items-center gap-2 px-3 py-1.5 bg-muted/30 hover:bg-muted/50 transition-colors"
                  onClick={() => toggleCategory(catId)}
                >
                  {isExpanded ? (
                    <ChevronDown className="w-3 h-3 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-3 h-3 text-muted-foreground" />
                  )}
                  {category.icon}
                  <span className="text-xs font-medium flex-1 text-left">
                    {category.label}
                  </span>
                  <Badge variant="secondary" className="h-4 text-[10px]">
                    {catErrors.length}
                  </Badge>
                </button>

                {isExpanded && (
                  <div className="bg-card/50">
                    {catErrors.map((error, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-1.5 text-xs font-mono text-destructive/80 border-t border-border/30 hover:bg-muted/20"
                      >
                        {error.file && (
                          <span className="text-muted-foreground mr-2">
                            {error.file}
                            {error.line && `:${error.line}`}
                          </span>
                        )}
                        <span className="break-words">{error.message}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};
