import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "node",
  args: ["dist/index.js"],
  env: { ...process.env, REMOTEOPENCLAW_API: process.env.REMOTEOPENCLAW_API || "http://localhost:3007/api/search" },
});

const client = new Client({ name: "test", version: "1.0.0" }, { capabilities: {} });
await client.connect(transport);

const tools = await client.listTools();
console.log("TOOLS:", tools.tools.map((t) => t.name).join(", "));

const res = await client.callTool({ name: "search_mcp_servers", arguments: { query: "postgres", limit: 2 } });
const text = res.content?.[0]?.text || JSON.stringify(res);
console.log("\nRESULT:\n" + text.slice(0, 400));

await client.close();
process.exit(0);
