import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { SandpackPreview } from "@/components/editor/SandpackPreview";
import { ChatTimeline } from "@/components/editor/ChatTimeline";
import { FileExplorer } from "@/components/editor/FileExplorer";
import { MonacoEditor } from "@/components/editor/MonacoEditor";
import { PromptInput } from "@/components/editor/PromptInput";
import { TemplateSelector } from "@/components/editor/TemplateSelector";
import { VersionHistoryPanel } from "@/components/editor/VersionHistoryPanel";
import { RefactoringSuggestions } from "@/components/editor/RefactoringSuggestions";
import { useAppBuilder } from "@/hooks/useAppBuilder";
import { useVersionHistory } from "@/hooks/useVersionHistory";
import { useRefactoring } from "@/hooks/useRefactoring";
import { useKeyboardShortcuts, getShortcutDisplay } from "@/hooks/useKeyboardShortcuts";
import { exportProjectAsZip } from "@/utils/exportProject";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { 
  FolderTree, 
  MessageSquare, 
  Rocket,
  Trash2,
  PanelLeftClose,
  PanelLeft,
  Download,
  LayoutTemplate,
  Code,
  Eye,
  History,
  Sparkles,
  Undo2,
  Redo2
} from "lucide-react";

const AppBuilder = () => {
  const {
    files,
    isGenerating,
    messages,
    activeFile,
    generateApp,
    regenerate,
    applyChanges,
    cancelGeneration,
    setActiveFile,
    updateFile,
    clearProject,
  } = useAppBuilder();

  const {
    versions,
    currentVersionIndex,
    canGoBack,
    canGoForward,
    saveVersion,
    restoreVersion,
    goBack,
    goForward,
  } = useVersionHistory();

  const {
    suggestions,
    isAnalyzing,
    analyzeCode,
    applySuggestion,
  } = useRefactoring();

  const { toast } = useToast();
  const [leftPanel, setLeftPanel] = useState<"files" | "chat">("chat");
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showRefactoring, setShowRefactoring] = useState(false);
  const [rightView, setRightView] = useState<"preview" | "code">("preview");

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onUndo: useCallback(() => {
      if (canGoBack) {
        handleGoBack();
      }
    }, [canGoBack]),
    onRedo: useCallback(() => {
      if (canGoForward) {
        handleGoForward();
      }
    }, [canGoForward]),
    onSave: useCallback(() => {
      handleExport();
    }, [files]),
    onExport: useCallback(() => {
      handleExport();
    }, [files]),
    onTogglePreview: useCallback(() => {
      setRightView("preview");
    }, []),
    onToggleCode: useCallback(() => {
      setRightView("code");
    }, []),
  });

  // Save version when files change after generation
  useEffect(() => {
    if (!isGenerating && Object.keys(files).length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage?.role === "assistant" && lastMessage.status === "complete") {
        saveVersion(files, lastMessage.content.slice(0, 50) + "...");
      }
    }
  }, [isGenerating, files, messages, saveVersion]);

  const handleGenerate = (prompt: string) => {
    generateApp(prompt);
  };

  const handleExport = async () => {
    if (Object.keys(files).length === 0) {
      toast({
        title: "No files to export",
        description: "Generate an app first before exporting",
        variant: "destructive",
      });
      return;
    }

    try {
      await exportProjectAsZip(files, { projectName: "my-app" });
      toast({
        title: "Project exported!",
        description: "Your app has been downloaded as a zip file",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleTemplateSelect = (prompt: string) => {
    generateApp(prompt);
  };

  const handleRestoreVersion = (versionId: string) => {
    const restoredFiles = restoreVersion(versionId);
    if (restoredFiles) {
      applyChanges(restoredFiles);
      toast({ title: "Version restored" });
    }
  };

  const handleGoBack = () => {
    const restoredFiles = goBack();
    if (restoredFiles) {
      applyChanges(restoredFiles);
      toast({ title: "Reverted to previous version" });
    }
  };

  const handleGoForward = () => {
    const restoredFiles = goForward();
    if (restoredFiles) {
      applyChanges(restoredFiles);
      toast({ title: "Restored next version" });
    }
  };

  const handleApplySuggestion = (suggestion: any) => {
    applySuggestion(suggestion, files, updateFile);
  };

  return (
    <DashboardLayout mainScrollable={false}>
      <Helmet>
        <title>App Builder - NovaAI</title>
        <meta name="description" content="Build complete React applications from natural language prompts with NovaAI App Builder." />
      </Helmet>

      <div className="h-full flex flex-col overflow-hidden">
        {/* Header */}
        <div className="h-12 border-b border-border px-4 flex items-center justify-between shrink-0 bg-card/80 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Rocket className="w-5 h-5 text-primary" />
              <h1 className="font-semibold gradient-text">App Builder</h1>
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setShowLeftPanel(!showLeftPanel)}
            >
              {showLeftPanel ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeft className="w-4 h-4" />
              )}
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            {/* View Toggle */}
            <Tabs value={rightView} onValueChange={(v) => setRightView(v as typeof rightView)}>
              <TabsList className="h-8">
                <TabsTrigger value="preview" className="h-6 px-3 text-xs gap-1">
                  <Eye className="w-3 h-3" />
                  Preview
                </TabsTrigger>
                <TabsTrigger value="code" className="h-6 px-3 text-xs gap-1">
                  <Code className="w-3 h-3" />
                  Code
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Undo/Redo buttons */}
            <div className="flex items-center border-l border-border pl-2 ml-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={handleGoBack}
                    disabled={!canGoBack}
                  >
                    <Undo2 className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Undo ({getShortcutDisplay("Z")})</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={handleGoForward}
                    disabled={!canGoForward}
                  >
                    <Redo2 className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Redo ({getShortcutDisplay("Y")})</p>
                </TooltipContent>
              </Tooltip>
            </div>

            <span className="text-xs text-muted-foreground">
              {Object.keys(files).length} file(s)
            </span>
            
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowRefactoring(true)}
              disabled={Object.keys(files).length === 0}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Refactor
            </Button>

            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowHistory(true)}
              disabled={versions.length === 0}
            >
              <History className="w-4 h-4 mr-2" />
              History
            </Button>

            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowTemplates(true)}
            >
              <LayoutTemplate className="w-4 h-4 mr-2" />
              Templates
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleExport}
              disabled={Object.keys(files).length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearProject}
              disabled={Object.keys(files).length === 0 && messages.length === 0}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Files/Chat */}
          {showLeftPanel && (
            <div className="w-80 border-r border-border flex flex-col bg-card/30 shrink-0">
              <Tabs value={leftPanel} onValueChange={(v) => setLeftPanel(v as typeof leftPanel)} className="shrink-0">
                <TabsList className="w-full h-10 rounded-none border-b border-border bg-transparent">
                  <TabsTrigger value="chat" className="flex-1 gap-1.5 data-[state=active]:bg-muted/50 rounded-none">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Chat
                  </TabsTrigger>
                  <TabsTrigger value="files" className="flex-1 gap-1.5 data-[state=active]:bg-muted/50 rounded-none">
                    <FolderTree className="w-3.5 h-3.5" />
                    Files
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              
              <div className="flex-1 overflow-hidden">
                {leftPanel === "chat" ? (
                  <ChatTimeline
                    messages={messages}
                    isGenerating={isGenerating}
                    onRegenerate={regenerate}
                    onApplyChanges={applyChanges}
                    currentPrompt=""
                  />
                ) : (
                  <FileExplorer
                    files={files}
                    activeFile={activeFile}
                    onFileSelect={setActiveFile}
                  />
                )}
              </div>
              
              {/* Prompt Input at Bottom */}
              <div className="p-3 border-t border-border shrink-0">
                <PromptInput
                  onSubmit={handleGenerate}
                  isLoading={isGenerating}
                  onCancel={cancelGeneration}
                  placeholder="Describe your app..."
                />
              </div>
            </div>
          )}

          {/* Right Panel - Preview or Code */}
          <div className="flex-1 overflow-hidden">
            {rightView === "preview" ? (
              <SandpackPreview
                files={files}
                isLoading={isGenerating}
                onFilesUpdate={applyChanges}
              />
            ) : (
              <MonacoEditor
                files={files}
                activeFile={activeFile}
                onFileChange={updateFile}
              />
            )}
          </div>
        </div>
      </div>

      {/* Template Selector Modal */}
      {showTemplates && (
        <TemplateSelector
          onSelectTemplate={handleTemplateSelect}
          onClose={() => setShowTemplates(false)}
        />
      )}

      {/* Version History Modal */}
      <VersionHistoryPanel
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        versions={versions}
        currentVersionIndex={currentVersionIndex}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        onRestore={handleRestoreVersion}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
      />

      {/* Refactoring Suggestions Modal */}
      <RefactoringSuggestions
        isOpen={showRefactoring}
        onClose={() => setShowRefactoring(false)}
        suggestions={suggestions}
        isAnalyzing={isAnalyzing}
        onApplySuggestion={handleApplySuggestion}
        onAnalyze={() => analyzeCode(files)}
      />
    </DashboardLayout>
  );
};

export default AppBuilder;
