import { useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface ErrorFixResult {
  success: boolean;
  fixedFiles?: Record<string, string>;
  message: string;
}

// Common dependency errors and their fixes
const DEPENDENCY_FIXES: Record<string, string[]> = {
  "react-hook-form": ["react-hook-form", "@hookform/resolvers"],
  "zod": ["zod"],
  "@hookform/resolvers": ["@hookform/resolvers", "zod"],
  "react-router-dom": ["react-router-dom"],
  "recharts": ["recharts"],
  "date-fns": ["date-fns"],
  "framer-motion": ["framer-motion"],
  "@tanstack/react-query": ["@tanstack/react-query"],
  "sonner": ["sonner"],
  "clsx": ["clsx"],
  "tailwind-merge": ["tailwind-merge"],
  "class-variance-authority": ["class-variance-authority"],
  "lucide-react": ["lucide-react"],
};

// Pattern to detect missing imports
const MISSING_IMPORT_PATTERNS = [
  /Could not find dependency:\s*['"]([^'"]+)['"]/i,
  /Cannot find module\s*['"]([^'"]+)['"]/i,
  /Module not found:\s*['"]([^'"]+)['"]/i,
  /Unable to resolve\s*['"]([^'"]+)['"]/i,
];

// Pattern to detect type errors
const TYPE_ERROR_PATTERNS = [
  /Type\s*['"]([^'"]+)['"]\s*is not assignable/i,
  /Property\s*['"]([^'"]+)['"]\s*does not exist/i,
  /Cannot find name\s*['"]([^'"]+)['"]/i,
];

export const useErrorFixer = () => {
  const [isFixing, setIsFixing] = useState(false);
  const { toast } = useToast();

  // Analyze error and attempt auto-fix
  const analyzeError = useCallback((errorMessage: string): { type: string; details: string } | null => {
    // Check for missing dependency
    for (const pattern of MISSING_IMPORT_PATTERNS) {
      const match = errorMessage.match(pattern);
      if (match) {
        return { type: "missing_dependency", details: match[1] };
      }
    }

    // Check for type errors
    for (const pattern of TYPE_ERROR_PATTERNS) {
      const match = errorMessage.match(pattern);
      if (match) {
        return { type: "type_error", details: match[1] };
      }
    }

    // Check for syntax errors
    if (errorMessage.includes("Unexpected token") || errorMessage.includes("Syntax error")) {
      return { type: "syntax_error", details: errorMessage };
    }

    return null;
  }, []);

  // Auto-fix common errors without AI
  const autoFix = useCallback((
    errorMessage: string, 
    files: Record<string, string>
  ): ErrorFixResult => {
    const analysis = analyzeError(errorMessage);
    
    if (!analysis) {
      return { success: false, message: "Could not identify error type" };
    }

    if (analysis.type === "missing_dependency") {
      const dep = analysis.details;
      // For dependency errors, we can't fix them directly - need to add to Sandpack config
      // This is a limitation that requires updating SandpackPreview dependencies
      return { 
        success: false, 
        message: `Missing dependency: ${dep}. Try regenerating with this dependency included.` 
      };
    }

    if (analysis.type === "syntax_error") {
      // Syntax errors need AI to fix
      return { success: false, message: "Syntax error detected - use AI fix" };
    }

    if (analysis.type === "type_error") {
      // Type errors need AI to fix
      return { success: false, message: "Type error detected - use AI fix" };
    }

    return { success: false, message: "Unknown error type" };
  }, [analyzeError]);

  // Use AI to fix errors
  const aiFixError = useCallback(async (
    errorMessage: string,
    files: Record<string, string>
  ): Promise<ErrorFixResult> => {
    setIsFixing(true);

    try {
      const prompt = buildFixPrompt(errorMessage, files);
      
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-code`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ 
            prompt,
            language: "typescript",
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fix error");
      }

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              fullContent += content;
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Parse the fixed files from response
      const fixedFiles = parseFixedFiles(fullContent, files);
      
      if (Object.keys(fixedFiles).length > 0) {
        setIsFixing(false);
        return {
          success: true,
          fixedFiles,
          message: `Fixed ${Object.keys(fixedFiles).length} file(s)`,
        };
      }

      setIsFixing(false);
      return { success: false, message: "AI could not determine a fix" };

    } catch (error) {
      console.error("Error fixing:", error);
      setIsFixing(false);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }, []);

  // Main fix function - tries auto-fix first, then AI
  const tryFix = useCallback(async (
    errorMessage: string,
    files: Record<string, string>
  ): Promise<ErrorFixResult> => {
    // First try auto-fix
    const autoResult = autoFix(errorMessage, files);
    if (autoResult.success) {
      toast({
        title: "Auto-fixed!",
        description: autoResult.message,
      });
      return autoResult;
    }

    // Fall back to AI fix
    toast({
      title: "Attempting AI fix...",
      description: "Analyzing error and generating fix",
    });

    const aiResult = await aiFixError(errorMessage, files);
    
    if (aiResult.success) {
      toast({
        title: "Error fixed!",
        description: aiResult.message,
      });
    } else {
      toast({
        title: "Could not fix automatically",
        description: aiResult.message,
        variant: "destructive",
      });
    }

    return aiResult;
  }, [autoFix, aiFixError, toast]);

  return {
    isFixing,
    tryFix,
    analyzeError,
  };
};

function buildFixPrompt(errorMessage: string, files: Record<string, string>): string {
  const filesList = Object.entries(files)
    .map(([path, content]) => `===FILE: ${path}===\n\`\`\`tsx\n${content}\n\`\`\``)
    .join("\n\n");

  return `You are an expert React/TypeScript debugger. Fix the following error in this React application.

ERROR:
${errorMessage}

CURRENT FILES:
${filesList}

INSTRUCTIONS:
1. Analyze the error carefully
2. Identify the root cause
3. Fix ONLY the files that need changes
4. Return the complete fixed files using this format:

===FIXED: /path/to/file.tsx===
\`\`\`tsx
// complete fixed file contents
\`\`\`

Common fixes:
- Missing imports: Add the necessary import statements
- Type errors: Fix type annotations or add proper typing
- Undefined variables: Declare or import the missing variables
- Syntax errors: Fix the syntax issue

Return only the fixed files, nothing else.`;
}

function parseFixedFiles(content: string, originalFiles: Record<string, string>): Record<string, string> {
  const fixedFiles: Record<string, string> = {};
  
  // Pattern to match ===FIXED: /path/to/file.tsx=== followed by code block
  const filePattern = /===FIXED:\s*([^\s=]+)===([\s\S]*?)(?====FIXED:|$)/g;
  
  let match;
  while ((match = filePattern.exec(content)) !== null) {
    const filePath = match[1].trim();
    let fileContent = match[2].trim();
    
    // Extract code from code block if present
    const codeBlockMatch = fileContent.match(/```[\w]*\n?([\s\S]*?)```/);
    if (codeBlockMatch) {
      fileContent = codeBlockMatch[1].trim();
    }
    
    if (filePath && fileContent) {
      fixedFiles[filePath] = fileContent;
    }
  }
  
  // If no FIXED pattern found, try to find any code blocks
  if (Object.keys(fixedFiles).length === 0) {
    const codeBlockMatches = content.matchAll(/```(?:tsx?|jsx?)\n?([\s\S]*?)```/g);
    let idx = 0;
    const fileKeys = Object.keys(originalFiles).filter(k => k.endsWith('.tsx') || k.endsWith('.ts'));
    
    for (const match of codeBlockMatches) {
      if (idx < fileKeys.length) {
        fixedFiles[fileKeys[idx]] = match[1].trim();
        idx++;
      }
    }
  }
  
  return fixedFiles;
}
