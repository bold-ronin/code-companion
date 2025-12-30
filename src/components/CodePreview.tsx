import { useEffect, useState } from "react";

const codeLines = [
  { text: '// Building your app...', color: 'text-muted-foreground' },
  { text: 'import { createApp } from "nova"', color: 'text-foreground' },
  { text: '', color: '' },
  { text: 'const app = createApp({', color: 'text-foreground' },
  { text: '  name: "MyAwesomeApp",', color: 'text-primary' },
  { text: '  framework: "react",', color: 'text-primary' },
  { text: '  database: true,', color: 'text-accent' },
  { text: '  auth: "oauth",', color: 'text-accent' },
  { text: '})', color: 'text-foreground' },
  { text: '', color: '' },
  { text: '// AI generating components...', color: 'text-muted-foreground' },
  { text: 'app.generate("dashboard")', color: 'text-primary' },
  { text: '', color: '' },
  { text: '✓ Dashboard created', color: 'text-green-400' },
  { text: '✓ API routes configured', color: 'text-green-400' },
  { text: '✓ Database connected', color: 'text-green-400' },
];

export const CodePreview = () => {
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleLines(prev => {
        if (prev >= codeLines.length) {
          setTimeout(() => setVisibleLines(0), 2000);
          return prev;
        }
        return prev + 1;
      });
    }, 200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative glass-card rounded-2xl overflow-hidden">
      {/* Window header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50 bg-secondary/30">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80" />
        </div>
        <span className="text-sm text-muted-foreground font-mono ml-2">nova-ai.ts</span>
      </div>

      {/* Code content */}
      <div className="p-6 font-mono text-sm space-y-1 min-h-[400px]">
        {codeLines.slice(0, visibleLines).map((line, index) => (
          <div 
            key={index} 
            className={`${line.color} animate-fade-in flex items-center`}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <span className="text-muted-foreground/50 w-6 text-right mr-4 select-none">
              {index + 1}
            </span>
            <span>{line.text}</span>
          </div>
        ))}
        
        {/* Cursor */}
        {visibleLines < codeLines.length && (
          <div className="flex items-center">
            <span className="text-muted-foreground/50 w-6 text-right mr-4 select-none">
              {visibleLines + 1}
            </span>
            <span className="w-2 h-5 bg-primary animate-blink" />
          </div>
        )}
      </div>

      {/* Glow effect */}
      <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-3/4 h-40 bg-primary/20 blur-[60px]" />
    </div>
  );
};
