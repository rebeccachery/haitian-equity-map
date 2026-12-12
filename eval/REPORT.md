# Ask-the-map evaluation

Model **Claude Haiku 5.5** (`claude-haiku-5-5`) · 35 questions × 3 runs = 105 answers · 2026-12-09
Data snapshots: miami 2026-12-09, nyc 2026-12-09

| Metric | Result |
|---|---|
| **Correct** (right data and the written answer states it) | **96%** (101/105) |
| Right data retrieved (tool level) | 97% |
| Written answer states the result | 99% |
| Grounded (no unverified ZIPs or dropped citations) | 100% |
| Unsupported geography claims (e.g. "western ZIPs") | 0% |
| Server fixes: leaked markup repaired / answer sent back for a rewrite | 7% / 0% |
| Latency p50 / p95 | 3.7 s / 6.3 s |
| Cost | $0.1175 total · $0.0011 per question |

## By category

| Category | Questions | Correct | Data | Text |
|---|---|---|---|---|
| filter_rank | 8 | 88% | 88% | 100% |
| lookup | 9 | 96% | 100% | 96% |
| spatial | 6 | 100% | 100% | 100% |
| compound | 4 | 100% | 100% | 100% |
| compare | 4 | 100% | 100% | 100% |
| out_of_scope | 1 | 100% | 100% | 100% |
| ambiguous | 3 | 100% | 100% | 100% |

## Consistency across 3 runs

- Correct in 3/3 runs: 33 questions
- Correct in 2/3 runs: 1 questions
- Correct in 1/3 runs: 0 questions
- Correct in 0/3 runs: 1 questions

## Can the scorer catch wrong answers?

Each answer that passed was corrupted the way an LLM plausibly goes wrong, then re-scored. A corruption "caught" means the text check failed it.

| Corruption | Caught |
|---|---|
| Changed a key number | 32/32 (100%) |
| Dropped a ZIP from a list | 36/36 (100%) |
| Swapped two ranked ZIPs | 21/21 (100%) |
| Named the wrong place | 6/6 (100%) |
| Picked the wrong region | 12/12 (100%) |
| Flipped a need tier | 3/3 (100%) |

Known blind spot: if an answer states the right figure and also a contradicting one, the text check passes it.

## Failures and flags

- **G64** run 1 [filter_rank] "Which Brooklyn high schools have the best graduation rates?": data: no tool call produced the expected answer (find_places)
  > The Brooklyn schools with the highest graduation rates, from the top of the list of 110 Brooklyn schools with a rate on file, are: 1. Young Women's Leadership School of Brooklyn (11206): 100% 2. All City Leadership Secondary School (11237): 100% 3. Bedford Academy High School (11216): 98% 4. Millenn
- **G43** run 2 [lookup] "What's the Haitian ancestry share in 11249?": text: doesn't state 0.02289691807482713
  > ZIP 11249 is not reported on its own. It is combined with 11211 (Williamsburg, Brooklyn) in one record, and the Haitian-ancestry share for that combined area is under 1%: 15 residents of 65,511 reported Haitian ancestry. That puts it in the low tier for Haitian-ancestry share.
- **G64** run 2 [filter_rank] "Which Brooklyn high schools have the best graduation rates?": data: no tool call produced the expected answer (find_places)
  > The Brooklyn schools with the highest graduation rates (top 10 of 110 Brooklyn schools with graduation data, ranked by the graduation rate in the 2018–19 School Report Card) are: 1. Young Women's Leadership School of Brooklyn (11206): 100% 2. All City Leadership Secondary School (11237): 100% 3. Bed
- **G64** run 3 [filter_rank] "Which Brooklyn high schools have the best graduation rates?": data: no tool call produced the expected answer (find_places)
  > The Brooklyn schools with the highest graduation rates, from the 2018–19 School Report Card data, are led by two schools at 100%: Young Women's Leadership School of Brooklyn (11206) and All City Leadership Secondary School (11237). Next come Bedford Academy High School (11216), Millennium Brooklyn H

Scoring: "data" re-runs each tool call the agent made (tools are deterministic) and compares with the answer key, which `eval/ground_truth.py` computes independently in Python. "Text" checks that the written answer states the expected figure, ZIPs (in order for rankings), place, or count; ambiguous questions must also state their interpretation; out-of-scope questions must be declined and name what's missing.

Raw results: `eval/results/2026-12-09T19-47-37-853Z-claude-haiku-5-5.json`
