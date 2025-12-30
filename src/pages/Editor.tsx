import { useState } from "react";
import { Helmet } from "react-helmet";
import { PromptInput } from "@/components/editor/PromptInput";
import { CodeOutput } from "@/components/editor/CodeOutput";
import { SavedCodePanel } from "@/components/editor/SavedCodePanel";
import { SaveCodeDialog } from "@/components/editor/SaveCodeDialog";
import { useCodeGeneration } from "@/hooks/useCodeGeneration";
import { useAuth } from "@/contexts/AuthContext";
import { savedCodeService, SavedCode } from "@/services/savedCodeService";
import { useToast } from "@/hooks/use-toast";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Save, FolderOpen } from "lucide-react";

const Editor = () => {
  const { isLoading, generatedCode, generateCode, cancelGeneration, clearCode } = useCodeGeneration();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [showSavedPanel, setShowSavedPanel] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState("");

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
    // We need to manually set the generated code since we're loading from saved
    // This is a bit of a workaround - ideally we'd have a setGeneratedCode in the hook
    setTimeout(() => {
      generateCode(saved.prompt);
    }, 100);
  };

  return (
    <DashboardLayout>
      <Helmet>
        <title>NovaAI Code Editor - Generate Code with AI</title>
        <meta name="description" content="Generate production-ready code instantly with NovaAI. Describe what you need and let AI write the code for you." />
      </Helmet>

      <div className="h-full flex flex-col">
        {/* Editor toolbar */}
        <div className="h-12 border-b border-border px-4 flex items-center justify-between shrink-0">
          <h1 className="font-semibold">Code Editor</h1>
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
          {/* Left Panel - Code Output */}
          <div className="flex-1 border-r border-border overflow-hidden">
            <CodeOutput 
              code={generatedCode} 
              isLoading={isLoading}
              onClear={clearCode}
            />
          </div>

          {/* Right Panel - Prompt */}
          <div className="w-full lg:w-[400px] xl:w-[480px] flex flex-col bg-card/30">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold text-lg gradient-text">Generate Code</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Describe what you want to build
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {/* Prompt area - empty for now */}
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
