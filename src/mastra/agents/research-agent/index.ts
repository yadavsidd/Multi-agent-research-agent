import { Agent } from "@mastra/core/agent";
import { researchAgentCharacter } from "./character";

export const researchAgent = new Agent({
  name: "ResearchAgent",
  id: "ResearchAgent",
  instructions: researchAgentCharacter.systemPrompt,
  model: {} as any,
});
