# Acceptance and regression checklist

| ID | Test | Expected |
|---|---|---|
| UI01 | Open dashboard at 1366×768 and 1920×1080 | Four aligned KPI cards, readable compact layout, no unintended horizontal overflow |
| UI02 | Click each KPI card | Corresponding content switches in place; selected state visible; no nested tabs |
| UI03 | Inspect Observasi | Two main containers only; activity donut and weekly cumulative chart |
| UI04 | Inspect Problem | Two main containers; status donut and paired tagging/proportion charts; no Tren Temuan |
| UI05 | Inspect AP | Exactly three execution stages; deadline status independent; one attention list |
| UI06 | Inspect Produksi | Monthly chart, scope-aware comparison, one attention list |
| DATA01 | Load reference fixture | 42 total, 14 open (33.3%), 38 AP, 28 completed (73.7%) |
| DATA02 | Complete one active AP | Under example closure rule: open 13/42 (31.0%); completed 29/38 (76.3%); active 9; relevant deadline bucket decrements |
| DATA03 | Create AP for one problem without AP | Open remains 14; without AP becomes 3; total AP 39; active 11; completed remains 28 |
| DATA04 | Check pipeline/deadline totals | 4+6+28=38; 6+3+1=10 active; no double counting |
| DATA05 | Check tagging distribution | Sum of all category counts equals total findings in scope; Lainnya expands to real categories |
| DATA06 | Filter estate/division/period | All relevant cards/charts/tables update consistently; no stale cross-scope numbers |
| DATA07 | Observation fixture | 449.7/854=52.7%; target 512.4 ha; shortfall 62.7 ha; remaining 404.3 ha; required rate 23.8 ha/day |
| DATA08 | Overlapping activity coverage | Activity sum 697.6 ha does not replace unique area 449.7 ha |
| DATA09 | Weekly cutoff | Actual stops at cutoff; future required trajectory clearly distinguished; targets reconcile |
| DATA10 | Production | Same monthly basis; 89.1% projection yields 10.9 percentage-point shortfall; aggregate with approved weighting |
| EDGE01 | Empty dataset/zero denominator | Meaningful empty state, no NaN or infinity |
| EDGE02 | Missing deadline or forecast | Explicit unknown/unavailable state, not falsely safe or zero |
| EDGE03 | Completed AP with separate verification | Approved closure rule respected; discrepancies explicitly resolved |
| REG01 | Open existing sidebar pages, maps and sampling | Existing functionality and permissions preserved |
| REG02 | Compare existing Proporsi Masalah | Same methodology, units and category definitions; no placeholder production values |

Record pass/fail, actual results, changed files and unresolved issues. These are proposed tests, not a report of tests already executed.
