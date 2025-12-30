import { Helmet } from "react-helmet";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { PromptInput } from "@/components/editor/PromptInput";
import { CodeOutput } from "@/components/editor/CodeOutput";
import { useCodeGeneration } from "@/hooks/useCodeGeneration";

const Editor = () => {
  const { isLoading, generatedCode, generateCode, cancelGeneration, clearCode } = useCodeGeneration();

  return (
    <>
      <Helmet>
        <title>NovaAI Code Editor - Generate Code with AI</title>
        <meta name="description" content="Generate production-ready code instantly with NovaAI. Describe what you need and let AI write the code for you." />
      </Helmet>

      <div className="h-screen flex flex-col bg-background">
        <EditorHeader />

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
              {/* Chat history could go here in the future */}
            </div>

            <div className="p-4 border-t border-border">
              <PromptInput
                onSubmit={generateCode}
                isLoading={isLoading}
                onCancel={cancelGeneration}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Editor;
