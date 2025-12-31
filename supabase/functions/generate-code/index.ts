import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// OpenRouter: models can temporarily have "no endpoints". We keep small fallback chains
// so code generation keeps working even when a preferred free model is unavailable.
const MODEL_CANDIDATES: Record<string, string[]> = {
  // Best effort: strong coding models first
  "qwen-coder": [
    "qwen/qwen-2.5-coder-32b-instruct:free",
    "qwen/qwen-2.5-coder-72b-instruct:free",
    // Some setups reference this as the stable free Qwen coder alias
    "qwen/qwen3-coder:free",
    // Fallbacks that are commonly available on free tier
    "deepseek/deepseek-r1-0528:free",
    "meta-llama/llama-3.2-3b-instruct:free",
    "mistralai/mistral-7b-instruct:free",
  ],

  // Reasoning / debugging
  "deepseek-r1": [
    "deepseek/deepseek-r1-0528:free",
    "deepseek/deepseek-r1:free",
    "meta-llama/llama-3.2-3b-instruct:free",
  ],

  // Large context (best-effort, may not always have free endpoints)
  "gemini-flash": [
    "google/gemini-flash-1.5:free",
    "google/gemini-flash-1.5",
    "meta-llama/llama-3.2-3b-instruct:free",
  ],

  // Tool-use/general
  "llama": [
    "meta-llama/llama-3.3-70b-instruct:free",
    "meta-llama/llama-3.2-3b-instruct:free",
    "mistralai/mistral-7b-instruct:free",
  ],
};

function safeJsonParse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function isNoEndpoints404(status: number, bodyText: string) {
  if (status !== 404) return false;
  return bodyText.includes("No endpoints found") || bodyText.includes("No endpoints");
}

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

    const candidates =
      typeof model === "string" && model.includes("/")
        ? [model]
        : MODEL_CANDIDATES[model] ?? MODEL_CANDIDATES["qwen-coder"];

    let lastStatus = 500;
    let lastErrorText = "";

    for (let i = 0; i < candidates.length; i++) {
      const selectedModel = candidates[i];
      console.log(`Using model (attempt ${i + 1}/${candidates.length}): ${selectedModel}`);

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          // Optional OpenRouter attribution headers
          "HTTP-Referer": "https://lovable.dev",
          "X-Title": "Lovable App",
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

      if (response.ok) {
        return new Response(response.body, {
          headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
        });
      }

      lastStatus = response.status;
      lastErrorText = await response.text();
      console.error("OpenRouter error:", response.status, lastErrorText);

      // If the model exists but has no active endpoints, try the next fallback.
      if (isNoEndpoints404(response.status, lastErrorText) && i < candidates.length - 1) {
        continue;
      }

      // Hard errors we should return immediately.
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (response.status === 402 || lastErrorText.toLowerCase().includes("insufficient credits")) {
        return new Response(
          JSON.stringify({
            error: "Insufficient credits on OpenRouter (or free tier unavailable).",
            details: lastErrorText,
          }),
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }

      // Otherwise, bubble up a useful error message.
      const parsed = safeJsonParse(lastErrorText);
      const msg = parsed?.error?.message || "AI service error";

      // If we're here due to "no endpoints" and we've exhausted fallbacks, return a clearer status.
      if (isNoEndpoints404(response.status, lastErrorText) && i === candidates.length - 1) {
        return new Response(
          JSON.stringify({
            error: "All selected free models are temporarily unavailable on OpenRouter (no endpoints).",
            details: lastErrorText,
          }),
          {
            status: 503,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }

      return new Response(JSON.stringify({ error: msg, details: lastErrorText }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Should never reach here.
    return new Response(JSON.stringify({ error: "AI service error", details: lastErrorText }), {
      status: lastStatus || 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("generate-code error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
