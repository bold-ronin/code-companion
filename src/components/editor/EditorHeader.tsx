import { Link } from "react-router-dom";
import { Code2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const EditorHeader = () => {
  return (
    <header className="h-14 border-b border-border bg-background/80 backdrop-blur-xl flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center group-hover:scale-110 transition-transform">
            <Code2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg">NovaAI</span>
        </Link>
        <div className="h-6 w-px bg-border" />
        <span className="text-sm text-muted-foreground">Code Editor</span>
      </div>
      
      <div className="flex items-center gap-2">
        <Link to="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
    </header>
  );
};
