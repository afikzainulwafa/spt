> **Revision 2 — master-first:** Read `MASTER_INTEGRATION.md` and the mandatory section of `ANTIGRAVITY_PROMPT.md` first. Any synthetic block counts, areas, codes, divisions and fixed production row counts below describe the legacy offline layout fixture ONLY, not implementation requirements. Actual master inventory overrides them.

# Data dictionary
All records synthetic; TNKE label is a demo reference, not actual estate data.

- blocks: id (synthetic unique), division, estate, area_ha (productive area assumption), synthetic.
- categories: id, name, unit (inventory), action (example), action_unit, provisional. C06–C16 are unmapped; map using real master before creating records.
- problems: id, block_id FK, category_id FK, volume, unit, severity (illustrative), identified ISO date, note, reporter. Status derived from related Action Plan, not stored independently.
- action_plans: id, problem_id unique FK, action, target, actual (snapshot), unit, status (snapshot), pic, start, deadline, completed nullable ISO date. Actual and historical status derived from updates by cutoff.
- updates: action_id FK, date, actual cumulative volume, event. No summing cumulative updates.
- documentation: action_id FK, stage, placeholder; no real photo.
- sampling: id, type Problem or Action Plan, record_id FK to type, date, reviewer, result. Unique events in fixture.
- production: block_id FK, month YYYY-MM, actual_t, projection_t, potential_t (tonnes of monthly production). Composite key block_id + month. Period October 2024–September 2026. Projection is stored monthly scenario snapshot. YPH and percentages derived, not separately stored.
- dataset.json: consolidated arrays plus as_of and estate. Individual entity files are same records, not independent data sources.
