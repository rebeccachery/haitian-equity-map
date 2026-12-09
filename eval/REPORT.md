# Ask-the-map evaluation

Model **Claude Haiku 5.5** (`claude-haiku-5-5`) · 33 questions × 3 runs = 99 answers · 2026-12-09
Data snapshots: miami 2026-12-09, nyc 2026-12-09

| Metric | Result |
|---|---|
| **Correct** (right data and the written answer states it) | **96%** (95/99) |
| Right data retrieved (tool level) | 96% |
| Written answer states the result | 97% |
| Grounded (no unverified ZIPs or dropped citations) | 99% |
| Unsupported geography claims (e.g. "western ZIPs") | 0% |
| Server fixes: leaked markup repaired / answer sent back for a rewrite | 9% / 0% |
| Latency p50 / p95 | 4.2 s / 8.1 s |
| Cost | $0.1091 total · $0.0011 per question |

## By category

| Category | Questions | Correct | Data | Text |
|---|---|---|---|---|
| filter_rank | 8 | 88% | 88% | 88% |
| lookup | 7 | 95% | 95% | 100% |
| spatial | 6 | 100% | 100% | 100% |
| compound | 4 | 100% | 100% | 100% |
| compare | 4 | 100% | 100% | 100% |
| out_of_scope | 1 | 100% | 100% | 100% |
| ambiguous | 3 | 100% | 100% | 100% |

## Consistency across 3 runs

- Correct in 3/3 runs: 31 questions
- Correct in 2/3 runs: 1 questions
- Correct in 1/3 runs: 0 questions
- Correct in 0/3 runs: 1 questions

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
  > Of the 110 Brooklyn schools with a graduation rate on record (mostly high schools), the top 10 by graduation rate are: 1. Young Women's Leadership School of Brooklyn (11206): 100% 2. All City Leadership Secondary School (11237): 100% 3. Bedford Academy High School (11216): 98% 4. Millennium Brooklyn
- **G28** run 2 [spatial] "What's the closest library to 11236?": ok (matched via find_places; names the place); warnings: Dropped citations not found in tool results: zip:11236.
  > The closest library to ZIP 11236 (Brooklyn) is Jamaica Bay, at 9727 Seaview Avenue, which is inside that ZIP, so its distance is 0.0 miles.
- **G64** run 2 [filter_rank] "Which Brooklyn high schools have the best graduation rates?": data: no tool call produced the expected answer (find_places, describe_data)
  > Ranked by the 2018–19 four-year graduation rate, the top Brooklyn schools are: 1. Young Women's Leadership School of Brooklyn, 11206: 100% 2. All City Leadership Secondary School, 11237: 100% 3. Bedford Academy High School, 11216: 98% 4. Millennium Brooklyn High School, 11215: 98% 5. Brooklyn Techni
- **G64** run 3 [filter_rank] "Which Brooklyn high schools have the best graduation rates?": data: no tool call produced the expected answer (find_places)
  > Of the 110 Brooklyn schools with a graduation rate on file, these 10 have the highest. Listed from highest to lowest: - Young Women's Leadership School of Brooklyn (ZIP 11206): 100% - All City Leadership Secondary School (ZIP 11237): 100% - Bedford Academy High School (ZIP 11216): 98% - Millennium B
- **G65** run 3 [lookup] "Are there any after-school tutoring programs in Queens?": data: status out_of_scope
  > The map does not record which programs offer tutoring, so I can't confirm any after-school tutoring programs in Queens. A search for "tutor" in program names found none. The closest thing in the data is the set of 678 Queens program sites from city-funded youth and adult programs, which include afte

Scoring: "data" re-runs each tool call the agent made (tools are deterministic) and compares with the answer key, which `eval/ground_truth.py` computes independently in Python. "Text" checks that the written answer states the expected figure, ZIPs (in order for rankings), place, or count; ambiguous questions must also state their interpretation; out-of-scope questions must be declined and name what's missing.

Raw results: `eval/results/2026-12-09T04-35-53-743Z-claude-haiku-5-5.json`
