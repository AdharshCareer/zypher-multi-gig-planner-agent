// Multi-Gig Planner Agent – Zypher Technical Assessment
// Author: Adharsh Katraj

import "jsr:@std/dotenv/load";

import {
  createZypherContext,
  AnthropicModelProvider,
  ZypherAgent,
  runAgentInTerminal,
} from "@corespeed/zypher";

import { eachValueFrom } from "npm:rxjs-for-await";

// Helper: enforce required ENV variables
function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) {
    throw new Error(`Missing required env: ${name}`);
  }
  return value;
}

// 1. Initialize Zypher context and model provider
const context = await createZypherContext(Deno.cwd());
const provider = new AnthropicModelProvider({
  apiKey: requireEnv("ANTHROPIC_API_KEY"),
});

// 2. Create agent
const agent = new ZypherAgent(context, provider);

// 3. Optional: interactive CLI mode
// Usage: deno task cli
if (Deno.args[0] === "cli") {
  console.log("Interactive Mode: Multi-Gig Planner Agent");
  console.log("Example question:");
  console.log(
    '  "Create a weekly plan combining DoorDash, UberEats and Instacart for a driver in Dallas."',
  );
  await runAgentInTerminal(agent, "claude-sonnet-4-20250514");
  Deno.exit(0);
}

// 4. Default one-shot mode (demo)
// Usage:
//   deno task demo
//   or:
//   deno run -A main.ts "Your custom question"
const userQuery =
  Deno.args.length > 0
    ? Deno.args.join(" ")
    : `I live in (City) and drive a (Car Model).
Compare DoorDash, UberEats, Instacart, Roadie, and Shipt.
Create the most profitable weekly gig schedule for me.`;

// 5. Structured task prompt
const taskPrompt = `
You are "Multi-Gig Planner", an AI gig optimization agent.

User question:
"${userQuery}"

Your responsibilities:
1. Understand the user's location, vehicle, and time availability.
2. Compare several gig apps (DoorDash, UberEats, Instacart, Shipt, Roadie, etc.)
   in terms of typical earnings, flexibility, pros/cons.
3. Propose a weekly schedule (day by day) that balances income and fatigue.

Output format (very important):
- Use **Markdown tables** wherever it makes sense.
- First, briefly summarize the situation in 2–4 sentences.
- Then include a table called **"Platform comparison"** with columns:

  | Platform | Est. Hourly Rate (USD) | Best Hours | Best Days | Pros | Cons | Vehicle Fit |

- Then include a table called **"Recommended weekly schedule"** with columns:

  | Day | Primary App | Secondary App | Total Hours | Est. Daily Earnings (USD) | Notes |

- After the tables, add a short bullet list with 3–5 key recommendations.

Rules:
- Keep text concise and focused on someone actually driving and working gigs.
- If you do not have exact numbers, give reasonable ranges and say they are estimates.
- Always produce valid Markdown so that tables render correctly.
`;

// 6. Run task and stream events
console.log("Running Multi-Gig Planner Agent...");
console.log("Query:", userQuery);
console.log("\nStreaming events:\n");

const event$ = agent.runTask(taskPrompt, "claude-sonnet-4-20250514");

for await (const e of eachValueFrom(event$)) {
  console.log(e);
}

console.log("\nDone.");