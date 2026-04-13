/**
 * src/mastra/index.ts — Mastra entry point.
 *
 * The `mastra dev` CLI looks for this exact file.
 */

import { Mastra } from "@mastra/core";
import { createOpenAI } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";

// ── OpenAI-compatible provider (Ollama / Nosana uses this) ─────
const provider = createOpenAI({
  baseURL: process.env.OLLAMA_API_URL ?? "http://localhost:11434/v1",
  apiKey: "nosana", 
});

// ── Import the specialized workflow agents ─────────────────────────
import { dataAgent } from "./agents/data-agent/index";
import { summarizerAgent } from "./agents/summarizer-agent/index";
import { researchAgent } from "./agents/research-agent/index";
import { riskAnalyst } from "./agents/risk-analyst/index";
import { formatterAgent } from "./agents/formatter-agent/index";
import { managerAgent } from "./agents/manager-agent/index";
import { securityAgent } from "./agents/security-agent/index";
import { sentimentAgent } from "./agents/sentiment-agent/index";

const modelDefault = provider("qwen3:8b");

// ── Inject specialized models ───────────────────────────────────
dataAgent.model = modelDefault;
summarizerAgent.model = modelDefault;
researchAgent.model = modelDefault; // New
riskAnalyst.model = modelDefault;    // New
securityAgent.model = modelDefault;  // New
sentimentAgent.model = modelDefault;  // New
formatterAgent.model = modelDefault;
managerAgent.model = modelDefault;

// ── Mastra instance ───────────────────────────────────────────────
export { dataAgent, summarizerAgent, researchAgent, riskAnalyst, securityAgent, sentimentAgent, formatterAgent, managerAgent };

export const mastra = new Mastra({
  agents: {
    managerAgent,
    dataAgent,
    summarizerAgent,
    researchAgent,
    riskAnalyst,
    securityAgent,
    sentimentAgent,
    formatterAgent,
  },
});
