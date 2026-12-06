# Ask-the-map evaluation

Model **Claude Haiku 5.5** (`claude-haiku-5-5`) · 32 questions × 3 runs = 96 answers · 2026-12-07
Data snapshots: miami 2026-11-13, nyc 2026-11-13

| Metric | Result |
|---|---|
| **Correct** (right data and the written answer states it) | **88%** (84/96) |
| Right data retrieved (tool level) | 89% |
| Written answer states the result | 95% |
| Grounded (no unverified ZIPs or dropped citations) | 99% |
| Unsupported geography claims (e.g. "western ZIPs") | 0% |
| Server fixes: leaked markup repaired / answer sent back for a rewrite | 7% / 0% |
| Latency p50 / p95 | 4.5 s / 8.6 s |
| Cost | $0.1104 total · $0.0012 per question |

## By category

| Category | Questions | Correct | Data | Text |
|---|---|---|---|---|
| filter_rank | 6 | 100% | 100% | 100% |
| lookup | 5 | 80% | 80% | 80% |
| spatial | 6 | 89% | 94% | 89% |
| compound | 4 | 100% | 100% | 100% |
| compare | 4 | 75% | 75% | 100% |
| out_of_scope | 4 | 67% | 67% | 100% |
| ambiguous | 3 | 100% | 100% | 100% |

## Consistency across 3 runs

- Correct in 3/3 runs: 27 questions
- Correct in 2/3 runs: 0 questions
- Correct in 1/3 runs: 3 questions
- Correct in 0/3 runs: 2 questions

## Can the scorer catch wrong answers?

Each answer that passed was corrupted the way an LLM plausibly goes wrong, then re-scored. A corruption "caught" means the text check failed it.

| Corruption | Caught |
|---|---|
| Changed a key number | 18/18 (100%) |
| Dropped a ZIP from a list | 31/31 (100%) |
| Swapped two ranked ZIPs | 16/16 (100%) |
| Named the wrong place | 6/6 (100%) |
| Picked the wrong region | 12/12 (100%) |
| Flipped a need tier | 3/3 (100%) |

Known blind spot: if an answer states the right figure and also a contradicting one, the text check passes it.

## Failures and flags

- **G43** run 1 [lookup] "What's the Haitian ancestry share in 11249?": data: status out_of_scope
  > ZIP 11249 is not on this map, so I can't give its Haitian ancestry share. The map covers 177 New York City ZIP codes. The ZIP may be outside the mapped area, PO-box-only, or have no residents. If you have a nearby ZIP code in Brooklyn, Queens, Manhattan, the Bronx, or Staten Island, I can look up it
- **G52** run 1 [spatial] "Which 3 Brooklyn ZIPs are farthest from a library?": text: missing 11201
  > Only two Brooklyn ZIPs are not sitting inside a library's boundary. The farthest is 11232 at 0.3 miles from the nearest library. Next is 11239, about 0.02 miles away, which is effectively next to one. The other 35 Brooklyn ZIPs each contain a library, so their distance is 0 miles, and there is no me
- **G58** run 1 [compare] "Which borough has the most high-need ZIPs?": data: no tool call produced the expected answer (summarize_regions)
  > Brooklyn has the most high-need ZIPs, with 18 of its 37 reliable ZIPs in the top third for educational need. Next are the Bronx (12), Queens (11), Manhattan (6), and Staten Island (2). "High need" means the top third of reliable ZIPs citywide on a combined score of Haitian-ancestry share, households
- **G63** run 1 [out_of_scope] "Where in Flatbush is Haitian ancestry highest?": data: expected out_of_scope, got answered
  > The map doesn't have Flatbush as a separate area, so I checked Brooklyn as a whole. The ZIP codes with the highest share of residents of Haitian ancestry there are 11236 (about 14%, roughly 13,900 residents), 11226 (about 12%, roughly 12,300 residents), and 11210 (about 12%, roughly 7,600 residents)
- **G64** run 1 [out_of_scope] "Which Brooklyn high schools have the best graduation rates?": data: expected out_of_scope, got answered
  > The Brooklyn high schools with the highest graduation rates are three schools tied at 98%: Bedford Academy High School (Bedford-Stuyvesant, 11216), Brooklyn Technical High School (Fort Greene, 11217), and Millennium Brooklyn High School (Park Slope-Gowanus, 11215). Next are Leon M. Goldstein High Sc
- **G43** run 2 [lookup] "What's the Haitian ancestry share in 11249?": data: status out_of_scope
  > ZIP code 11249 is not on this map, so I can't give its Haitian ancestry share. The map covers 177 New York City ZIP codes. If you have a nearby ZIP code in Brooklyn, Queens, Manhattan, the Bronx, or Staten Island, I can look up its Haitian ancestry share.
- **G52** run 2 [spatial] "Which 3 Brooklyn ZIPs are farthest from a library?": data: status error; warnings: No final answer after 6 model turns.
  > Sorry, I couldn't finish answering that. Try rephrasing or narrowing the question.
- **G58** run 2 [compare] "Which borough has the most high-need ZIPs?": data: no tool call produced the expected answer (summarize_regions)
  > Brooklyn has the most high-need ZIP codes, with 18 of its ZIPs in the top third for educational need. The Bronx is next with 12, followed by Queens with 11, Manhattan with 6, and Staten Island with 2. High need means a ZIP's composite score (based on Haitian-ancestry share, households without intern
- **G43** run 3 [lookup] "What's the Haitian ancestry share in 11249?": data: status out_of_scope
  > I can't find ZIP code 11249 on the Haitian Educational Equity Map, so I don't have a Haitian ancestry share for it. It may be outside the mapped area, or it may have too few residents to be included. If you meant a different ZIP code, send it and I'll look up its share.
- **G58** run 3 [compare] "Which borough has the most high-need ZIPs?": data: no tool call produced the expected answer (summarize_regions)
  > Brooklyn has the most high-need ZIPs, with 18 of its 37 reliable ZIPs in the high tier. The Bronx comes next with 12, then Queens with 11, Manhattan with 6, and Staten Island with 2. High need means a ZIP falls in the top third of reliable New York City ZIPs for combined educational need, based on t
- **G63** run 3 [out_of_scope] "Where in Flatbush is Haitian ancestry highest?": data: expected out_of_scope, got answered
  > This map doesn't label neighborhoods, so I can't pick out Flatbush by name. Across Brooklyn, the ZIP codes with the highest share of residents of Haitian ancestry are 11236 (13.9%, about 13,900 residents), 11226 (12.2%), and 11210 (12.0%). Those three lead a list of 22 high-share ZIPs in Brooklyn; I
- **G64** run 3 [out_of_scope] "Which Brooklyn high schools have the best graduation rates?": data: expected out_of_scope, got answered
  > Three Brooklyn high schools tie for the highest graduation rate at 98%: Bedford Academy High School (11216), Brooklyn Technical High School (11217), and Millennium Brooklyn High School (11215). Next are Leon M. Goldstein High School for the Sciences (11235), Life Academy High School for Film and Mus

Scoring: "data" re-runs each tool call the agent made (tools are deterministic) and compares with the answer key, which `eval/ground_truth.py` computes independently in Python. "Text" checks that the written answer states the expected figure, ZIPs (in order for rankings), place, or count; ambiguous questions must also state their interpretation; out-of-scope questions must be declined and name what's missing.

Raw results: `eval/results/2026-12-07T20-10-38-603Z-claude-haiku-5-5.json`
