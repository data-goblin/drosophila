import { readFileSync } from "node:fs";
import { join } from "node:path";

type Server = { url: string; needs: string[]; checked: { serverVersion: string } };
type Config = { servers: Record<string, Server> };
const config: Config = JSON.parse(readFileSync(join(import.meta.dir, "..", "plugin.config.json"), "utf8"));
const overrides = Object.fromEntries(process.argv.slice(2).map((a) => [a.slice(0, a.indexOf("=")), a.slice(a.indexOf("=") + 1)] as [string, string]));
const bad = Object.keys(overrides).filter((n) => !config.servers[n]);
if (bad.length) { console.error(`unknown server: ${bad.join(", ")}. Use name=url with a name from plugin.config.json.`); process.exit(2); }

const call = async (url: string, id: number, method: string, params: object = {}) => {
  const reply = await fetch(url, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }), signal: AbortSignal.timeout(30000) });
  if (!reply.ok) throw new Error(`${url} answered ${reply.status}`);
  const body = await reply.text();
  const line = body.startsWith("{") ? body : (body.split("\n").find((l) => l.startsWith("data: ")) ?? "").slice(6);
  const message = JSON.parse(line);
  if (message.error) throw new Error(`${url} ${method}: ${message.error.message}`);
  return message.result;
};

let drift = 0;
for (const [name, server] of Object.entries(config.servers)) {
  const url = overrides[name] ?? server.url;
  const init = await call(url, 1, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "drosophila-plugin-probe", version: "0" } });
  const listed = await call(url, 2, "tools/list");
  const live: string = init.serverInfo.version, tools: string[] = listed.tools.map((t: { name: string }) => t.name);
  console.log(`${name}: version ${live}, ${tools.length} tools, ${url}`);
  if (live !== server.checked.serverVersion) { drift++; console.error(`${name}: checked ${server.checked.serverVersion}, live ${live}; read the changes before updating plugin.config.json`); }
  for (const need of server.needs) if (!tools.includes(need)) { drift++; console.error(`${name}: tool ${need} is missing`); }
  for (const t of listed.tools as { name: string; annotations?: { readOnlyHint?: boolean } }[]) if (server.needs.includes(t.name) && t.annotations?.readOnlyHint !== true) { drift++; console.error(`${name}: tool ${t.name} is not marked read-only`); }
}
process.exit(drift ? 1 : 0);
