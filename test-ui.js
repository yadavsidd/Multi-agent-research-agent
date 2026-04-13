async function run() {
  const query = "Solana";
  const res = await fetch(`http://localhost:4111/api/agents/dataAgent/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [`Fetch market cap, price, and volume for ${query}`], maxSteps: 10 })
  });
  const data = await res.json();
  console.log(data.text);
}
run();
