import { useState } from "react";
import { Helmet } from "react-helmet";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { SandpackPreview } from "@/components/editor/SandpackPreview";
import { ChatTimeline } from "@/components/editor/ChatTimeline";
import { FileExplorer } from "@/components/editor/FileExplorer";
import { PromptInput } from "@/components/editor/PromptInput";
import { useAppBuilder } from "@/hooks/useAppBuilder";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FolderTree, 
  MessageSquare, 
  Rocket,
  Trash2,
  PanelLeftClose,
  PanelLeft
} from "lucide-react";
import { cn } from "@/lib/utils";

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
    clearProject,
  } = useAppBuilder();

  const [leftPanel, setLeftPanel] = useState<"files" | "chat">("chat");
  const [showLeftPanel, setShowLeftPanel] = useState(true);

  const handleGenerate = (prompt: string) => {
    generateApp(prompt);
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
            <span className="text-xs text-muted-foreground">
              {Object.keys(files).length} file(s)
            </span>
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

          {/* Preview Panel */}
          <div className="flex-1 overflow-hidden">
            <SandpackPreview
              files={files}
              isLoading={isGenerating}
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AppBuilder;
