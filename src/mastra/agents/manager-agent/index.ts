// index.ts
import { Agent } from '@mastra/core/agent';
import { managerAgentCharacter } from './character';
import { delegateToAgentsTool } from './tools';

export const managerAgent = new Agent({
  name: managerAgentCharacter.name,
  id: managerAgentCharacter.name,
  instructions: managerAgentCharacter.systemPrompt,
  model: {} as any, // Injected from main index.ts
  tools: { delegateToAgents: delegateToAgentsTool },
});
