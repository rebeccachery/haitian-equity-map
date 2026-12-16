# Ask-the-map evaluation

Model **Claude Haiku 5.5** (`claude-haiku-5-5`) · 68 questions × 3 runs = 204 answers · 2026-12-14
Data snapshots: miami 2026-12-09, nyc 2026-12-09

| Metric | Result |
|---|---|
| **Correct** (right data and the written answer states it) | **100%** (204/204) |
| Right data retrieved (tool level) | 100% |
| Written answer states the result | 100% |
| Grounded (no unverified ZIPs or dropped citations) | 100% |
| Unsupported geography claims (e.g. "western ZIPs") | 0% |
| Server fixes: leaked markup repaired / answer sent back for a rewrite | 10% / 0% |
| Latency p50 / p95 | 3.7 s / 6.6 s |
| Cost | $0.2374 total · $0.0012 per question |

## By metro

A combined score can hide a city that's actually behind, so each metro is also broken out on its own.

| Metro | Questions | Correct | Data | Text |
|---|---|---|---|---|
| miami | 33 | 100% | 100% | 100% |
| nyc | 35 | 100% | 100% | 100% |

## By category

| Category | Questions | Correct | Data | Text |
|---|---|---|---|---|
| lookup | 16 | 100% | 100% | 100% |
| filter_rank | 14 | 100% | 100% | 100% |
| spatial | 13 | 100% | 100% | 100% |
| compound | 9 | 100% | 100% | 100% |
| compare | 7 | 100% | 100% | 100% |
| ambiguous | 6 | 100% | 100% | 100% |
| out_of_scope | 3 | 100% | 100% | 100% |

## Consistency across 3 runs

- Correct in 3/3 runs: 68 questions
- Correct in 2/3 runs: 0 questions
- Correct in 1/3 runs: 0 questions
- Correct in 0/3 runs: 0 questions

## Can the scorer catch wrong answers?

Each answer that passed was corrupted the way an LLM plausibly goes wrong, then re-scored. A corruption "caught" means the text check failed it.

| Corruption | Caught |
|---|---|
| Changed a key number | 63/66 (95%) |
| Dropped a ZIP from a list | 69/69 (100%) |
| Swapped two ranked ZIPs | 30/30 (100%) |
| Named the wrong place | 15/15 (100%) |
| Picked the wrong region | 15/15 (100%) |
| Flipped a need tier | 9/9 (100%) |

Known blind spot: if an answer states the right figure and also a contradicting one, the text check passes it.

## Failures and flags

None.

Scoring: "data" re-runs each tool call the agent made (tools are deterministic) and compares with the answer key, which `eval/ground_truth.py` computes independently in Python. "Text" checks that the written answer states the expected figure, ZIPs (in order for rankings), place, or count; ambiguous questions must also state their interpretation; out-of-scope questions must be declined and name what's missing.

Raw results: `eval/results/2026-12-14T22-21-08-405Z-claude-haiku-5-5.json`
