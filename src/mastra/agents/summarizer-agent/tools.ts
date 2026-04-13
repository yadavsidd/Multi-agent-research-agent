/**
 * tools.ts — Summarizer Agent tool definitions.
 *
 * The Summarizer Agent is primarily LLM-driven, but it uses two helper
 * tools to pre-process raw data before LLM analysis:
 *
 *   - extractKeyMetrics  : Pulls the most relevant numeric metrics from
 *                          a CoinGecko or DeFiLlama payload, normalising
 *                          them into a flat key-value list for the LLM.
 *
 *   - assessDataQuality  : Validates whether the received data payload
 *                          is complete, partial, or insufficient, so the
 *                          LLM can calibrate its confidence accordingly.
 */

import { createTool } from "@mastra/core/tools";
import { z } from "zod";

// ─────────────────────────────────────────────────────────────────
// Shared types
// ─────────────────────────────────────────────────────────────────

const MetricSchema = z.object({
  label: z.string(),
  value: z.string(),
  significance: z.enum(["high", "medium", "low"]),
});

export type Metric = z.infer<typeof MetricSchema>;

// ─────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────

function formatNumber(n: number | null | undefined, isCurrency: boolean = true): string {
  if (n == null || isNaN(n)) return "N/A";
  const prefix = isCurrency ? "$" : "";
  if (Math.abs(n) >= 1_000_000_000) return `${prefix}${(n / 1_000_000_000).toLocaleString(undefined, { maximumFractionDigits: 2 })}B`;
  if (Math.abs(n) >= 1_000_000) return `${prefix}${(n / 1_000_000).toLocaleString(undefined, { maximumFractionDigits: 2 })}M`;
  return `${prefix}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`;
}

function formatPercent(n: number | null | undefined): string {
  if (n == null || isNaN(n)) return "N/A";
  const sign = n >= 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
}

function isErrorPayload(data: unknown): boolean {
  return (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof (data as Record<string, unknown>).error === "string"
  );
}

// ─────────────────────────────────────────────────────────────────
// Tool: extractKeyMetrics
// ─────────────────────────────────────────────────────────────────

export const extractKeyMetricsTool = createTool({
  id: "extractKeyMetrics",
  description:
    "Extracts and normalizes the most important numeric metrics from a raw " +
    "CoinGecko or DeFiLlama API payload into a human-readable list. " +
    "Pass the raw data object returned by the Data Agent.",
  inputSchema: z.object({
    rawData: z
      .record(z.string(), z.any())
      .describe("The raw JSON payload from the Data Agent (CoinGecko or DeFiLlama format)."),
    currency: z
      .string()
      .default("usd")
      .describe("Fiat currency used for price display (default: usd)."),
  }),
  outputSchema: z.any(),

  execute: async (input) => {
    const { rawData, currency = "usd" } = input as { rawData: Record<string, any>; currency?: string };
    const cur = currency.toLowerCase();
    
    // Support both single-source and multi-source (combinedResult) payloads
    const sourceList = Array.isArray(rawData.sources) 
      ? rawData.sources 
      : [{ name: "Direct", data: rawData }];

    let allMetrics: Metric[] = [];
    let subjectName = "unknown";
    let identifiedSources: string[] = [];

    for (const src of sourceList) {
      const data = src.data;
      if (!data || isErrorPayload(data)) continue;

      // Detect CoinGecko payload
      if ("market_data" in data && typeof data.market_data === "object") {
        const md = data.market_data as Record<string, unknown>;
        identifiedSources.push("CoinGecko");
        subjectName = String(data.name || data.id || subjectName);

        const price = (md.current_price as Record<string, number> | undefined)?.[cur] ?? null;
        const cap = (md.market_cap as Record<string, number> | undefined)?.[cur] ?? null;
        const vol = (md.total_volume as Record<string, number> | undefined)?.[cur] ?? null;
        const change24h = (md.price_change_percentage_24h as number | null) ?? null;
        const change7d = (md.price_change_percentage_7d as number | null) ?? null;
        const ath = (md.ath as Record<string, number> | undefined)?.[cur] ?? null;

        if (price) allMetrics.push({ label: "Price", value: formatNumber(price), significance: "high" });
        if (cap) allMetrics.push({ label: "Market Cap", value: formatNumber(cap), significance: "high" });
        if (vol) allMetrics.push({ label: "24h Volume", value: formatNumber(vol), significance: "medium" });
        if (change24h != null) allMetrics.push({ label: "24h Change", value: formatPercent(change24h), significance: "high" });
        if (change7d != null) allMetrics.push({ label: "7d Change", value: formatPercent(change7d), significance: "medium" });
        if (ath) allMetrics.push({ label: "All-Time High", value: formatNumber(ath), significance: "low" });
      }

      // Detect DeFiLlama payload
      if (("tvl" in data) && (Array.isArray(data.chains) || typeof data.tvl === "number")) {
        identifiedSources.push("DeFiLlama");
        subjectName = String(data.name || data.slug || subjectName);
        const tvl = typeof data.tvl === "number" ? data.tvl : null;
        if (tvl) allMetrics.push({ label: "TVL", value: formatNumber(tvl), significance: "high" });
        if (data.category) allMetrics.push({ label: "Category", value: String(data.category), significance: "medium" });
        if (data.tvlChange24h != null) {
          allMetrics.push({ label: "TVL Change 24h", value: formatPercent(data.tvlChange24h), significance: "medium" });
        }
      }
    }

    return {
      metrics: allMetrics.slice(0, 10),
      source: identifiedSources.join(", ") || "unknown",
      subjectName,
    };
  },
});

// ─────────────────────────────────────────────────────────────────
// Tool: assessDataQuality
// ─────────────────────────────────────────────────────────────────

export const assessDataQualityTool = createTool({
  id: "assessDataQuality",
  description:
    "Evaluates whether a raw data payload from the Data Agent is complete, partial, " +
    "or insufficient. Returns a quality rating and notes about any gaps or errors " +
    "so the LLM can calibrate its confidence during summarization.",
  inputSchema: z.object({
    rawData: z
      .record(z.string(), z.any())
      .describe("The raw JSON payload from the Data Agent."),
  }),
  outputSchema: z.object({
    quality: z.enum(["complete", "partial", "insufficient"]),
    notes: z.array(z.string()),
    hasError: z.boolean(),
    errorMessage: z.string().optional(),
  }),

  execute: async (input) => {
    const { rawData } = input as { rawData: Record<string, any> };
    const notes: string[] = [];
    let hasValidSource = false;

    const sourceList = Array.isArray(rawData.sources) 
      ? rawData.sources 
      : [{ name: "Direct", data: rawData }];

    for (const src of sourceList) {
      const data = src.data;
      if (!data || isErrorPayload(data)) continue;
      
      if (("market_data" in data) || ("tvl" in data)) {
        hasValidSource = true;
        notes.push(`Found valid data from ${src.name}`);
      }
    }

    if (!hasValidSource) {
      return {
        quality: "insufficient" as const,
        notes: ["No valid data sources found or all sources returned errors."],
        hasError: true,
        errorMessage: "All data sources failed.",
      };
    }

    return {
      quality: sourceList.length > 1 ? "complete" as const : "partial" as const,
      notes,
      hasError: false,
    };
  },
});

// ─────────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────
// Tool: extractKeyInsights
// ─────────────────────────────────────────────────────────────────

export const extractKeyInsightsTool = createTool({
  id: 'extractKeyInsights',
  description: 'Extract the 5 most important facts from a block of text',
  inputSchema: z.object({ text: z.string(), context: z.string().optional() }),
  execute: async (input) => {
    // Note: In Mastra v1.x, we handle the extraction in the agent loop or via a helper.
    // For this challenge, we return a prompt-ready instruction.
    return { instruction: `Extract 5 key insights from the following in the context of: ${input.context || "general investment"}\n\n${input.text}` };
  },
});

// ─────────────────────────────────────────────────────────────────
// Tool: extractRedFlags
// ─────────────────────────────────────────────────────────────────

export const extractRedFlagsTool = createTool({
  id: 'extractRedFlags',
  description: 'Identify potential risks, controversies, or warning signs in a text',
  inputSchema: z.object({ text: z.string() }),
  execute: async (input) => {
    return { instruction: `List any red flags, risks, or controversies in the following:\n\n${input.text}` };
  },
});

export const summarizerAgentTools = {
  extractKeyMetrics: extractKeyMetricsTool,
  assessDataQuality: assessDataQualityTool,
  extractKeyInsights: extractKeyInsightsTool,
  extractRedFlags: extractRedFlagsTool,
} as const;
