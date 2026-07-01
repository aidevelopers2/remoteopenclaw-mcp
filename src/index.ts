#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const API_BASE = process.env.REMOTEOPENCLAW_API || "https://www.remoteopenclaw.com/api/search";

type Result = {
  type: string;
  name: string;
  description: string;
  url: string;
  category?: string;
  install?: string;
  popularity?: number;
};

async function search(type: string, query: string, limit: number): Promise<Result[]> {
  const capped = Math.min(25, Math.max(1, limit));
  const url = `${API_BASE}?type=${type}&q=${encodeURIComponent(query)}&limit=${capped}`;
  const res = await fetch(url, { headers: { "User-Agent": "remoteopenclaw/0.2.0" } });
  if (!res.ok) throw new Error(`Remote OpenClaw search failed (HTTP ${res.status})`);
  const data = (await res.json()) as { results?: Result[] };
  return data.results ?? [];
}

function formatResults(results: Result[], label: string): string {
  if (!results.length) return `No ${label} found on Remote OpenClaw for that query.`;
  return results
    .map((r, i) => {
      const parts = [`${i + 1}. ${r.name}${r.category ? `  (${r.category})` : ""}`];
      if (r.description) parts.push(`   ${r.description}`);
      parts.push(`   ${r.url}`);
      if (r.install) parts.push(`   install: ${r.install}`);
      return parts.join("\n");
    })
    .join("\n\n");
}

// ---- MCP server mode (no args) ----
const server = new McpServer({ name: "remoteopenclaw", version: "0.2.0" });

server.tool(
  "search_mcp_servers",
  "Search Remote OpenClaw's directory of 13,870+ MCP servers for Claude Code, OpenClaw, Hermes, Codex, and Cursor. Returns names, descriptions, links, and popularity.",
  { query: z.string().describe("what to search for, e.g. 'postgres database'"), limit: z.number().optional() },
  async ({ query, limit }) => ({
    content: [{ type: "text", text: formatResults(await search("mcp", query, limit ?? 10), "MCP servers") }],
  })
);

server.tool(
  "search_skills",
  "Search Remote OpenClaw's directory of 4,384+ agent skills for Claude Code, OpenClaw, Hermes, and Codex. Returns names, descriptions, links, and install commands.",
  { query: z.string().describe("what to search for, e.g. 'pdf' or 'react'"), limit: z.number().optional() },
  async ({ query, limit }) => ({
    content: [{ type: "text", text: formatResults(await search("skill", query, limit ?? 10), "skills") }],
  })
);

server.tool(
  "search_plugins",
  "Search Remote OpenClaw's directory of Claude Code / OpenClaw / Hermes / Codex plugins. Returns names, descriptions, and links.",
  { query: z.string().describe("what to search for, e.g. 'testing'"), limit: z.number().optional() },
  async ({ query, limit }) => ({
    content: [{ type: "text", text: formatResults(await search("plugin", query, limit ?? 10), "plugins") }],
  })
);

// ---- CLI mode (e.g. `npx remoteopenclaw search postgres`) ----
async function runCli(rawArgs: string[]) {
  let args = rawArgs[0] === "search" ? rawArgs.slice(1) : [...rawArgs];
  let type = "all";
  const ti = args.indexOf("--type");
  if (ti >= 0) {
    type = args[ti + 1] || "all";
    args.splice(ti, 2);
  }
  const query = args.join(" ").trim();
  if (!query) {
    console.log(
      "Remote OpenClaw — search 13,870+ MCP servers, 4,384+ skills, and plugins.\n\n" +
        "Usage:\n  npx remoteopenclaw search <query>\n  npx remoteopenclaw search <query> --type mcp|skill|plugin\n"
    );
    process.exit(1);
  }
  try {
    const results = await search(type, query, 10);
    console.log(`\nRemote OpenClaw — results for "${query}":\n`);
    console.log(formatResults(results, "results"));
    console.log(`\nFull directory: https://www.remoteopenclaw.com\n`);
  } catch (err) {
    console.error(String(err));
    process.exit(1);
  }
  process.exit(0);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 0 && args[0] !== "--") {
    await runCli(args);
    return;
  }
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("remoteopenclaw fatal:", err);
  process.exit(1);
});
