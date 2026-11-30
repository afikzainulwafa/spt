# TNKE master integration

## Source audit
The attached bridge supplies composite keys and reads areaHa from TNKEMaster.ATTACHMENT_DATA; it does not contain actual inventory or GeoJSON. Search repository for TNKEMaster, ATTACHMENT_DATA, tnkeStore and Map JSON/GeoJSON. Identify authoritative source, feature property mapping, actual productive area, duplicate keys and area mismatches. Do not overwrite source files.

## Adapter contract
Export a normalized JSON array from existing inventory, one object per actual TNKE block: `compositeKey`, `estate`, `divisi`, `blok`, `areaHa`, `productiveAreaHa` (if verified). The key must exactly equal estate + | + divisi + | + blok. `divisi` is the original label, e.g. DIVISI 1. Geometry remains in the existing map source and is joined by this key; no generated geometry. If source schemas disagree, stop and report.

Example export from the application's browser console after master is loaded (inspect actual schema first):
```js
const rows = Object.entries(window.TNKEMaster.ATTACHMENT_DATA).map(([compositeKey, v]) => {
  const [estate, divisi, blok] = compositeKey.split('|');
  return {compositeKey, estate, divisi, blok, areaHa: v.areaHa};
});
const a = document.createElement('a');
a.href = URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));
a.download = 'tnke_master_export.json'; a.click();
```
Add verified productiveAreaHa from the actual source if available. Do not assume its property name.

## Optional offline generator
`python generate_master_demo.py tnke_master_export.json --output generated_demo`
Requires explicit productive area. For a layout-only proxy, add `--allow-total-area-proxy`; output records and HTML then disclose proxy basis. Generator remaps demo records by matching original division numbers, retains provisional category examples solely for visual reference, and generates 24 monthly records per actual block using synthetic per-hectare curves. If a reference division is missing or source key is invalid, it stops rather than inventing a block. Actual app must map all 16 category definitions and adapt allocation to real divisions. Generated HTML is a read-only prototype, not a map integration. Production and coverage are distinct area concepts.

## Acceptance gates
- Every block FK matches one actual master composite key; count equals eligible inventory, no generated IDs or geometry.
- Areas match authoritative source; no fallback 25 ha; productive-area source documented.
- All Map, Dashboard, Problem Tagging, Action Plan, Production and sampling links resolve to actual block keys.
- Existing master, geometry and observation coverage remain unchanged.
- Test estate/division/block filters, including blockFilter forwarding issue.
- Record count, production rows and matrix totals derived dynamically; all problem and Action Plan totals reconcile.
- Demo and actual transaction stores never mix.
- Missing master/category/geometry dependencies surfaced before release.
