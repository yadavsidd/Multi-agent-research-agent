const { dataAgent } = require('./src/mastra/agents/data-agent/index.ts');

async function test() {
  const result = await dataAgent.generate("Fetch market cap, price, and volume for solana. Make sure to use the correct CoinGecko ID by using searchTokenId first.");
  console.log(result.text);
}

test();
