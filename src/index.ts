import { Mastra } from "@mastra/core";
import { dataAgent } from "./mastra/agents/data-agent/index";
import { summarizerAgent } from "./mastra/agents/summarizer-agent/index";
import { weatherAgent } from "./mastra/weather";

export const mastra = new Mastra({
  agents: { dataAgent, summarizerAgent, weatherAgent },
});
