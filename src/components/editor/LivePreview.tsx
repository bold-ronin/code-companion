import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Maximize2, Minimize2, AlertCircle } from "lucide-react";

interface LivePreviewProps {
  code: string;
  isLoading: boolean;
}

export const LivePreview = ({ code, isLoading }: LivePreviewProps) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  // Extract code from markdown code blocks
  const extractCode = (text: string) => {
    const codeBlockMatch = text.match(/```[\w]*\n?([\s\S]*?)```/);
    if (codeBlockMatch) {
      return codeBlockMatch[1].trim();
    }
    return text;
  };

  const cleanCode = extractCode(code);

  // Build iframe HTML with the component
  const buildPreviewHtml = (componentCode: string) => {
    // Basic detection for what kind of component this is
    const isReactComponent = 
      componentCode.includes("React") || 
      componentCode.includes("useState") || 
      componentCode.includes("const ") ||
      componentCode.includes("function ") ||
      componentCode.includes("export ");

    if (!isReactComponent) {
      // If it's just HTML/CSS, render directly
      return `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            body { 
              font-family: system-ui, -apple-system, sans-serif;
              padding: 1rem;
              background: #0a0a0f;
              color: #f8fafc;
            }
          </style>
        </head>
        <body>
          ${componentCode}
        </body>
        </html>
      `;
    }

    // For React components, we need to transpile and render
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
        <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
        <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          body { 
            font-family: system-ui, -apple-system, sans-serif;
            margin: 0;
            padding: 1rem;
            background: #0a0a0f;
            color: #f8fafc;
            min-height: 100vh;
          }
          #root { min-height: 100%; }
          .error-display {
            background: #450a0a;
            border: 1px solid #dc2626;
            color: #fca5a5;
            padding: 1rem;
            border-radius: 0.5rem;
            font-family: monospace;
            white-space: pre-wrap;
            font-size: 0.875rem;
          }
        </style>
      </head>
      <body>
        <div id="root"></div>
        <script type="text/babel" data-presets="react,typescript">
          const { useState, useEffect, useRef, useMemo, useCallback, createContext, useContext } = React;
          
          // Mock common imports that might be in generated code
          const Button = ({ children, onClick, className = "", variant = "default", size = "default", disabled = false, ...props }) => {
            const baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50";
            const variants = {
              default: "bg-cyan-500 text-gray-900 hover:bg-cyan-400",
              outline: "border border-gray-600 bg-transparent hover:bg-gray-800",
              ghost: "hover:bg-gray-800",
              destructive: "bg-red-500 text-white hover:bg-red-600",
            };
            const sizes = {
              default: "h-10 px-4 py-2",
              sm: "h-9 px-3",
              lg: "h-11 px-8",
              icon: "h-10 w-10",
            };
            return React.createElement("button", {
              className: \`\${baseStyles} \${variants[variant] || variants.default} \${sizes[size] || sizes.default} \${className}\`,
              onClick,
              disabled,
              ...props
            }, children);
          };

          const Input = ({ className = "", ...props }) => {
            return React.createElement("input", {
              className: \`flex h-10 w-full rounded-md border border-gray-600 bg-gray-800 px-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 \${className}\`,
              ...props
            });
          };

          const Card = ({ children, className = "" }) => {
            return React.createElement("div", {
              className: \`rounded-lg border border-gray-700 bg-gray-800/50 p-6 \${className}\`
            }, children);
          };

          try {
            ${cleanupCode(componentCode)}
            
            // Try to find and render the component
            const componentNames = [
              'App', 'Component', 'Main', 'Page', 'Home', 'Index',
              // Also try to find any exported function component
            ];
            
            let ComponentToRender = null;
            
            // Check for common component names
            for (const name of componentNames) {
              if (typeof window[name] !== 'undefined') {
                ComponentToRender = window[name];
                break;
              }
            }
            
            // If we found a component, render it
            if (ComponentToRender) {
              const root = ReactDOM.createRoot(document.getElementById('root'));
              root.render(React.createElement(ComponentToRender));
            } else {
              // Try to evaluate as JSX directly if it looks like JSX
              const codeStr = ${JSON.stringify(componentCode)};
              if (codeStr.includes('<') && codeStr.includes('>')) {
                document.getElementById('root').innerHTML = '<div class="text-gray-400 text-center py-8">Component rendered - check the code for the main export</div>';
              }
            }
          } catch (error) {
            document.getElementById('root').innerHTML = '<div class="error-display">Error: ' + error.message + '</div>';
            window.parent.postMessage({ type: 'preview-error', message: error.message }, '*');
          }
        </script>
      </body>
      </html>
    `;
  };

  // Clean up code to make it renderable
  function cleanupCode(code: string): string {
    let cleaned = code
      // Remove TypeScript type annotations for basic rendering
      .replace(/:\s*(React\.FC|FC|JSX\.Element|ReactNode|string|number|boolean|any|\{[^}]*\}|\([^)]*\)\s*=>\s*\w+)/g, '')
      // Remove interface/type declarations
      .replace(/^(interface|type)\s+\w+[^{]*\{[^}]*\}/gm, '')
      // Convert imports to use globals
      .replace(/import\s+.*?from\s+['"][^'"]+['"];?\n?/g, '')
      // Remove export default
      .replace(/export\s+default\s+/g, 'window.App = window.App || ')
      // Remove named exports
      .replace(/export\s+(const|function|class)/g, '$1')
      // Make top-level const/function declarations global
      .replace(/^(const|let|function)\s+(\w+)/gm, (match, keyword, name) => {
        if (['Button', 'Input', 'Card'].includes(name)) {
          return `// Skipped ${name} (using built-in)`;
        }
        return `window.${name} = window.${name} || (${keyword === 'function' ? '' : ''}`;
      });

    // Close any unclosed assignments
    const openAssignments = (cleaned.match(/window\.\w+ = window\.\w+ \|\| \(/g) || []).length;
    const closeParens = (cleaned.match(/\);?\s*$/gm) || []).length;
    
    return cleaned;
  }

  useEffect(() => {
    if (!cleanCode || isLoading) return;

    setError(null);
    
    // Debounce preview updates
    const timer = setTimeout(() => {
      if (iframeRef.current) {
        const html = buildPreviewHtml(cleanCode);
        iframeRef.current.srcdoc = html;
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [cleanCode, isLoading]);

  // Listen for errors from iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'preview-error') {
        setError(event.data.message);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const refresh = () => {
    setKey(prev => prev + 1);
    setError(null);
  };

  if (!code && !isLoading) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground bg-background">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
            <div className="text-4xl">🎨</div>
          </div>
          <div>
            <p className="font-medium">Live Preview</p>
            <p className="text-sm text-muted-foreground">Your component will render here</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col bg-background ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card/50 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs text-muted-foreground font-medium">
            Live Preview
          </span>
          {isLoading && (
            <span className="text-xs text-primary animate-pulse ml-2">
              Updating...
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={refresh}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div className="px-4 py-2 bg-destructive/10 border-b border-destructive/20 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
          <span className="text-xs text-destructive truncate">{error}</span>
        </div>
      )}

      {/* Preview iframe */}
      <div className="flex-1 overflow-hidden">
        {isLoading && !code ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-10 h-10 mx-auto border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-muted-foreground">Generating preview...</p>
            </div>
          </div>
        ) : (
          <iframe
            key={key}
            ref={iframeRef}
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin"
            title="Live Preview"
          />
        )}
      </div>
    </div>
  );
};
