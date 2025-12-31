import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { appTemplates, templateCategories, AppTemplate } from "@/data/appTemplates";
import { cn } from "@/lib/utils";
import { Sparkles, X } from "lucide-react";

interface TemplateSelectorProps {
  onSelectTemplate: (prompt: string) => void;
  onClose: () => void;
}

export const TemplateSelector = ({ onSelectTemplate, onClose }: TemplateSelectorProps) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);

  const filteredTemplates = selectedCategory === "all" 
    ? appTemplates 
    : appTemplates.filter(t => t.category === selectedCategory);

  const handleSelect = (template: AppTemplate) => {
    onSelectTemplate(template.prompt);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-4xl max-h-[80vh] bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Choose a Template</h2>
              <p className="text-sm text-muted-foreground">
                Start with a pre-built template or customize your own
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Categories */}
        <div className="px-6 py-3 border-b border-border shrink-0">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {templateCategories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className="shrink-0"
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Templates Grid */}
        <ScrollArea className="flex-1 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTemplates.map((template) => (
              <button
                key={template.id}
                onClick={() => handleSelect(template)}
                onMouseEnter={() => setHoveredTemplate(template.id)}
                onMouseLeave={() => setHoveredTemplate(null)}
                className={cn(
                  "p-4 rounded-xl border text-left transition-all duration-200",
                  "hover:border-primary/50 hover:bg-primary/5",
                  hoveredTemplate === template.id
                    ? "border-primary/50 bg-primary/5 scale-[1.02]"
                    : "border-border bg-muted/30"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                    hoveredTemplate === template.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}>
                    <template.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm">{template.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {template.description}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-muted/30 shrink-0">
          <p className="text-xs text-muted-foreground text-center">
            Templates are starting points - customize them with follow-up prompts
          </p>
        </div>
      </div>
    </div>
  );
};
