---
name: gal4-lines
description: Find and report GAL4 drivers, split-GAL4 combinations and other fly stocks with FlyBase. Use it for questions such as which line drives expression in the insulin-producing cells, whether there is a dilp2-GAL4, which Bloomington stock carries a driver, or how to write a genotype and cite the stock.
---

# GAL4 lines and stocks

A GAL4 line puts the yeast GAL4 protein under the control of a piece of fly DNA. Cells that read that DNA make GAL4, and anything placed under a UAS promoter is switched on in those cells. The line is named after the DNA or the gene it copies, not after what the user wants to label.

## Find the lines for a gene

1. Resolve the gene first (see the `flybase` skill). `dilp2` and `Ilp2` are the same gene, FBgn0036046, and `dilp2` also matches the unrelated Lip2.
2. Call `get_stocks` with `id` set to the FBgn ID and `gal4_only=true`.
3. Read `allele_symbol`, `genotype`, `provider` and `stock_number` of each row.
4. If a row has `via_regulatory_region`, the line uses a fragment of the gene's regulatory DNA. It may not copy the whole expression of the gene.

Checked on FlyBase release FB2026_04: `get_stocks` for Ilp2 with `gal4_only=true` returns Bloomington 37516, genotype `w[*]; P{w[+mC]=Ilp2-GAL4.R}2/CyO`, allele `Scer\GAL4[Ilp2.PR]` (FBal0137378), and Bloomington 48030, a GMR96A08 fragment line. A search for `dilp2` also shows the constructs P{Ilp2-GAL4.R} (FBtp0015862) and P{Ilp2-GAL4.215-3} (FBtp0016400). So dilp2-GAL4 lines exist in FlyBase. Always run the call again, because the release changes.

Without `gal4_only`, `get_stocks` also lists RNAi, mutant and rescue stocks of the gene. Use `provider` to narrow to bloomington, kyoto, vdrc, nig_fly, korea, flyorf or ndssc.

## Find lines by tissue instead of by gene

- Use `search_vocabulary` to get the FBbt ID of the tissue or cell type, for example the insulin-producing cells.
- Call `find_expression_tools` with that anatomy ID. Set `result_type` to `alleles` for the distinct lines, `observations` for the original record and its papers, or `split_system_combinations` for split-GAL4 pairs.
- All criteria must match one expression record. A line listed for a tissue was reported there, but it may also be active elsewhere.
- Use `entities_for_term` to list genes, alleles or images tied to a term.

## Split-GAL4 and other combinations

- A split-GAL4 driver needs two hemidrivers in the same animal. FlyBase records the pair as an FBco combination.
- A hit for one component does not show expression of the pair. Say this when you report it.
- For neurons of the connectome, the Virtual Fly Brain server has `resolve_combination`. It is a separate server and is not part of this plugin.
- For the driver lines the Drosophila Atlas records for a tissue and age, see the `drosophila-atlas` skill (`drivers_for_tissue`). It lists a few Bloomington numbers per line; FlyBase has the full stock list.

## How to report a line

- Give the stock as provider plus number (Bloomington 37516) and also the FBst ID.
- Give the genotype exactly as FlyBase prints it, with the brackets.
- Give the insertion or construct ID (FBti or FBtp) and the allele ID (FBal).
- State the release, and link the FlyBase report.
- State what the evidence is: a curated expression record with an FBrf paper, or only the fact that a stock exists.
- Say that a driver reports where the DNA fragment is active in that fly, which is not always the same as where the gene is expressed.

## Do not

- Do not say no GAL4 line exists until you have tried the gene symbol, the FBgn ID, `search` for the construct name, and `find_expression_tools` for the tissue.
- Do not guess a stock number from a line name.
- Do not mix up a UAS line (the reporter or effector) with a GAL4 line (the driver).
