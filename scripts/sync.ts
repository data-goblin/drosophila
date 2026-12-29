import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

type Server = { url: string; needs: string[]; checked: { serverVersion: string; release: string; source: string; commit?: string; date: string } };
type Config = { name: string; version: string; description: string; author: string; license: string; homepage: string; repository: string; keywords: string[]; servers: Record<string, Server> };

const root = join(import.meta.dir, "..");
const config: Config = JSON.parse(readFileSync(join(root, "plugin.config.json"), "utf8"));
const names = Object.keys(config.servers);
const each = <T>(make: (name: string, server: Server) => T) => Object.fromEntries(names.map((n) => [n, make(n, config.servers[n])]));
const identity = { name: config.name, version: config.version, description: config.description, author: { name: config.author }, homepage: config.homepage, license: config.license };

const files: Record<string, unknown> = {
  "plugin.json": { $schema: "https://agent-plugins.org/schemas/1.1.0/plugin.schema.json", ...identity, keywords: config.keywords },
  "mcp.json": { $schema: "https://agent-plugins.org/schemas/1.1.0/mcp.schema.json", mcpServers: each((_, s) => ({ type: "streamable-http", url: s.url })) },
  ".mcp.json": { mcpServers: each((_, s) => ({ type: "http", url: s.url })) },
  ".claude-plugin/plugin.json": { ...identity, repository: config.repository, keywords: config.keywords },
  ".claude-plugin/marketplace.json": { name: config.name, owner: { name: config.author }, metadata: { description: config.description }, plugins: [{ name: config.name, source: "./", description: config.description, version: config.version, author: { name: config.author }, homepage: config.homepage, repository: config.repository, license: config.license, keywords: config.keywords, category: "science" }] },
  ".antigravity-plugin/plugin.json": { $schema: "https://antigravity.google/schemas/v1/plugin.json", displayName: "Drosophila", ...identity },
  "mcp_config.json": { mcpServers: each((_, s) => ({ serverUrl: s.url })) },
  "gemini-extension.json": { name: config.name, version: config.version, description: config.description, mcpServers: each((_, s) => ({ httpUrl: s.url })) },
  "clients/opencode.json": { $schema: "https://opencode.ai/config.json", mcp: { servers: each((_, s) => ({ type: "remote", url: s.url, oauth: false })) } },
  "clients/vscode-mcp.json": { servers: each((_, s) => ({ type: "http", url: s.url })) },
  "clients/generic-mcp.json": { mcpServers: each((_, s) => ({ type: "http", url: s.url })) },
};

const text: Record<string, string> = {
  "clients/codex-config.toml": names.map((n) => `[mcp_servers.${n}]\nurl = "${config.servers[n].url}"\n`).join("\n"),
};

const check = process.argv.includes("--check");
const wanted = [...Object.entries(files).map(([p, v]) => [p, `${JSON.stringify(v, null, 2)}\n`] as const), ...Object.entries(text)];
let stale = 0;
for (const [path, body] of wanted) {
  const target = join(root, path);
  const current = existsSync(target) ? readFileSync(target, "utf8") : null;
  if (current === body) continue;
  stale++;
  if (check) { console.error(`out of date: ${path}`); continue; }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, body);
  console.log(`wrote ${path}`);
}
if (check && stale) process.exit(1);
console.log(check ? "all files match plugin.config.json" : `${wanted.length - stale} unchanged, ${stale} written`);
