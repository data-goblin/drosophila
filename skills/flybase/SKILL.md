---
name: flybase
description: How to use FlyBase for Drosophila questions. Covers identifiers, gene symbols and synonyms (for example dilp2 is Ilp2, FBgn0036046), which tool to call first, how to cite results and how to avoid made-up IDs. Use it whenever a task names a fly gene, allele, stock, insertion, FlyBase ID or Drosophila paper.
---

# FlyBase

FlyBase is the main database for Drosophila genetics and genomics. The `flybase` MCP server of this plugin reads it live. Every answer about a fly gene, allele, stock or paper should come from a tool call, not from memory.

## First rule: resolve names before you use them

Gene names in fly papers are informal and often old. Call `resolve` with the name as written, then read every match before you pick one.

- `resolve` with `dilp2` returns Lip2 (FBgn0024740) first, because DILP2 is an old synonym of that gene too. The insulin-like peptide the paper means is `Ilp2`, FBgn0036046. Check the symbol, the name and the data class of each match.
- When two genes share a synonym, say so to the user and show both IDs. Do not choose silently.
- Prefer an FBgn ID in later calls. Symbols work, but only when they are unambiguous.
- Use `validate_ids` to check a whole list of symbols or old IDs, for example the reagents of a manuscript. It reports renamed, split and obsolete identifiers.

## Identifiers

- FBgn is a gene, for example FBgn0036046 for Ilp2.
- FBal is an allele, for example FBal0137378.
- FBti is a transposon insertion and FBtp is a transgenic construct, for example FBtp0015862 for P{Ilp2-GAL4.R}.
- FBab is a chromosome aberration and FBba is a balancer.
- FBst is a stock. The stock number at the provider (for example Bloomington 37516) is a separate field.
- FBrf is a reference. FBco is a split-GAL4 combination.
- FBbt is an anatomy term, FBdv a developmental stage, FBcv a general controlled vocabulary term. Look names up with `search_vocabulary`.
- CG numbers (CG9533) and CR numbers are annotation IDs of genes and non-coding genes. They change less often than symbols but can be merged or split between genome annotations.
- Obsolete and secondary IDs still resolve. `resolve` shows what they point to now.

## Symbols and naming

- Dmel is the species code for Drosophila melanogaster. Add a species when you look up other flies.
- A gene symbol is written in italics in papers. A first letter in capitals means that the first mutant was dominant, or that the gene is named after its product, like Ilp2. A protein symbol is usually not in italics.
- An allele is written `gene[allele]`, for example `w[1118]` for the white allele 1118. Brackets replace the superscript of printed papers.
- GAL4 insertions are alleles of the yeast gene and are written `Scer\GAL4[name]`. The construct is written `P{name-GAL4}`.
- A synonym can belong to many records. A symbol is unique only inside one species and one data class.

## Which tool first

- Name or ID to a record: `resolve` (argument `query`). Free text, titles and authors: `search`.
- Everything about one record: `get_report`. Call it with `list_options=true` first when the record is large, then ask for the section you need.
- Stocks and GAL4 drivers: `get_stocks` (argument `id`). See the `gal4-lines` skill.
- Where a part of the fly sits, when it forms, the clock of development at a temperature, or a cross of known alleles: the `drosophila` server, see the `drosophila-atlas` skill.
- Orthologs to human and other species: `get_orthologs`. Diseases: `get_disease_models`.
- Interactions: `get_interactions` or `interaction_network`.
- Where on the genome: `map_features`, `get_sequence`, `convert_coordinates` (release 5 to release 6).
- RNA-seq: `rnaseq_profile_search`, `rnaseq_by_region`, `rnaseq_similar_genes`.
- Not sure which tool fits: `find_capabilities` runs locally and names the route.
- Help pages and methods of FlyBase itself: `search_wiki` and `get_wiki_page`.

## Citing

- Each result carries a `release` such as FB2026_04. Quote it, because symbols and annotations change between releases.
- Link the FlyBase report from the result, for example `https://flybase.org/reports/FBgn0036046`.
- Give papers as FBrf plus PubMed ID or DOI when the tool returns them. `export_reference_citations` writes a reference list.
- Say what kind of evidence it is: curated by FlyBase, from a bulk file, or from an author statement in a paper.
- When asked to cite FlyBase itself, read the citing page through `search_wiki` instead of writing the citation from memory.

## Do not

- Do not invent an FBgn, FBal or stock number. If a tool returns nothing, say nothing was found and show what you searched for.
- Do not treat the first match as the right one when `resolve` returns several.
- Do not send names, e-mail addresses or other personal details of the user to the server. Send only gene names, IDs and questions.
- Keep the request rate low: one call at a time, page with `next_offset` instead of asking for large pages again, and avoid batch calls above a few hundred records.
- Do not call `blast_submit` for a short question that a name lookup answers. BLAST starts a job on the server.
