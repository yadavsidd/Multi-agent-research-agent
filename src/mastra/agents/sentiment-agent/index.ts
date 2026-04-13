/**
 * index.ts — Sentiment Agent entry point.
 */

import { Agent } from "@mastra/core/agent";
import { sentimentAgentCharacter } from "./character";
import { sentimentAgentTools } from "./tools";

export const sentimentAgent = new Agent({
  name: "SentimentAgent",
  id: "SentimentAgent",
  instructions: sentimentAgentCharacter.systemPrompt,
  model: {} as any, // Injected at runtime
  tools: {
    searchX: sentimentAgentTools.searchX,
    searchDiscord: sentimentAgentTools.searchDiscord,
  },
});
