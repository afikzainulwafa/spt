> **Revision 2 — master-first:** Read `MASTER_INTEGRATION.md` and the mandatory section of `ANTIGRAVITY_PROMPT.md` first. Any synthetic block counts, areas, codes, divisions and fixed production row counts below describe the legacy offline layout fixture ONLY, not implementation requirements. Actual master inventory overrides them.

# Acceptance tests
Fixture expectations are checked by validate_dataset.py; application/browser tests must be run by Antigravity after implementation.

| ID | Test | Expected |
|---|---|---|
| 01 | Default September, all divisions | 42 findings, 4 without Action Plan, 10 handling, 28 completed |
| 02 | Dashboard open | 14/42 = 33.3% |
| 03 | Action Plan completion | 28/38 = 73.7% |
| 04 | Execution status | 4 scheduled, 6 in progress, 28 completed |
| 05 | Deadline | 6 safe, 3 due soon, 1 overdue |
| 06 | Division 2 | 11 findings, 4 open, 10 Action Plans, 7 completed |
| 07 | Other months | No fabricated findings; production remains available |
| 08 | Search/filter | Only matching records; summary remains global-filter scope |
| 09 | Problem detail | Linked plan matches unique problem ID |
| 10 | No plan | Authorized create action only; duplicate prevented |
| 11 | Realization | Latest cumulative update / target; different inventory/work units allowed |
| 12 | Historical cutoff | No future updates used |
| 13 | Sampling | 12 problem + 8 Action Plan, 17 suitable + 3 correction |
| 14 | Sampling independence | Correction does not auto-reopen unless approved rule |
| 15 | Monthly production | 109 ×24 = 2616 unique records |
| 16 | Production aggregate | Sum tonnes / summed area, not average ratios |
| 17 | Monthly YPH | Monthly tonnes / area; correct unit |
| 18 | Rolling YPH | Trailing 12 months / area; correct unit, incomplete N/A |
| 19 | Percentage | Actual/projection divided by potential; gap in percentage points |
| 20 | Unit toggle | Chart, KPI and table consistent |
| 21 | Matrix | Counts sum to selected blocks; cell drill-down matches count |
| 22 | Block detail | Linked problems match block and cohort |
| 23 | Naming | No AP abbreviation or BCCR user-facing; Production Matrix |
| 24 | Regression | Existing routes, dashboard four cards, filters, permissions preserved |
| 25 | Responsive | No page-level horizontal overflow at desktop; tables scroll locally |
| 26 | Empty/zero | No NaN, Infinity or misleading zero percentages |
| 27 | Demo separation | Synthetic data and placeholders visibly labeled, no production overwrite |
| 28 | Master mapping | Actual 16 categories, geometry and official threshold retained |
