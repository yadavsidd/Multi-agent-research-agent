/**
 * orchestration.ts
 * Shared TypeScript types for the multi-agent orchestration system.
 */

export interface SubtaskRequest {
  agentId: 'data' | 'summarizer' | 'formatter';
  task: string;          // natural language instruction
  inputs: Record<string, any>; // key-value data the agent needs
  expectedOutput: string; // description of what to return
}

export interface SubtaskResult {
  agentId: string;
  success: boolean;
  output: string;
  error?: string;
}

export interface OrchestratorState {
  userQuery: string;
  subtasks: SubtaskRequest[];
  results: SubtaskResult[];
  finalReport?: string;
}
