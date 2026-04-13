import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { dataAgent } from '../data-agent';
import { summarizerAgent } from '../summarizer-agent';
import { researchAgent } from '../research-agent';
import { riskAnalyst } from '../risk-analyst';
import { formatterAgent, executeFormatterAgent } from '../formatter-agent';

export const delegateToAgentsTool = createTool({
  id: 'delegateToAgents',
  description: 'Orchestrates the specialized agents to research, analyze, and format a project report.',
  inputSchema: z.object({
    projectName: z.string().describe('The name of the project or token to research'),
  }),
  execute: async (input) => {
    const rawProjectName = (input as { projectName: string }).projectName;
    
    // Clean project name: "Solana ($SOL)" -> "Solana"
    const projectName = rawProjectName
      .replace(/\([^)]+\)/g, '')
      .replace(/[\$]/g, '')
      .trim()
      .toLowerCase(); // Ensure lowercase for API consistency

    console.log(`[Orion] Cleaned project name for mission: "${projectName}"`);

    // 1. Data Agent: Fetch raw telemetry
    console.log(`[Orion] Phase 1: Data Agent scanning ${projectName}...`);
    const dataResponse = await dataAgent.generate(`Fetch market cap, price, and volume for ${projectName}`);

    // 2. Research Agent: Deep dive fundamentals
    console.log(`[Orion] Phase 2: Research Agent auditing tech...`);
    const researchResponse = await researchAgent.generate(`Deep dive into tech and tokenomics of ${projectName}`);

    // 3. Summarizer Agent: Synthesize telemetry + research
    console.log(`[Orion] Phase 3: Summarizer Agent synthesizing intelligence...`);
    const summaryResponse = await summarizerAgent.generate(`
      Context: ${projectName}
      Raw Data: ${dataResponse.text}
      Deep Research: ${researchResponse.text}
    `);

    // 4. Risk Analyst: Audit for red flags
    console.log(`[Orion] Phase 4: Risk Analyst scanning for security signals...`);
    const riskResponse = await riskAnalyst.generate(`Identify red flags and risk score for ${projectName} based on these insights: ${summaryResponse.text}`);

    // 5. Formatter Agent: Build the final transmission
    console.log(`[Orion] Phase 5: Formatter Agent transmitting brief...`);
    const combinedData = {
      summary: summaryResponse.text,
      research: researchResponse.text,
      risks: riskResponse.text,
    };

    const formatterResponse = await executeFormatterAgent(
      { task: `Generate a final Markdown research report for ${projectName}` } as any,
      combinedData
    );

    return formatterResponse.output;
  },
});
