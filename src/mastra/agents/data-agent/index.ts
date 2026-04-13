/**
 * index.ts — Data Agent entry point.
 *
 * Assembles the DataAgent by combining its character definition and tools,
 * then wires them into a Mastra Agent instance.
 *
 * Exported:
 *  - dataAgent        : the Mastra Agent instance
 *  - executeDataAgent : convenience wrapper for the Manager Agent
 */

import { Agent } from "@mastra/core/agent";
import { createOllama } from "ollama-ai-provider";
import { dataAgentCharacter } from "./character";
import { dataAgentTools } from "./tools";
import type { SubtaskRequest, SubtaskResult } from "../../../types/orchestration";

// LLM will be injected from main index.ts


// ─────────────────────────────────────────────────────────────────
// Agent instantiation
// ─────────────────────────────────────────────────────────────────

export const dataAgent = new Agent({
  name: "DataAgent",
  id: "DataAgent",
  instructions: dataAgentCharacter.systemPrompt,
  model: {} as any,
  tools: {
    fetchCoinGecko: dataAgentTools.fetchCoinGecko,
    fetchDeFiLlama: dataAgentTools.fetchDeFiLlama,
    fetchChainTVL: dataAgentTools.fetchChainTVL,
    searchTokenId: dataAgentTools.searchTokenId,
  },
});

// ─────────────────────────────────────────────────────────────────
// executeDataAgent
//
// Convenience wrapper used by the Manager Agent when dispatching a
// SubtaskRequest to the Data Agent. Tracks timing and status so
// the result conforms to the SubtaskResult contract.
// ─────────────────────────────────────────────────────────────────

export async function executeDataAgent(
  subtask: SubtaskRequest
): Promise<SubtaskResult> {
  const startMs = Date.now();

  try {
    // Priority 1: Use explicit inputs.query if available
    // Priority 2: Fall back to parsing the task description (last word)
    const topic = (subtask.inputs?.query || subtask.task.split(" ").pop() || "solana")
      .toLowerCase()
      .replace(/[?!.,"']/g, "")
      .trim();
    
    // Fetch from all three sources in parallel for maximum data coverage
    const [geckoResult, llamaProtocolResult, llamaChainResult] = await Promise.allSettled([
      (dataAgentTools as any).fetchCoinGecko.execute({ tokenId: topic }, {} as any),
      (dataAgentTools as any).fetchDeFiLlama.execute({ protocol: topic }, {} as any),
      (dataAgentTools as any).fetchChainTVL.execute({ chain: topic }, {} as any)
    ]);

    const combinedResult: any = {
      topic,
      sources: []
    };

    if (geckoResult.status === "fulfilled" && !("error" in geckoResult.value)) {
      combinedResult.sources.push({ name: "CoinGecko", data: geckoResult.value });
    }
    if (llamaProtocolResult.status === "fulfilled" && !("error" in llamaProtocolResult.value)) {
      combinedResult.sources.push({ name: "DeFiLlamaProtocol", data: llamaProtocolResult.value });
    }
    if (llamaChainResult.status === "fulfilled" && !("error" in llamaChainResult.value)) {
      combinedResult.sources.push({ name: "DeFiLlamaChain", data: llamaChainResult.value });
    }

    return {
      agentId: "data",
      success: combinedResult.sources.length > 0,
      output: JSON.stringify(combinedResult),
      error: combinedResult.sources.length === 0 
        ? `All data sources failed. Topic: ${topic}. Gecko: ${JSON.stringify(geckoResult || {})}. LlamaP: ${JSON.stringify(llamaProtocolResult || {})}. LlamaC: ${JSON.stringify(llamaChainResult || {})}` 
        : undefined
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);

    return {
      agentId: "data",
      success: false,
      output: "",
      error: message,
    };
  }
}
