/**
 * tools.ts — Sentiment Agent tools.
 * 
 * Provides mock tools for simulating social data ingestion from X and Discord.
 */

import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const sentimentAgentTools = {
  searchX: createTool({
    id: "searchX",
    description: "Search X (Twitter) for recent mentions and sentiment data.",
    inputSchema: z.object({
      query: z.string().describe("The token or project name to search for."),
    }),
    outputSchema: z.object({
      mentions24h: z.number(),
      sentimentScore: z.number(),
      topTweets: z.array(z.string()),
    }),
    execute: async ({ query }: { query: string }) => {
      // Simulation of X Data Ingestion
      const mockMentions = Math.floor(Math.random() * 5000) + 100;
      const mockSentiment = Math.floor(Math.random() * 90) + 10;
      
      return {
        mentions24h: mockMentions,
        sentimentScore: mockSentiment,
        topTweets: [
          `Just moved my $NOS to steak on Orion! #Nosana #SOL`,
          `Is $${query.toUpperCase()} the next 100x? Momentum is looking crazy.`,
          `Technical analysis for $${query.toUpperCase()} shows a breakout.`,
        ],
      };
    },
  }),

  searchDiscord: createTool({
    id: "searchDiscord",
    description: "Analyze Discord community chatter and active user counts.",
    inputSchema: z.object({
      project: z.string().describe("The project name."),
    }),
    outputSchema: z.object({
      activeUsers: z.number(),
      chatterLevel: z.string(),
      sentiment: z.string(),
    }),
    execute: async ({ project }: { project: string }) => {
      return {
        activeUsers: Math.floor(Math.random() * 20000) + 500,
        chatterLevel: Math.random() > 0.5 ? "High" : "Moderate",
        sentiment: "Bullish",
      };
    },
  }),
};
