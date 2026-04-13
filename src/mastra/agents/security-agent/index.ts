import { Agent } from "@mastra/core/agent";
import { securityAgentCharacter } from "./character";
import { dataAgentTools } from "../data-agent/tools";

export const securityAgent = new Agent({
  name: "SecuritySentinel",
  id: "SecuritySentinel",
  instructions: securityAgentCharacter.systemPrompt,
  model: {} as any,
  tools: {
    fetchSecurityAudit: dataAgentTools.fetchSecurityAudit,
    fetchWhaleTelemetry: dataAgentTools.fetchWhaleTelemetry,
  },
});
