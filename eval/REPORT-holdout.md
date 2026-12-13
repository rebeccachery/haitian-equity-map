# Ask-the-map evaluation: held-out rewordings

Model **Claude Haiku 5.5** (`claude-haiku-5-5`) · 24 questions × 3 runs = 72 answers · 2026-12-10
Data snapshots: miami 2026-12-09, nyc 2026-12-09

| Metric | Result |
|---|---|
| **Correct** (right data and the written answer states it) | **100%** (72/72) |
| Right data retrieved (tool level) | 100% |
| Written answer states the result | 100% |
| Grounded (no unverified ZIPs or dropped citations) | 99% |
| Unsupported geography claims (e.g. "western ZIPs") | 0% |
| Server fixes: leaked markup repaired / answer sent back for a rewrite | 7% / 0% |
| Latency p50 / p95 | 4.2 s / 6.4 s |
| Cost | $0.0822 total · $0.0011 per question |

## By metro

A combined score can hide a city that's actually behind, so each metro is also broken out on its own.

| Metro | Questions | Correct | Data | Text |
|---|---|---|---|---|
| miami | 11 | 100% | 100% | 100% |
| nyc | 13 | 100% | 100% | 100% |

## By category

| Category | Questions | Correct | Data | Text |
|---|---|---|---|---|
| spatial | 4 | 100% | 100% | 100% |
| lookup | 6 | 100% | 100% | 100% |
| filter_rank | 7 | 100% | 100% | 100% |
| compare | 4 | 100% | 100% | 100% |
| out_of_scope | 2 | 100% | 100% | 100% |
| compound | 1 | 100% | 100% | 100% |

## Consistency across 3 runs

- Correct in 3/3 runs: 24 questions
- Correct in 2/3 runs: 0 questions
- Correct in 1/3 runs: 0 questions
- Correct in 0/3 runs: 0 questions

## Can the scorer catch wrong answers?

Each answer that passed was corrupted the way an LLM plausibly goes wrong, then re-scored. A corruption "caught" means the text check failed it.

| Corruption | Caught |
|---|---|
| Changed a key number | 27/27 (100%) |
| Dropped a ZIP from a list | 21/21 (100%) |
| Swapped two ranked ZIPs | 9/9 (100%) |
| Named the wrong place | 6/6 (100%) |
| Picked the wrong region | 9/9 (100%) |
| Flipped a need tier | 0/0 |

Known blind spot: if an answer states the right figure and also a contradicting one, the text check passes it.

## Failures and flags

- **H07** run 1 [compare] "count of high need zips per county please": ok (matched via summarize_regions; states every value); warnings: Dropped citations not found in tool results: zip:county-summary.
  > Miami-Dade has 23 high-need ZIP codes, Palm Beach has 19, and Broward has 13, for 55 across the metro. "High need" means the top third of reliable ZIPs by the educational-need score, which combines the share of residents of Haitian ancestry, households without internet, and adults without a high sch

Scoring: "data" re-runs each tool call the agent made (tools are deterministic) and compares with the answer key, which `eval/ground_truth.py` computes independently in Python. "Text" checks that the written answer states the expected figure, ZIPs (in order for rankings), place, or count; ambiguous questions must also state their interpretation; out-of-scope questions must be declined and name what's missing.

Raw results: `eval/results/2026-12-10T21-36-02-177Z-claude-haiku-5-5-holdout.json`
