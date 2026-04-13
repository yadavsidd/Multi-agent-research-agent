import { dataAgent } from './src/mastra/index';

async function test() {
  const result = await dataAgent.generate([
    { role: 'user', content: 'Fetch market cap, price, and volume for solana. Make sure to use the correct CoinGecko ID by using searchTokenId first.' }
  ]);
  console.log(result.text);
}

test();
