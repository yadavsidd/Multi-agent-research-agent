# Orion Intelligence Hub

**Orion Intelligence Hub** is a decentralized, high-fidelity Multi-Agent market intelligence platform built to operate natively on the **Nosana GPU Grid**. 

It orchestrates an autonomous pipeline of AI Agents that perform institutional-grade telemetry scans, technical tokenomic audits, smart contract security assessments, and social sentiment analysis across both Ethereum (EVM) and Solana ecosystems. **ElizaOS** powers the autonomous agent behaviors and character persistence seamlessly across the orchestrator. The system dynamically distills massive, fragmented Web3 data into comprehensive, visually stunning intelligence reports containing pictorial Recharts graphs, risk summaries, and a final orchestrated synthesis—all inside a premium, glassmorphic UI.

## 🚀 Key Features

* **7-Node Agentic Pipeline**: Orchestrated using the `Mastra` framework, the architecture consists of 7 specialized AI agents:
  1. Data Scan Agent
  2. Research Agent
  3. Security Sentinel
  4. Sentiment Flow Agent
  5. Summarizer
  6. Risk Analyst
  7. Formatter (Orion Core)
* **Omni-Chain Integration**: Connects dynamically via RainbowKit & Wagmi for EVM wallets and `@solana/wallet-adapter` for Solana keypairs, reading historical portfolio data for personalized risk profiles.
* **Premium Dynamic Dashboard**: Features a live-updating interactive "Active Network" node map, Recharts data visualization with resilient JSON parsing, and smooth aesthetic glowing typography.
* **Granular Network Controls**: Users can selectively toggle specific analytical agents on or off via the UI to aggressively streamline node compute requirements and cost.

## 🛠️ Technology Stack

### Frontend Architecture
* **Next.js 16 (App Router)** & **React 19**
* **Tailwind CSS v4** (with custom micro-animations, text tracking, and dark-mode glassmorphism)
* **Recharts** (Pictorial Bar and Line Analytics)
* **React Markdown & remark-gfm** (Secure, inverted-prose Agent report rendering)
* **Wagmi / Viem / RainbowKit** (EVM Provider state management)
* **@solana/web3.js & wallet-adapter** (Solana telemetry)

### Backend & AI Intelligence
* **Bun** (Ultra-fast JavaScript Runtime and Package Manager)
* **ElizaOS Framework** (Core autonomous runtime handling multi-agent memory, character personas, and robust social interaction layers)
* **Mastra Orchestration Framework** (Data pipeline orchestration and graph state execution)
* **@ai-sdk/openai** & **Ollama** (Provider pipelines)
* **Zod** (Strict schema inference and structured output enforcement)

### Infrastructure & Deployment
* **Nosana Network** (Decentralized GPU Compute orchestration)
* **Docker** (Full Stack Containerization via `concurrently`)
* **TypeScript** (End-to-end type safety)
