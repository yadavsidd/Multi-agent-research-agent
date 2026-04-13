import { Agent } from "@mastra/core/agent";
import { createOllama } from "ollama-ai-provider";

const provider = createOllama({
  baseURL: process.env.OLLAMA_API_URL ?? "http://localhost:11434/api"
});

export const weatherAgent = new Agent({
  name: "WeatherAgent",
  id: "WeatherAgent",
  instructions: "You are a helpful weather assistant. You provide concise weather information. For demo purposes, you can just make up a fun weather forecast.",
  model: provider(process.env.MODEL_NAME_AT_ENDPOINT ?? "qwen3:8b")
});
