# Ask-the-map evaluation

Model **Claude Haiku 5.5** (`claude-haiku-5-5`) · 33 questions × 3 runs = 99 answers · 2026-12-09
Data snapshots: miami 2026-12-09, nyc 2026-12-09

| Metric | Result |
|---|---|
| **Correct** (right data and the written answer states it) | **99%** (98/99) |
| Right data retrieved (tool level) | 99% |
| Written answer states the result | 100% |
| Grounded (no unverified ZIPs or dropped citations) | 100% |
| Unsupported geography claims (e.g. "western ZIPs") | 0% |
| Server fixes: leaked markup repaired / answer sent back for a rewrite | 10% / 0% |
| Latency p50 / p95 | 4.3 s / 6.8 s |
| Cost | $0.1069 total · $0.0011 per question |

## By category

| Category | Questions | Correct | Data | Text |
|---|---|---|---|---|
| filter_rank | 8 | 96% | 96% | 100% |
| lookup | 7 | 100% | 100% | 100% |
| spatial | 6 | 100% | 100% | 100% |
| compound | 4 | 100% | 100% | 100% |
| compare | 4 | 100% | 100% | 100% |
| out_of_scope | 1 | 100% | 100% | 100% |
| ambiguous | 3 | 100% | 100% | 100% |

## Consistency across 3 runs

- Correct in 3/3 runs: 32 questions
- Correct in 2/3 runs: 1 questions
- Correct in 1/3 runs: 0 questions
- Correct in 0/3 runs: 0 questions

## Can the scorer catch wrong answers?

Each answer that passed was corrupted the way an LLM plausibly goes wrong, then re-scored. A corruption "caught" means the text check failed it.

| Corruption | Caught |
|---|---|
| Changed a key number | 27/27 (100%) |
| Dropped a ZIP from a list | 36/36 (100%) |
| Swapped two ranked ZIPs | 21/21 (100%) |
| Named the wrong place | 6/6 (100%) |
| Picked the wrong region | 12/12 (100%) |
| Flipped a need tier | 3/3 (100%) |

Known blind spot: if an answer states the right figure and also a contradicting one, the text check passes it.

## Failures and flags

- **G64** run 1 [filter_rank] "Which Brooklyn high schools have the best graduation rates?": data: no tool call produced the expected answer (find_places)
  > The top Brooklyn high schools by graduation rate are below. I'm listing the top 10 of 110 Brooklyn schools with a graduation rate on file, ranked from highest to lowest. The figures come from the 2018–19 School Report Card dataset. 1. Young Women's Leadership School of Brooklyn (11206): 100% 2. All 

Scoring: "data" re-runs each tool call the agent made (tools are deterministic) and compares with the answer key, which `eval/ground_truth.py` computes independently in Python. "Text" checks that the written answer states the expected figure, ZIPs (in order for rankings), place, or count; ambiguous questions must also state their interpretation; out-of-scope questions must be declined and name what's missing.

Raw results: `eval/results/2026-12-09T04-42-10-185Z-claude-haiku-5-5.json`
