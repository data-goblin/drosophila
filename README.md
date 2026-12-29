# drosophila

A plugin for coding agents that have questions about the fruit fly. It connects the agent to two read-only servers and tells it which one to ask:

- FlyBase, the reference database for fly genes, alleles, stocks and papers (official server, `https://mcp.flybase.org/mcp`).
- The Drosophila Atlas, a 3D model of the fly from embryo to adult (`https://drosophila-atlas.com/mcp`): body parts and brain regions, development time at a temperature, crosses, driver lines per tissue, and links that open the atlas at a part, an age and a genotype.

The plugin holds no server code and needs no account or key.

```mermaid
flowchart TB
  question[Question about a fly] --> agent[Agent with this plugin]
  agent --> skills[Skills: flybase, gal4-lines, drosophila-atlas]
  skills -->|gene, allele, stock, paper| flybase[FlyBase server: 37 tools]
  skills -->|part, age, temperature, cross, driver, link| atlas[Atlas server: 8 tools]
  atlas --> link[Link that opens the atlas at that part, hour and genotype]
  config[plugin.config.json] --> sync[scripts/sync.ts]
  sync --> manifests[Manifests for each client]
  manifests --> agent
```

## What it holds

```yaml
servers:
  flybase:     https://mcp.flybase.org/mcp, 37 tools (resolve, search, get_report, get_stocks, validate_ids, get_orthologs, blast_submit and more)
  drosophila:  https://drosophila-atlas.com/mcp, 8 tools, all read-only
skills:
  flybase:           identifiers, synonyms, which tool first, citing
  gal4-lines:        finding drivers and stocks
  drosophila-atlas:  when to use the atlas tools and when FlyBase
checked:
  flybase:     version 1.2.12, release FB2026_04, 2026-12-29
  drosophila:  version 1.0.0, 2026-12-29
```

Atlas tools:

```yaml
atlas_link:          link that opens the atlas at a part, hour, sex, genotype and temperature
search:              parts, genes, driver lines and references, with synonyms (dilp2, fan-shaped body, FBbt and FBgn ids, c155, OK107)
fetch:               one record by id, with citations
part_facts:          what the atlas records about a body part, with FBbt id, genes and references
stage_timing:        stage and age at a temperature, hatching, pupariation, eclosion
cross:               offspring of two genotypes written with FlyBase symbols and balancers (192 genes)
drivers_for_tissue:  GAL4, LexA, QF and split lines the atlas records for a tissue and age
cite:                references as text, BibTeX or RIS
```

The atlas server answers from its own data. It never calls FlyBase and says "not found" with the nearest names instead of guessing. The atlas combines published data with hand-drawn anatomy and estimated models, so cite the primary papers it lists.

## Install

Claude Code:

```bash
/plugin marketplace add data-goblin/drosophila
/plugin install drosophila@drosophila
```

From a local checkout, run these in the repository root:

```bash
claude plugin validate .
claude --plugin-dir .
```

Codex, Cursor, VS Code agent plugins and other clients that read the Agent Plugins layout use the repository as it is, because `plugin.json`, `mcp.json` and `skills/` are at its root. This has not been tested in those clients.

Antigravity:

```bash
agy plugin install https://github.com/data-goblin/drosophila
```

Gemini CLI reads `gemini-extension.json`. Its docs say Antigravity replaced it on 2026-06-18, so use it only where it still runs.

For clients without plugins, copy the server entries from `clients/`:

```yaml
clients/opencode.json:        OpenCode, merge into opencode.jsonc
clients/vscode-mcp.json:      VS Code .vscode/mcp.json
clients/generic-mcp.json:     any client that reads mcpServers with type http
clients/codex-config.toml:    Codex ~/.codex/config.toml
```

Chat apps that accept a remote MCP server by address (a custom connector) take `https://drosophila-atlas.com/mcp` as it is, with no sign-in.

Clients that load only servers do not load skills. Copy `skills/` into the folder where that client looks for skills.

## What was tested

```yaml
tested:
  claude plugin validate .:          passes for the plugin and for the marketplace file
  Claude Code marketplace install:   installs from this repository, finds the three skills and connects to both servers (2.1.352, 2026-12-29)
  scripts/probe.ts:                  both servers answer initialize and tools/list, versions and tool names match plugin.config.json
  skills claims:                     resolve dilp2 returns Lip2 first, Ilp2 is FBgn0036046, get_stocks gal4_only gives Bloomington 37516 and 48030 (FlyBase FB2026_04, 2026-12-29)
not tested:
  loading in a running session of: Codex, Cursor, Antigravity, Gemini CLI, VS Code, OpenCode
  custom connectors in: claude.ai, Claude Desktop, ChatGPT
  every file in clients/ is written from the client's documentation and was not loaded by that client
```

## One definition

Edit `plugin.config.json`, then run:

```bash
bun scripts/sync.ts
bun scripts/sync.ts --check
```

`sync.ts` writes every manifest, the marketplace file and every client entry from that file, and `--check` fails when one is out of date. There is one copy of the skills, in `skills/`.

A client cannot pin the version of a remote server. `bun scripts/probe.ts` calls `initialize` and `tools/list` on each server and exits with an error when the live version differs from the one in `plugin.config.json`, when a needed tool is missing or when a tool is not marked read-only. Read the changes of a server before you raise its number. To probe another address, for example a test deployment of the atlas server:

```bash
bun scripts/probe.ts drosophila=https://example.com/mcp
```

## Privacy

- Requests go to FlyBase and to drosophila-atlas.com. Send gene names, IDs and questions, not personal details.
- All tools are read-only. The FlyBase tool `blast_submit` only starts a BLAST job on their servers.
- The atlas server keeps no session and does not log the arguments of a call. It limits each address to 60 calls a minute.
- The plugin runs no code on your machine by itself. The two scripts in `scripts/` run only when you start them: `sync.ts` writes the manifests from `plugin.config.json`, and `probe.ts` calls the servers.
- FlyBase asks for questions and feedback through FlyBase Helpmail and posts its status at status.flybase.org.

## Licence

MIT, see `LICENSE`. FlyBase and the Drosophila Atlas keep their own terms for their data.
