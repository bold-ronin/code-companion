import { useState } from "react";
import { Helmet } from "react-helmet";
import { PromptInput } from "@/components/editor/PromptInput";
import { CodeOutput } from "@/components/editor/CodeOutput";
import { LivePreview } from "@/components/editor/LivePreview";
import { SavedCodePanel } from "@/components/editor/SavedCodePanel";
import { SaveCodeDialog } from "@/components/editor/SaveCodeDialog";
import { useCodeGeneration } from "@/hooks/useCodeGeneration";
import { useAuth } from "@/contexts/AuthContext";
import { savedCodeService, SavedCode } from "@/services/savedCodeService";
import { useToast } from "@/hooks/use-toast";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, FolderOpen, Code, Eye, PanelLeft } from "lucide-react";

const Editor = () => {
  const { isLoading, generatedCode, generateCode, cancelGeneration, clearCode } = useCodeGeneration();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [showSavedPanel, setShowSavedPanel] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [activeView, setActiveView] = useState<"split" | "code" | "preview">("split");

  const handleGenerate = (prompt: string) => {
    setCurrentPrompt(prompt);
    generateCode(prompt);
  };

  const handleSave = async (title: string) => {
    try {
      await savedCodeService.create({
        title,
        prompt: currentPrompt,
        code: generatedCode,
        language: "typescript",
      });
      toast({ title: "Code saved!" });
    } catch (error) {
      toast({
        title: "Failed to save",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleLoadSaved = (saved: SavedCode) => {
    setCurrentPrompt(saved.prompt);
    clearCode();
    setTimeout(() => {
      generateCode(saved.prompt);
    }, 100);
  };

  return (
    <DashboardLayout mainScrollable={false}>
      <Helmet>
        <title>NovaAI Code Editor - Generate Code with AI</title>
        <meta name="description" content="Generate production-ready code instantly with NovaAI. Describe what you need and let AI write the code for you." />
      </Helmet>

      <div className="h-full flex flex-col overflow-hidden">
        {/* Editor toolbar - sticky */}
        <div className="h-12 border-b border-border px-4 flex items-center justify-between shrink-0 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h1 className="font-semibold gradient-text">NovaAI Editor</h1>
            
            {/* View toggle */}
            <Tabs value={activeView} onValueChange={(v) => setActiveView(v as typeof activeView)}>
              <TabsList className="h-8">
                <TabsTrigger value="split" className="h-6 px-3 text-xs gap-1.5">
                  <PanelLeft className="w-3 h-3" />
                  Split
                </TabsTrigger>
                <TabsTrigger value="code" className="h-6 px-3 text-xs gap-1.5">
                  <Code className="w-3 h-3" />
                  Code
                </TabsTrigger>
                <TabsTrigger value="preview" className="h-6 px-3 text-xs gap-1.5">
                  <Eye className="w-3 h-3" />
                  Preview
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowSavedPanel(true)}>
              <FolderOpen className="w-4 h-4 mr-2" />
              My Code
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setShowSaveDialog(true)} disabled={!generatedCode}>
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </div>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Main content area - Code & Preview */}
          <div className="flex-1 flex overflow-hidden">
            {/* Code Panel */}
            {(activeView === "split" || activeView === "code") && (
              <div className={`${activeView === "split" ? "w-1/2" : "w-full"} border-r border-border overflow-hidden`}>
                <CodeOutput 
                  code={generatedCode} 
                  isLoading={isLoading}
                  onClear={clearCode}
                />
              </div>
            )}

            {/* Preview Panel */}
            {(activeView === "split" || activeView === "preview") && (
              <div className={`${activeView === "split" ? "w-1/2" : "w-full"} overflow-hidden`}>
                <LivePreview 
                  code={generatedCode} 
                  isLoading={isLoading}
                />
              </div>
            )}
          </div>

          {/* Right Panel - Prompt Input */}
          <div className="w-full lg:w-[380px] xl:w-[420px] flex flex-col bg-card/30 border-l border-border">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold text-lg gradient-text">Generate Code</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Describe what you want to build
              </p>
            </div>

            {/* Example prompts */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Try these prompts</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Login form with email and password",
                    "Pricing cards with 3 tiers",
                    "Dashboard stats cards",
                    "Todo list with add/delete",
                    "User profile card",
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleGenerate(prompt)}
                      disabled={isLoading}
                      className="text-xs px-3 py-1.5 rounded-full bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-colors disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-border">
              <PromptInput
                onSubmit={handleGenerate}
                isLoading={isLoading}
                onCancel={cancelGeneration}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <SavedCodePanel
        isOpen={showSavedPanel}
        onClose={() => setShowSavedPanel(false)}
        onLoad={handleLoadSaved}
      />
      <SaveCodeDialog
        isOpen={showSaveDialog}
        onClose={() => setShowSaveDialog(false)}
        onSave={handleSave}
        defaultTitle={currentPrompt.slice(0, 50)}
      />
    </DashboardLayout>
  );
};

export default Editor;
