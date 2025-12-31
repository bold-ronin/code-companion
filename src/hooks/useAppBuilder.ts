import { useState, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { ChatMessage } from "@/components/editor/ChatTimeline";

interface AppBuilderState {
  files: Record<string, string>;
  isGenerating: boolean;
  messages: ChatMessage[];
  activeFile: string | null;
}

// Default app template
const DEFAULT_FILES: Record<string, string> = {
  "/App.tsx": `export default function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Welcome to Your App</h1>
        <p className="text-gray-400">Start building something amazing!</p>
      </div>
    </div>
  );
}`,
  "/index.css": `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: system-ui, -apple-system, sans-serif;
}`,
};

export const useAppBuilder = () => {
  const [state, setState] = useState<AppBuilderState>({
    files: {},
    isGenerating: false,
    messages: [],
    activeFile: null,
  });
  const abortControllerRef = useRef<AbortController | null>(null);
  const { toast } = useToast();

  const generateApp = useCallback(async (prompt: string) => {
    if (!prompt.trim()) return;

    const userMessageId = crypto.randomUUID();
    const assistantMessageId = crypto.randomUUID();

    // Add user message
    const userMessage: ChatMessage = {
      id: userMessageId,
      role: "user",
      content: prompt,
      timestamp: new Date(),
      status: "complete",
    };

    // Add pending assistant message
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: "assistant",
      content: "Building your app...",
      timestamp: new Date(),
      status: "generating",
    };

    setState(prev => ({
      ...prev,
      isGenerating: true,
      messages: [...prev.messages, userMessage, assistantMessage],
    }));

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-code`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ 
            prompt: buildAppPrompt(prompt),
            language: "typescript",
          }),
          signal: abortControllerRef.current.signal,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate app");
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
              
              // Update assistant message content in real-time
              setState(prev => ({
                ...prev,
                messages: prev.messages.map(m => 
                  m.id === assistantMessageId 
                    ? { ...m, content: fullContent }
                    : m
                ),
              }));
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Parse generated files from the response
      const generatedFiles = parseGeneratedFiles(fullContent);
      
      // Merge with defaults and update state
      const finalFiles = { ...DEFAULT_FILES, ...generatedFiles };

      setState(prev => ({
        ...prev,
        isGenerating: false,
        files: finalFiles,
        activeFile: "/App.tsx",
        messages: prev.messages.map(m => 
          m.id === assistantMessageId 
            ? { 
                ...m, 
                content: `Generated ${Object.keys(generatedFiles).length} files for your app.`,
                files: finalFiles,
                status: "complete" as const,
              }
            : m
        ),
      }));

    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        console.log("Generation cancelled");
        return;
      }

      console.error("Error generating app:", error);
      
      setState(prev => ({
        ...prev,
        isGenerating: false,
        messages: prev.messages.map(m => 
          m.id === assistantMessageId 
            ? { ...m, content: `Error: ${error instanceof Error ? error.message : "Unknown error"}`, status: "error" as const }
            : m
        ),
      }));

      toast({
        title: "Generation failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    }
  }, [toast]);

  const regenerate = useCallback((messageId: string) => {
    const messageIndex = state.messages.findIndex(m => m.id === messageId);
    if (messageIndex <= 0) return;
    
    // Find the user message before this assistant message
    const userMessage = state.messages[messageIndex - 1];
    if (userMessage?.role !== "user") return;
    
    // Remove messages from this point forward and regenerate
    setState(prev => ({
      ...prev,
      messages: prev.messages.slice(0, messageIndex - 1),
    }));
    
    generateApp(userMessage.content);
  }, [state.messages, generateApp]);

  const applyChanges = useCallback((files: Record<string, string>) => {
    setState(prev => ({
      ...prev,
      files: { ...prev.files, ...files },
    }));
    
    toast({
      title: "Changes applied",
      description: `Updated ${Object.keys(files).length} file(s)`,
    });
  }, [toast]);

  const cancelGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setState(prev => ({ ...prev, isGenerating: false }));
    }
  }, []);

  const setActiveFile = useCallback((path: string | null) => {
    setState(prev => ({ ...prev, activeFile: path }));
  }, []);

  const updateFile = useCallback((path: string, content: string) => {
    setState(prev => ({
      ...prev,
      files: { ...prev.files, [path]: content },
    }));
  }, []);

  const clearProject = useCallback(() => {
    setState({
      files: {},
      isGenerating: false,
      messages: [],
      activeFile: null,
    });
  }, []);

  return {
    ...state,
    generateApp,
    regenerate,
    applyChanges,
    cancelGeneration,
    setActiveFile,
    updateFile,
    clearProject,
  };
};

// Build a prompt that generates multiple files
function buildAppPrompt(userPrompt: string): string {
  return `You are an expert React developer. Generate a complete React application based on this request:

"${userPrompt}"

IMPORTANT: Generate multiple files for a proper React app structure. Each file should be marked with a special format:

===FILE: /path/to/file.tsx===
\`\`\`tsx
// file contents here
\`\`\`

Generate these files:
1. /App.tsx - Main app component with routing if needed
2. /components/*.tsx - Reusable components
3. /pages/*.tsx - Page components if multiple pages are needed
4. /index.css - Tailwind styles

Use these guidelines:
- Use TypeScript with React
- Use Tailwind CSS for all styling
- Make components beautiful and responsive
- Use lucide-react for icons
- Keep code clean and well-organized
- Use semantic HTML
- Make it look professional and modern

Generate the complete app now:`;
}

// Parse the AI response to extract files
function parseGeneratedFiles(content: string): Record<string, string> {
  const files: Record<string, string> = {};
  
  // Pattern to match ===FILE: /path/to/file.tsx=== followed by code block
  const filePattern = /===FILE:\s*([^\s=]+)===([\s\S]*?)(?====FILE:|$)/g;
  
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
      files[filePath] = fileContent;
    }
  }
  
  // Fallback: if no files found, try to extract App.tsx from a single code block
  if (Object.keys(files).length === 0) {
    const codeBlockMatch = content.match(/```(?:tsx?|jsx?)\n?([\s\S]*?)```/);
    if (codeBlockMatch) {
      files["/App.tsx"] = codeBlockMatch[1].trim();
    }
  }
  
  return files;
}
