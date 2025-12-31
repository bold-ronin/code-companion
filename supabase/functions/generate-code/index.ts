import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Free models from OpenRouter
const MODELS = {
  "qwen-coder": "qwen/qwen-2.5-coder-32b-instruct:free",
  "deepseek-r1": "deepseek/deepseek-r1:free",
  "gemini-flash": "google/gemini-flash-1.5-exp",
  "llama": "meta-llama/llama-3.3-70b-instruct:free",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, language = "typescript", model = "qwen-coder" } = await req.json();
    
    if (!prompt) {
      return new Response(JSON.stringify({ error: "Prompt is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY");
    if (!OPENROUTER_API_KEY) {
      throw new Error("OPENROUTER_API_KEY is not configured");
    }

    const selectedModel = MODELS[model as keyof typeof MODELS] || MODELS["qwen-coder"];
    console.log(`Using model: ${selectedModel}`);

    const systemPrompt = `You are NovaAI, an expert code generation assistant. You write clean, modern, production-ready code.

Rules:
- Generate ONLY code, no explanations unless asked
- Use best practices and modern patterns
- Include helpful comments in the code
- Default to ${language} unless specified otherwise
- If the request is for a React component, use TypeScript and Tailwind CSS
- Always use functional components and hooks
- Include proper TypeScript types

Respond with just the code wrapped in a single code block.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://novaai.app",
        "X-Title": "NovaAI Code Generator",
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402 || errorText.includes("insufficient credits")) {
        return new Response(JSON.stringify({ error: "Insufficient credits. Make sure to use :free models." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "AI service error", details: errorText }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("generate-code error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
