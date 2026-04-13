/**
 * orchestrator.ts — The core multi-agent orchestration logic.
 *
 * This file contains the logic for decomposing user queries and
 * managing the execution flow across Data, Summarizer, and Formatter agents.
 */

import type { SubtaskRequest, OrchestratorState } from "../types/orchestration";

// Sub-agent wrappers
import { executeDataAgent } from "./agents/data-agent/index";
import { executeSummarizerAgent } from "./agents/summarizer-agent/index";
import { executeFormatterAgent } from "./agents/formatter-agent/index";

/**
 * orchestrateResearch
 *
 * The primary entry point for a research run.
 * Decomposes the query, runs the pipeline, and returns the final state.
 */
export async function orchestrateResearch(userQuery: string): Promise<OrchestratorState> {
  const state: OrchestratorState = {
    userQuery,
    subtasks: [],
    results: [],
  };

  console.log(`[Orchestrator] Starting research for: "${userQuery}"`);

  // Step 1: Data Collection
  const dataTask: SubtaskRequest = {
    agentId: 'data',
    task: `Identify the project/token related to "${userQuery}" and fetch market data from CoinGecko or TVL from DeFiLlama.`,
    inputs: { query: userQuery },
    expectedOutput: "Raw JSON data payload."
  };
  state.subtasks.push(dataTask);

  const dataResult = await executeDataAgent(dataTask);
  state.results.push(dataResult);

  if (!dataResult.success) {
    state.finalReport = `Failed at Data Collection: ${dataResult.error}`;
    return state;
  }

  // Step 2: Summarization & Analysis
  const summarizerTask: SubtaskRequest = {
    agentId: 'summarizer',
    task: `Analyze the provided data and extract key metrics/insights for "${userQuery}".`,
    inputs: { rawData: dataResult.output, userQuery },
    expectedOutput: "Structured JSON analysis."
  };
  state.subtasks.push(summarizerTask);

  const summarizerResult = await executeSummarizerAgent(summarizerTask, {
    userQuery,
    rawData: JSON.parse(dataResult.output)
  });
  state.results.push(summarizerResult);

  if (!summarizerResult.success) {
    state.finalReport = `Failed at Summarization: ${summarizerResult.error}`;
    return state;
  }

  // Step 3: Formatting
  const formatterTask: SubtaskRequest = {
    agentId: 'formatter',
    task: `Generate a final Markdown research report for "${userQuery}" using the provided analysis.`,
    inputs: { analysis: summarizerResult.output },
    expectedOutput: "A complete professional Markdown report."
  };
  state.subtasks.push(formatterTask);

  console.log(`[Orchestrator] Dispatching Formatter task...`);
  const formatterResult = await executeFormatterAgent(formatterTask, summarizerResult.output);
  state.results.push(formatterResult);

  if (!formatterResult.success) {
    state.finalReport = `Failed at Formatting: ${formatterResult.error}`;
    return state;
  }

  state.finalReport = formatterResult.output;
  console.log(`[Orchestrator] Research complete.`);

  return state;
}
