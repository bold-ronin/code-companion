import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DEFAULT_MODEL = "google/gemini-2.5-flash";

function safeJsonParse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function normalizeModel(model: unknown): string {
  if (typeof model !== "string") return DEFAULT_MODEL;

  const trimmed = model.trim();
  if (!trimmed) return DEFAULT_MODEL;

  // Only allow models that the Lovable AI gateway supports.
  const allowed = new Set<string>([
    "google/gemini-2.5-pro",
    "google/gemini-3-pro-preview",
    "google/gemini-2.5-flash",
    "google/gemini-2.5-flash-lite",
    "openai/gpt-5",
    "openai/gpt-5-mini",
    "openai/gpt-5-nano",
  ]);

  if (allowed.has(trimmed)) return trimmed;

  // Backwards compatibility: earlier versions passed OpenRouter model families like "qwen-coder".
  // Those aren't valid for the gateway, so we fall back to our default.
  return DEFAULT_MODEL;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, language = "typescript", model } = await req.json();

    if (!prompt) {
      return new Response(JSON.stringify({ error: "Prompt is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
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

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: normalizeModel(model),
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

    const errorText = await response.text();
    console.error("AI gateway error:", response.status, errorText);

    if (response.status === 429) {
      return new Response(JSON.stringify({
        error: "Rate limit exceeded. Please try again in a bit.",
        details: errorText,
      }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (response.status === 402) {
      return new Response(JSON.stringify({
        error: "AI usage credits are exhausted. Please add credits and try again.",
        details: errorText,
      }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = safeJsonParse(errorText);
    const msg = parsed?.error?.message || parsed?.message || "AI service error";

    return new Response(JSON.stringify({ error: msg, details: errorText }), {
      status: 500,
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

