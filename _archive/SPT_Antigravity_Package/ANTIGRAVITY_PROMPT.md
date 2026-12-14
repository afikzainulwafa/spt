# Smart Problem Tagging — Dashboard Simplification & Enhancement

Refine the existing application at https://smartproblemtagging.vercel.app/ using its current repository, technology stack, components, business logic and design system. Use `SPT_Dashboard_Prototype.html` as the primary visual and interaction reference and `references/` as the existing-screen baseline. Do not replace the application with the standalone HTML. Inspect the existing implementation before editing; preserve all functionality outside the dashboard.

## 1. General layout
- Preserve Sinarmas red sidebar, corporate identity, typography, icons, header, global Estate / Divisi / Periode filters, observation cycle information and configuration.
- Exactly four interactive summary cards: Progress Observasi, Problem Terbuka, Action Plan, Produksi. The active card is highlighted and switches the contextual content below, without page navigation.
- Two levels only: KPI cards and contextual content. Remove nested dashboard tabs. Do not add sidebar menus.
- Maintain compact, readable desktop layouts at 1366×768 and 1920×1080. Avoid unnecessary scrolling, duplicate indicators, oversized containers and long methodology notes. Use Indonesian wording, compact legends and tooltips. Preserve teal/red/blue/green module colors.

## 2. Observasi
Summary card: unique coverage percentage, observed area / total area, target marker, evaluation target and deviation. Reference: 449.7 / 854.0 ha = 52.7%; illustrative target 60% = 512.4 ha; shortfall 62.7 ha. Use the real configured target, not the illustrative value.

Exactly two containers side by side (roughly 40:60):
- Left: retain Cakupan per Kegiatan donut, with total activity coverage, existing activity names, coverage and percentages. Reference: IPD Panen 234.8 ha, Pengancakan 153.7 ha, Blok Checklist 136.6 ha, Inspeksi Upkeep 102.5 ha, Inspeksi Pemupukan 70.0 ha; sum 697.6 ha. Activity areas may overlap; do not confuse their sum with unique coverage.
- Right: replace division comparison with weekly cumulative Target vs Realisasi line chart. Actual stops at evaluation cutoff; show future required completion trajectory as a dashed line, clearly labeled as required trajectory, not a forecast. Show compact required daily rate, remaining area and operational days below (404.3 ha / 17 days = 23.8 ha/day, illustrative).

Remove Kegiatan & Divisi, Target & Realisasi, Aktivitas Harian sub-tabs, weekly schedule table, division comparison table, repetitive target cards and detailed daily records from dashboard only. Preserve underlying data and functionality.

## 3. Problem Terbuka
Summary card: open problems / total findings × 100%; example 33.3%, subtitle “14 / 42 temuan terbuka”.

Exactly two main containers:
1. Status Penyelesaian Problem: donut with three mutually exclusive states: Belum ada Action Plan (red, 4), Ada Action Plan, belum selesai (amber, 10), Ada Action Plan, selesai (green, 28). Center total 42, legend counts and percentages. Red + amber = 14 open problems.
2. Distribusi Kategori Problem: two side-by-side visualizations. Left: donut of tagging counts by category, total in center, category/count/percentage legend. Right: preserve existing Proporsi Masalah visualization and its actual calculation methodology, units, filters and category definitions; do not replace it with placeholder percentages from HTML. Preserve all 16 existing problem categories, using the current source of truth; optional Lainnya grouping must expose underlying categories. Consistent colors across charts when applicable. Do not combine incompatible physical units.

Remove Tren Temuan, nested tabs, redundant summary cards and dashboard division heatmap. Do not reintroduce Problem Covered as a separate metric.

## 4. Action Plan
Summary card: completed AP / total AP × 100%; example 73.7%, “28 / 38 action plan selesai”, compact 1 overdue indicator. Do not repeat problems without AP here.

- Execution Pipeline: exactly Dijadwalkan → Dikerjakan → Selesai, example 4 / 6 / 28. Remove Ditugaskan as stage; PIC and assignment remain attributes. Display counts and proportions in one compact horizontal pipeline, not a duplicate status chart. Map legacy statuses according to actual workflow; do not silently lose records. If an existing assigned record has no schedule, flag the migration issue for review.
- Status Deadline beside pipeline: active AP only; example Aman (>7 days) 6, Jatuh tempo (0–7 days) 3, Overdue 1. Deadline status is independent of execution stage. Missing deadlines must be identified rather than silently treated as safe. Confirm existing deadline policy before changing it.
- Action Plan Membutuhkan Perhatian: merge priority, overdue and approaching-deadline lists. Maximum five records by default, overdue first, then soonest deadlines. Columns Action Plan, Blok, PIC, Progress, Deadline Status. Link to existing full Action Plan page.

Remove redundant execution summaries, detailed division breakdowns, extra cards and nested tabs. Keep Quality Sampling functionality in detailed Action Plan page, not dashboard.

## 5. Produksi
Summary card: YPH Aktual relative to monthly Potensi (example 79.5%); Proyeksi 89.1%; Potensi 100% benchmark.

- Aktual, Proyeksi & Potensi: grouped monthly chart; actual YPH and corresponding percentages in tooltips where available. No daily or weekly production progress. Use existing projection model and monthly period semantics; historical projections must be actual stored snapshots if available, not invented.
- Perbandingan Produksi beside chart: estate-level filter shows divisions, selected division shows its blocks. Compact horizontal bars comparing actual/projection against potential. Avoid duplicate tables.
- Blok Membutuhkan Perhatian: maximum five blocks ranked by largest projected gap to monthly potential; columns Blok, YPH Aktual, Proyeksi, Gap terhadap Potensi, Problem Aktif. Link to existing detail where available. Active problems are context, not proof of causality.

Remove nested tabs, repetitive production KPIs, separate highest projection/largest gap indicators, duplicate comparisons, action plan statistics and daily/weekly production views from dashboard.

## 6. Data consistency — mandatory
Use a shared filtered dataset and derived selectors/aggregation functions. No independently hardcoded chart, KPI, table or tooltip values. One problem can have at most one AP. Reference fixture: 42 findings, 4 without AP, 10 with incomplete AP, 28 with completed AP; 38 APs = 4 scheduled + 6 in progress + 28 completed; 10 active = 6 safe + 3 due soon + 1 overdue.

- Total findings = without AP + incomplete AP + completed AP.
- Open problems = without AP + incomplete AP.
- Total AP = incomplete AP + completed AP = scheduled + in progress + completed.
- Active AP = scheduled + in progress. Active deadline buckets must reconcile, including explicit unknown deadline handling if needed.
- Open % = open / findings; AP completion % = completed / total AP.
- The example assumes completed AP closes its problem. Verify existing closure/verification semantics before implementation; if independent verification exists, report the conflict and use the approved business rule rather than silently changing it.
- Use identical Estate/Divisi/Periode and cutoff context across relevant components. Explicitly preserve the existing period/cohort rules for historical findings and APs.
- Unique coverage = union of observed areas within scope / eligible area. Calculate target, deviations and weekly milestones from one configured target schedule. Required daily rate = remaining unique area / remaining operational days, handling zero days.
- Monthly production: use the same units and period for actual, projection and potential. Aggregate underlying production and eligible area (or the existing approved weighting basis), never average percentages unweighted. Projected gap in percentage points = 100 − projection achievement %, with positive shortfall convention and consistent labels.
- Handle empty data, missing values, zero denominators, and unavailable forecasts without NaN, fabricated zeros or misleading percentages.

## 7. Deliverables and verification
Implement in existing repository, reuse existing components, and report changed files, assumptions, any migration blockers and tests performed. Use `ACCEPTANCE_TESTS.md` and `reference_fixture.json` for verification. Preserve existing routes, APIs, authorization and unrelated functionality. Do not present the prototype as production-ready or deploy without authorization.
