# Remote OpenClaw MCP Server

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-aidevelopers2-remoteopenclaw-mcp-c2674348/badge.svg)](https://www.tensorblock.co/mcp/servers/github-aidevelopers2-remoteopenclaw-mcp-c2674348)

An MCP server that lets any AI agent — **Claude Code, OpenClaw, Hermes, Codex, Cursor** — search [Remote OpenClaw](https://www.remoteopenclaw.com) directly from your editor: a directory of **13,870+ MCP servers, 4,384+ agent skills, and plugins**.

Instead of opening a browser to find a tool, your agent can just search the directory for you and hand back install commands.

## Tools

| Tool | What it does |
|---|---|
| `search_mcp_servers` | Find an MCP server for a task (databases, scraping, GitHub…) |
| `search_skills` | Find a reusable agent skill, with its install command |
| `search_plugins` | Find a plugin / marketplace package |

Each returns names, descriptions, links, and popularity, ranked by stars or installs.

## Install

Add it to your MCP client config (no API key needed):

```json
{
  "mcpServers": {
    "remoteopenclaw": {
      "command": "npx",
      "args": ["-y", "remoteopenclaw"]
    }
  }
}
```

- **Claude Code:** add the block above to `~/.claude.json` (or run `claude mcp add remoteopenclaw -- npx -y remoteopenclaw`)
- **Cursor / Windsurf / other MCP clients:** add the same block to your MCP settings

## Usage

Ask your agent things like:

- *"Find me an MCP server for Postgres."*
- *"Search Remote OpenClaw for a PDF skill."*
- *"What plugins are there for testing?"*

Your agent calls the matching tool, searches the directory, and returns the top results with links and install commands.

## How it works

A thin wrapper over the public Remote OpenClaw search API (`https://www.remoteopenclaw.com/api/search`), so results are always live and the package stays tiny. Built with the [Model Context Protocol](https://modelcontextprotocol.io) TypeScript SDK.

## License

MIT
