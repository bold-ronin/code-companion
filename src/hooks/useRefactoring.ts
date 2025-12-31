import { useState, useCallback } from "react";
import { Suggestion } from "@/components/editor/RefactoringSuggestions";
import { useToast } from "@/hooks/use-toast";

export const useRefactoring = () => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const analyzeCode = useCallback(async (files: Record<string, string>) => {
    if (Object.keys(files).length === 0) {
      toast({
        title: "No code to analyze",
        description: "Generate some code first",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setSuggestions([]);

    try {
      const prompt = buildAnalysisPrompt(files);
      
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
            language: "json",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to analyze code");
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

      // Parse suggestions from response
      const parsedSuggestions = parseSuggestions(fullContent);
      setSuggestions(parsedSuggestions);
      
      if (parsedSuggestions.length === 0) {
        toast({
          title: "No suggestions",
          description: "Your code looks great! No refactoring needed.",
        });
      } else {
        toast({
          title: "Analysis complete",
          description: `Found ${parsedSuggestions.length} suggestion(s)`,
        });
      }
    } catch (error) {
      console.error("Error analyzing code:", error);
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [toast]);

  const applySuggestion = useCallback((
    suggestion: Suggestion,
    files: Record<string, string>,
    updateFile: (path: string, content: string) => void
  ) => {
    if (suggestion.suggestedCode && suggestion.originalCode) {
      const fileContent = files[suggestion.file];
      if (fileContent) {
        const newContent = fileContent.replace(suggestion.originalCode, suggestion.suggestedCode);
        updateFile(suggestion.file, newContent);
        
        // Remove the applied suggestion
        setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
        
        toast({
          title: "Suggestion applied",
          description: `Updated ${suggestion.file}`,
        });
      }
    } else {
      toast({
        title: "Cannot apply",
        description: "This suggestion requires manual changes",
        variant: "destructive",
      });
    }
  }, [toast]);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
  }, []);

  return {
    suggestions,
    isAnalyzing,
    analyzeCode,
    applySuggestion,
    clearSuggestions,
  };
};

function buildAnalysisPrompt(files: Record<string, string>): string {
  const fileContents = Object.entries(files)
    .map(([path, content]) => `=== ${path} ===\n${content}`)
    .join("\n\n");

  return `You are a senior code reviewer. Analyze the following React/TypeScript code and provide refactoring suggestions.

${fileContents}

Return ONLY a JSON array of suggestions in this exact format:
[
  {
    "type": "performance" | "readability" | "best-practice" | "security",
    "title": "Short title",
    "description": "Detailed explanation of the issue and why it should be fixed",
    "file": "/path/to/file.tsx",
    "originalCode": "the exact code that should be replaced (keep it short, max 5 lines)",
    "suggestedCode": "the improved code"
  }
]

Focus on:
1. Performance optimizations (useMemo, useCallback, avoiding re-renders)
2. Code readability improvements
3. React best practices (hooks usage, component structure)
4. Security issues (XSS, injection vulnerabilities)

Return 3-5 most important suggestions. If the code is excellent, return an empty array [].
Return ONLY valid JSON, no markdown or explanation.`;
}

function parseSuggestions(content: string): Suggestion[] {
  try {
    // Try to extract JSON from the response
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    
    const parsed = JSON.parse(jsonMatch[0]);
    
    if (!Array.isArray(parsed)) return [];
    
    return parsed.map((item: any, index: number) => ({
      id: crypto.randomUUID(),
      type: item.type || "best-practice",
      title: item.title || `Suggestion ${index + 1}`,
      description: item.description || "",
      file: item.file || "/App.tsx",
      originalCode: item.originalCode,
      suggestedCode: item.suggestedCode,
    }));
  } catch (error) {
    console.error("Failed to parse suggestions:", error);
    return [];
  }
}
