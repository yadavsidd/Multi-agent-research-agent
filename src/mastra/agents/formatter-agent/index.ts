/**
 * index.ts — Formatter Agent initialization.
 */

import { Agent } from "@mastra/core/agent";
import { formatterInstructions } from "./character";
import { formatterAgentTools } from "./tools";
import type { SubtaskRequest, SubtaskResult } from "../../../types/orchestration";

export const formatterAgent = new Agent({
  name: "FormatterAgent",
  id: "FormatterAgent",
  instructions: formatterInstructions,
  model: {} as any, 
  tools: formatterAgentTools,
});

export async function executeFormatterAgent(
  subtask: SubtaskRequest,
  inputData: any
): Promise<SubtaskResult> {
  const startMs = Date.now();

  try {
    const { summary, research, risks } = inputData;
    // Helper to extract JSON from markdown fences and parse it
    const safeParse = (input: any, fallback: any) => {
      if (!input || typeof input !== "string") return fallback;
      try {
        const cleanJson = input.replace(/```json|```/g, "").trim();
        return JSON.parse(cleanJson);
      } catch (e) {
        console.warn(`[Formatter] Failed to parse agent output: ${input.substring(0, 100)}...`);
        return fallback;
      }
    };

    const summaryObj = safeParse(summary, { keyMetrics: [], insights: [] });
    const researchObj = safeParse(research, { techInnovation: "Analysis pending.", marketPosition: "Scan in progress." });
    const riskObj = safeParse(risks, { redFlags: ["Risk scan inconclusive"], riskLevel: "MEDIUM", riskScore: 5, securityAudit: "N/A" });

    const tool = formatterAgentTools.buildReport;
    const projectName = subtask.task.replace("Generate a final Markdown research report for ", "").replace(/"/g, "") || "the project";
    
    // Formatting logic
    const metrics = summaryObj.keyMetrics || [];
    const formattedMetrics = `| Metric | Value | Significance |\n| :--- | :--- | :--- |\n` + 
      metrics.map((m: any) => `| ${m.label} | ${m.value} | ${m.significance || 'N/A'} |`).join('\n');

    const formattedInsights = (summaryObj.insights || []).map((i: string) => `- ${i}`).join("\n");
    
    const researchSection = `### Technical Innovation\n${researchObj.techInnovation}\n\n### Market Position\n${researchObj.marketPosition}`;

    const formattedRisks = (riskObj.redFlags || []).map((r: string) => `- [${riskObj.riskLevel}] ${r}`).join("\n");
    const riskSummary = `**Risk Score: ${riskObj.riskScore}/10**\n\n**Security Notes:** ${riskObj.securityAudit}`;

    const result = await (tool as any).execute({
      projectName,
      marketData: formattedMetrics,
      keyInsights: `${formattedInsights}\n\n${researchSection}`,
      redFlags: `${formattedRisks}\n\n${riskSummary}`,
    }, {} as any);

    return {
      agentId: "formatter",
      success: true,
      output: result.report,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      agentId: "formatter",
      success: false,
      output: `Error formatting report: ${message}`,
      error: message,
    };
  }
}
