/**
 * index.ts — Summarizer Agent entry point.
 *
 * Assembles the SummarizerAgent from its character definition and tools,
 * then exposes `executeSummarizerAgent` for use by the Manager Agent.
 *
 * The agent workflow:
 *   1. extractKeyMetrics tool pre-processes the raw data payload
 *   2. assessDataQuality tool evaluates data completeness
 *   3. LLM generates a structured JSON analysis using both tool outputs
 *      + the original user query as context
 */

import { Agent } from "@mastra/core/agent";
import { createOllama } from "ollama-ai-provider";
import { summarizerAgentCharacter } from "./character";
import { summarizerAgentTools } from "./tools";
import type { SubtaskRequest, SubtaskResult } from "../../../types/orchestration";

// LLM will be injected from main index.ts


// ─────────────────────────────────────────────────────────────────
// Agent instantiation
// ─────────────────────────────────────────────────────────────────

export const summarizerAgent = new Agent({
  name: summarizerAgentCharacter.name,
  id: summarizerAgentCharacter.name,
  instructions: summarizerAgentCharacter.systemPrompt,
  model: {} as any, // Injected from index.ts
  tools: summarizerAgentTools,
});

// ─────────────────────────────────────────────────────────────────
// SummarizerInput
//
// The Manager Agent passes both the original user query and the
// raw data from the Data Agent when invoking the Summarizer.
// ─────────────────────────────────────────────────────────────────

export interface SummarizerInput {
  userQuery: string;
  rawData: Record<string, unknown>;
}

// ─────────────────────────────────────────────────────────────────
// executeSummarizerAgent
//
// Builds a rich prompt that injects both the user query and the
// raw data, then calls the agent. The agent is expected to call
// extractKeyMetrics + assessDataQuality internally before responding.
// ─────────────────────────────────────────────────────────────────

export async function executeSummarizerAgent(
  subtask: SubtaskRequest,
  input: SummarizerInput
): Promise<SubtaskResult> {
  const startMs = Date.now();

  try {
    // 1. Programmatically call ALL summarizer helper tools for maximum reliability
    const [metricsResult, qualityResult] = await Promise.all([
      (summarizerAgentTools as any).extractKeyMetrics.execute({ 
        rawData: input.rawData 
      }, {} as any),
      (summarizerAgentTools as any).assessDataQuality.execute({ 
        rawData: input.rawData 
      }, {} as any),
    ]);
    // 2. Build a single-turn prompt with tool results already included
    const prompt = `## User Query
${input.userQuery}

## Verified Metrics
${JSON.stringify(metricsResult, null, 2)}

## Data Quality
${JSON.stringify(qualityResult, null, 2)}

## Goal
Synthesize the above metrics and quality checks into a final JSON analysis object.
CRITICAL: Base your analysis ONLY on the "Verified Metrics" provided. 
If Verified Metrics is empty or contains errors, DO NOT invent market data. 
In such cases, set dataQuality to "insufficient" and report the data collection failure in the insights.

Return ONLY the JSON analysis object as specified in the system prompt.
Do not include any other text.
`;

    const response = await summarizerAgent.generate(prompt, { maxSteps: 1 });

    const raw = response.text?.trim() || "{}";

    // Parse the expected JSON analysis object
    let parsed: unknown;
    try {
      // 1. Try stripping markdown fences first
      const cleaned = raw
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch {
      // 2. Fallback: Use regex to extract the first { ... } block
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch {
          parsed = { rawAnalysis: raw, parseError: "LLM returned invalid JSON structure" };
        }
      } else {
        parsed = { rawAnalysis: raw, parseError: "LLM returned non-JSON output" };
      }
    }

    return {
      agentId: "summarizer",
      success: true,
      output: JSON.stringify(parsed),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);

    return {
      agentId: "summarizer",
      success: false,
      output: "",
      error: message,
    };
  }
}

// ─────────────────────────────────────────────────────────────────
// buildSummarizerPrompt (internal)
//
// Packages the user query + raw data into a clear, structured
// prompt. Inline instructions reinforce the system prompt rules
// without repeating them verbatim.
// ─────────────────────────────────────────────────────────────────

function buildSummarizerPrompt(
  userQuery: string,
  rawData: Record<string, unknown>
): string {
  const dataStr = JSON.stringify(rawData, null, 2);

  return `## User Query
${userQuery}

## Raw Data from Data Agent
\`\`\`json
${dataStr}
\`\`\`

## Instructions
1. Call the \`extractKeyMetrics\` tool with the raw data above to get normalized metrics.
2. Call the \`assessDataQuality\` tool with the raw data to evaluate completeness.
3. Using the tool outputs AND the user query for context, produce your analysis.
4. Return ONLY the JSON analysis object as specified in your system prompt.
   Do NOT include any markdown, prose, or explanation.`;
}
