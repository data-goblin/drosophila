---
name: drosophila-atlas
description: Use the Drosophila Atlas tools (atlas_link, search, fetch, part_facts, stage_timing, cross, drivers_for_tissue, cite) to show a body part at an age, read what the atlas records about it with references, convert development time between temperatures, run a cross of known alleles and list the driver lines the atlas records for a tissue. Use FlyBase for gene records, stocks and sequences. Use whenever a question names a fly organ, brain region, life stage, hour of development, temperature or a cross.
---

# Drosophila Atlas

The `drosophila` MCP server of this plugin reads the Drosophila Atlas at drosophila-atlas.com, a 3D model of the fly from embryo to adult. It answers from the atlas data only, with the references (PMID, DOI) the atlas holds. It never calls FlyBase. Use it for the body, the clock and the cross. Use FlyBase (the `flybase` skill) for the gene.

## When to use which server

- A body part, organ, brain region or cell group, what it is, where, when it forms, which genes are tied to it: `part_facts`, after `search` if the name is informal.
- A link the user can click to see a part at an age, sex, genotype or temperature: `atlas_link`. Give it last, as a markdown link.
- Which stage a fly is in at an age or temperature, when it hatches, pupariates or ecloses: `stage_timing`.
- What a cross of two genotypes gives: `cross`. It knows 192 genes. For other genes say so and, if needed, take the alleles from FlyBase.
- A GAL4, LexA, QF or split line for a tissue, with Bloomington numbers the atlas records: `drivers_for_tissue`. For the full list of stocks of a gene, use FlyBase `get_stocks`.
- Reference lists as text, BibTeX or RIS: `cite`.
- Anything about a gene record, orthologs, sequences, interactions, RNA-seq, diseases, a complete stock list or BLAST: FlyBase, not the atlas.

## How to ask

1. Pass the name as the user wrote it. `search` understands synonyms, FBbt and FBgn ids and driver names (fan-shaped body, mushroom body, dilp2, c155, OK107).
2. Read every result. When `note` says a name belongs to several genes, show them all with their ids and let the user pick. `dilp2` is a recorded synonym of both Ilp2 (FBgn0036046) and Lip2 (FBgn0024740).
3. `fetch` reads one record by the id from a search result. `part_facts` is the shortcut for a body part.
4. When `found` is false, say the atlas has nothing under that name. Offer the `nearest` names and do not pick one for the user.

## Time and temperature

- Atlas hours count from egg laying at 25 C. Hatching is at 24 h, pupariation at 120 h, eclosion at 218 h.
- Real hours at another temperature come from `stage_timing`. 18 C is much slower and 29 C faster. Give the temperature with every real time you quote.
- The adult lifespan in `stage_timing` is the atlas model, not a measurement. Say so.
- `part_facts` with an hour gives the stage and the text the atlas holds for that stage. It does not tell whether the part exists at that hour. Do not claim it does.

## Citing

- Every fact the tools return carries its references. Quote PMID or DOI, and give the link the tool returns.
- When the tools return no reference, say that the atlas records none for this statement.
- The atlas combines published data with hand-drawn anatomy and estimated models. Say which kind a statement is when it matters, and point to the primary paper.
- Do not add references from memory.

## Genotypes

- Write alleles as `gene[allele]`, for example `w[1118]`, and balancers by name, for example `CyO`. Chromosomes go in the order X, 2, 3, 4 and are separated by semicolons. A heterozygote is `a/+`. A plain `w[1118]` means both homologs carry it.
- When `cross` or `atlas_link` reports an unknown allele, take the nearest names it lists, check them in FlyBase, and try again. Do not change the genotype on your own.

## Do not

- Do not invent an id, a stock number, a link or a time. Links come only from `atlas_link` and the tool results.
- Do not send personal details to the server. Send names, ids and questions.
- Do not call the tools in a loop. The server allows 60 calls a minute.
