// Simple HTTP server to expose the Multi-Gig Planner Agent over HTTP

import "jsr:@std/dotenv/load";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

import {
  createZypherContext,
  AnthropicModelProvider,
  ZypherAgent,
} from "@corespeed/zypher";

import { eachValueFrom } from "npm:rxjs-for-await";

function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) {
    throw new Error(`Missing required env: ${name}`);
  }
  return value;
}

// Initialize Zypher agent (similar to main.ts)
const context = await createZypherContext(Deno.cwd());
const provider = new AnthropicModelProvider({
  apiKey: requireEnv("ANTHROPIC_API_KEY"),
});
const agent = new ZypherAgent(context, provider);

console.log("Starting HTTP server on http://localhost:8000");

await serve(async (req) => {
  const url = new URL(req.url);

  // Serve the static HTML
  if (req.method === "GET" && url.pathname === "/") {
    const html = await Deno.readTextFile("public/index.html");
    return new Response(html, {
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }

  // Simple health check
  if (req.method === "GET" && url.pathname === "/health") {
    return new Response("ok", { status: 200 });
  }

  // Chat endpoint
  if (req.method === "POST" && url.pathname === "/chat") {
    try {
      const body = await req.json();
      const message = (body?.message ?? "").toString().trim();

      if (!message) {
        return new Response(
          JSON.stringify({ error: "message is required" }),
          {
            status: 400,
            headers: { "content-type": "application/json" },
          },
        );
      }

      const taskPrompt = `
You are "Multi-Gig Planner", an AI gig optimization agent.

User question:
"${message}"

Your responsibilities:
1. Understand the user's location, vehicle, and time availability if provided.
2. Compare relevant gig apps (DoorDash, UberEats, Instacart, Shipt, Roadie, etc.).
3. Propose a weekly schedule (day by day) that balances income and fatigue.

Output format (very important):
- Use **Markdown tables** whenever possible.
- Start with a short 2–4 sentence summary in plain text.
- Then add a table named **"Platform comparison"** with columns:

  | Platform | Est. Hourly Rate (USD) | Best Hours | Best Days | Pros | Cons | Vehicle Fit |

- Then add a table named **"Recommended weekly schedule"** with columns:

  | Day | Primary App | Secondary App | Total Hours | Est. Daily Earnings (USD) | Notes |

- If the user’s question is not about multiple platforms or a weekly schedule,
  still use tables where it makes sense (for example, pros/cons table, day-by-day plan table).

Rules:
- Always return valid Markdown so that tables render correctly.
- Keep the answer practical, specific, and useful for a real gig worker.
`;

      const event$ = agent.runTask(taskPrompt, "claude-sonnet-4-20250514");

      let finalText = "";

      for await (const e of eachValueFrom(event$)) {
        // We don't know the exact event shape; we just collect textual parts.
        if (typeof e === "string") {
          finalText += e;
        } else if (e && typeof e === "object") {
          // Very naive extraction of any "text"-like fields
          const possible = (e as any).text ??
            (e as any).delta?.text ??
            (e as any).content ??
            "";
          if (typeof possible === "string") {
            finalText += possible;
          }
        }
      }

      if (!finalText.trim()) {
        finalText =
          "The agent completed without producing a text reply. Please try again with a different question.";
      }

      return new Response(JSON.stringify({ reply: finalText }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    } catch (err) {
      console.error("Error in /chat:", err);
      return new Response(
        JSON.stringify({ error: "Internal server error" }),
        {
          status: 500,
          headers: { "content-type": "application/json" },
        },
      );
    }
  }

  return new Response("Not found", { status: 404 });
}, { addr: ":8000" });