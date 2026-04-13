import { Agent } from "@mastra/core/agent";
import { riskAnalystCharacter } from "./character";

export const riskAnalyst = new Agent({
  name: "RiskAnalyst",
  id: "RiskAnalyst",
  instructions: riskAnalystCharacter.systemPrompt,
  model: {} as any,
});
