(function (root) {
  "use strict";

  var EVAL_CUTOFF = "2026-09-30";
  var DUE_SOON_END = "2026-10-07"; // > 7 days after 2026-09-30 is Safe

  // Canonical 16 categories metadata (aligned with SPT_PROBLEM_MASTER_CONFIG)
  var CATEGORY_META = {
    banjir: { name: "Areal Banjir / Tergenang", color: "#2563EB" },
    hpt: { name: "HPT", color: "#8B5CF6" },
    jalan_rusak: { name: "Jalan Rusak", color: "#EA580C" },
    jembatan: { name: "Jembatan / Box Culvert", color: "#0D9488" },
    pasar_pikul: { name: "Pasar Pikul Semak", color: "#0284C7" },
    titi_panen: { name: "Titi Panen Kurang / Rusak", color: "#D97706" },
    gorong_gorong: { name: "Gorong-gorong", color: "#059669" },
    piringan_semak: { name: "Piringan Semak", color: "#65A30D" },
    defisiensi_hara: { name: "Defisiensi Hara", color: "#CA8A04" },
    gawangan_semak: { name: "Gawangan Semak", color: "#16A34A" },
    pruning_tunas: { name: "Pruning / Tunas", color: "#4F46E5" },
    tph_rusak: { name: "TPH Semak / Rusak", color: "#DC2626" },
    sisipan: { name: "Pokok Kosong / Sisipan", color: "#9333EA" },
    pokok_abnormal: { name: "Pokok Abnormal", color: "#BE123C" },
    akses_sulit: { name: "Akses Teras / Pasar Pikul", color: "#B45309" },
    gulma_berkayu: { name: "Gulma Berkayu / Pisang", color: "#0F766E" }
  };

  function buildInitialDataset() {
    var problems = [];
    var actionPlans = [];
    var pSeq = 1;
    var apSeq = 1;

    function addItem(opts) {
      var pId = "PRB-" + String(pSeq++).padStart(3, "0");
      var apId = null;
      if (opts.stage) {
        apId = "AP-" + String(apSeq++).padStart(3, "0");
        actionPlans.push({
          id: apId,
          problemId: pId,
          action: opts.action || ("Tindak Lanjut " + (CATEGORY_META[opts.cat] ? CATEGORY_META[opts.cat].name : opts.cat)),
          estate: opts.estate || "TNKE",
          division: opts.division,
          block: opts.block,
          pic: opts.pic || "Asisten Divisi",
          progress: opts.stage === "completed" ? 100 : (opts.progress != null ? opts.progress : (opts.stage === "scheduled" ? 0 : 45)),
          stage: opts.stage, // 'scheduled' | 'in_progress' | 'completed'
          targetDate: opts.targetDate !== undefined ? opts.targetDate : "2026-10-15",
          priority: opts.priority || "P2",
          period: opts.period || "September 2026"
        });
      }
      problems.push({
        id: pId,
        estate: opts.estate || "TNKE",
        division: opts.division,
        block: opts.block,
        categoryKey: opts.cat,
        categoryName: CATEGORY_META[opts.cat] ? CATEGORY_META[opts.cat].name : opts.cat,
        period: opts.period || "September 2026",
        actionPlanId: apId,
        status: opts.stage === "completed" ? "resolved" : "open"
      });
    }

    // =========================================================================
    // DIVISI 2 (42 findings: 4 without AP, 10 active [4 scheduled, 6 in_progress], 28 completed)
    // Active deadlines: 6 safe (>7d), 3 due_soon (<=7d), 1 overdue
    // Categories: banjir 12, hpt 9, jalan_rusak 7, jembatan 5, others 9 (pasar_pikul 3, titi_panen 2, gorong_gorong 2, piringan_semak 1, defisiensi_hara 1)
    // =========================================================================
    var div2Specs = [
      // 4 without AP (open)
      { cat: "banjir", block: "F-60", stage: null },
      { cat: "jalan_rusak", block: "F-60", stage: null },
      { cat: "hpt", block: "H-49", stage: null },
      { cat: "pasar_pikul", block: "E-32", stage: null },

      // 10 active APs (4 scheduled, 6 in_progress; deadlines: 1 overdue, 3 due_soon, 6 safe)
      { cat: "jembatan", block: "F-60", stage: "in_progress", progress: 0, targetDate: "2026-09-28", action: "Perbaikan Jembatan", pic: "Mandor A", priority: "P1" }, // Overdue 2 hari
      { cat: "banjir", block: "H-49", stage: "in_progress", progress: 45, targetDate: "2026-10-03", action: "Cuci Parit Kolektor", pic: "Mandor B", priority: "P1" }, // Due 3 hari
      { cat: "hpt", block: "C-14", stage: "in_progress", progress: 30, targetDate: "2026-10-05", action: "Pengendalian HPT", pic: "Mandor C", priority: "P2" }, // Due 5 hari
      { cat: "jalan_rusak", block: "E-32", stage: "in_progress", progress: 60, targetDate: "2026-10-07", action: "Perbaikan Jalan & Sirtu", pic: "Mandor D", priority: "P2" }, // Due 7 hari
      { cat: "titi_panen", block: "F-59", stage: "in_progress", progress: 50, targetDate: "2026-10-12", action: "Penambahan Titi Panen", pic: "Mandor A", priority: "P2" }, // Safe
      { cat: "gorong_gorong", block: "F-58", stage: "in_progress", progress: 70, targetDate: "2026-10-14", action: "Pembersihan Gorong-gorong", pic: "Mandor B", priority: "P2" }, // Safe
      { cat: "banjir", block: "F-61", stage: "scheduled", progress: 0, targetDate: "2026-10-15", action: "Individual Bund / Tanggul", pic: "Asisten Div 2", priority: "P2" }, // Safe
      { cat: "hpt", block: "F-62", stage: "scheduled", progress: 0, targetDate: "2026-10-16", action: "Aplikasi Chemist HPT", pic: "Asisten Div 2", priority: "P2" }, // Safe
      { cat: "jalan_rusak", block: "F-63", stage: "scheduled", progress: 0, targetDate: "2026-10-18", action: "Grading Jalan Produksi", pic: "Mandor D", priority: "P3" }, // Safe
      { cat: "pasar_pikul", block: "F-64", stage: "scheduled", progress: 0, targetDate: "2026-10-19", action: "Semprot Pasar Pikul", pic: "Mandor C", priority: "P3" } // Safe
    ];

    // 28 completed APs in DIVISI 2 matching exact remaining category counts:
    // banjir: 12 - 3 = 9; hpt: 9 - 3 = 6; jalan_rusak: 7 - 3 = 4; jembatan: 5 - 1 = 4;
    // pasar_pikul: 3 - 2 = 1; titi_panen: 2 - 1 = 1; gorong_gorong: 2 - 1 = 1; piringan_semak: 1; defisiensi_hara: 1
    var div2CompletedCats = [
      "banjir", "banjir", "banjir", "banjir", "banjir", "banjir", "banjir", "banjir", "banjir",
      "hpt", "hpt", "hpt", "hpt", "hpt", "hpt",
      "jalan_rusak", "jalan_rusak", "jalan_rusak", "jalan_rusak",
      "jembatan", "jembatan", "jembatan", "jembatan",
      "pasar_pikul", "titi_panen", "gorong_gorong", "piringan_semak", "defisiensi_hara"
    ];
    var div2Blocks = ["F-58", "F-59", "F-60", "F-61", "F-62", "F-63", "F-64"];
    div2Specs.forEach(function (s) {
      addItem({ division: "DIVISI 2", block: s.block, cat: s.cat, stage: s.stage, progress: s.progress, targetDate: s.targetDate, action: s.action, pic: s.pic, priority: s.priority });
    });
    div2CompletedCats.forEach(function (cat, idx) {
      addItem({ division: "DIVISI 2", block: div2Blocks[idx % div2Blocks.length], cat: cat, stage: "completed", targetDate: "2026-09-25" });
    });

    // =========================================================================
    // OTHER DIVISIONS (DIVISI 1, DIVISI 3, DIVISI 5, DIVISI 6) for Estate-wide scope
    // =========================================================================
    var otherDivs = [
      { div: "DIVISI 1", blk: "C-14", withoutAp: 1, sched: 1, inProg: 2, comp: 6, cats: ["hpt", "banjir", "pasar_pikul", "jalan_rusak"] },
      { div: "DIVISI 3", blk: "H-49", withoutAp: 1, sched: 1, inProg: 2, comp: 7, cats: ["banjir", "gorong_gorong", "jembatan", "titi_panen"] },
      { div: "DIVISI 5", blk: "E-33", withoutAp: 1, sched: 1, inProg: 1, comp: 5, cats: ["jalan_rusak", "defisiensi_hara", "piringan_semak", "hpt"] },
      { div: "DIVISI 6", blk: "G-12", withoutAp: 1, sched: 0, inProg: 1, comp: 3, cats: ["banjir", "gulma_berkayu", "akses_sulit", "sisipan"] }
    ];
    otherDivs.forEach(function (od) {
      var cIdx = 0;
      for (var i = 0; i < od.withoutAp; i++) addItem({ division: od.div, block: od.blk, cat: od.cats[cIdx++ % od.cats.length], stage: null });
      for (var i = 0; i < od.sched; i++) addItem({ division: od.div, block: od.blk, cat: od.cats[cIdx++ % od.cats.length], stage: "scheduled", targetDate: "2026-10-16" });
      for (var i = 0; i < od.inProg; i++) addItem({ division: od.div, block: od.blk, cat: od.cats[cIdx++ % od.cats.length], stage: "in_progress", progress: 50, targetDate: i === 0 ? "2026-10-04" : "2026-10-14" });
      for (var i = 0; i < od.comp; i++) addItem({ division: od.div, block: od.blk, cat: od.cats[cIdx++ % od.cats.length], stage: "completed", targetDate: "2026-09-24" });
    });

    return { problems: problems, actionPlans: actionPlans };
  }

  var _store = buildInitialDataset();

  function parseIsoDate(str) {
    if (!str || typeof str !== "string") return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
    if (!m) return null;
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return isNaN(d.getTime()) ? null : d;
  }

  function classifyDeadline(targetDateStr, cutoffStr) {
    var dTarget = parseIsoDate(targetDateStr);
    if (!dTarget) return { bucket: "unknown", diffDays: null, label: "Tanpa deadline" };
    var dCutoff = parseIsoDate(cutoffStr || EVAL_CUTOFF);
    var diffDays = Math.round((dTarget.getTime() - dCutoff.getTime()) / 86400000);
    if (diffDays < 0) {
      return { bucket: "overdue", diffDays: diffDays, label: "Overdue " + Math.abs(diffDays) + " hari" };
    }
    if (diffDays <= 7) {
      return { bucket: "due_soon", diffDays: diffDays, label: diffDays === 0 ? "Jatuh tempo hari ini" : (diffDays + " hari") };
    }
    return { bucket: "safe", diffDays: diffDays, label: "Aman (" + diffDays + " hari)" };
  }

  function formatPct(num, den) {
    if (!den || den <= 0 || num == null || isNaN(num)) return null;
    return +((num / den) * 100).toFixed(1);
  }

  function getDashboardSelectors(filters) {
    var f = filters || {};
    var estate = f.estate || "TNKE";
    var division = (f.division && f.division !== "all" && f.division !== "Semua Divisi") ? f.division.toUpperCase() : "all";
    var period = f.period || "September 2026";
    var cutoff = f.cutoff || EVAL_CUTOFF;

    // For periods without seeded records (e.g. Okt/Nov/Des future months), return empty scoped set safely (EDGE01)
    var scopedProblems = _store.problems.filter(function (p) {
      if (estate !== "all" && p.estate !== estate) return false;
      if (division !== "all" && p.division.toUpperCase() !== division) return false;
      if (period && period !== "all" && p.period !== period && period !== "Agustus 2026") return false;
      return true;
    });

    var problemMap = {};
    scopedProblems.forEach(function (p) { problemMap[p.id] = p; });

    var scopedAPs = _store.actionPlans.filter(function (ap) {
      return !!problemMap[ap.problemId];
    });
    var apById = {};
    scopedAPs.forEach(function (ap) { apById[ap.id] = ap; });

    var withoutAp = 0;
    var incompleteAp = 0;
    var completedApProb = 0;
    var activeProblemsByBlock = {};
    var rawCategoryCounts = {};

    scopedProblems.forEach(function (p) {
      rawCategoryCounts[p.categoryKey] = (rawCategoryCounts[p.categoryKey] || 0) + 1;
      if (!p.actionPlanId) {
        withoutAp++;
        activeProblemsByBlock[p.block] = (activeProblemsByBlock[p.block] || 0) + 1;
      } else {
        var ap = apById[p.actionPlanId];
        if (ap && ap.stage === "completed") {
          completedApProb++;
        } else {
          incompleteAp++;
          activeProblemsByBlock[p.block] = (activeProblemsByBlock[p.block] || 0) + 1;
        }
      }
    });

    var totalFindings = scopedProblems.length;
    var openProblems = withoutAp + incompleteAp;
    var openPct = formatPct(openProblems, totalFindings);

    var scheduled = 0;
    var inProgress = 0;
    var completed = 0;
    var safe = 0;
    var dueSoon = 0;
    var overdue = 0;
    var unknownDeadline = 0;
    var activeAPs = [];

    scopedAPs.forEach(function (ap) {
      if (ap.stage === "completed") {
        completed++;
      } else {
        if (ap.stage === "scheduled") scheduled++;
        else inProgress++;

        var dl = classifyDeadline(ap.targetDate, cutoff);
        if (dl.bucket === "overdue") overdue++;
        else if (dl.bucket === "due_soon") dueSoon++;
        else if (dl.bucket === "safe") safe++;
        else unknownDeadline++;

        activeAPs.push({
          id: ap.id,
          problemId: ap.problemId,
          action: ap.action,
          division: ap.division,
          block: ap.block,
          pic: ap.pic,
          progress: ap.progress,
          stage: ap.stage,
          targetDate: ap.targetDate,
          deadlineBucket: dl.bucket,
          diffDays: dl.diffDays,
          deadlineLabel: dl.label
        });
      }
    });

    var totalAP = scopedAPs.length;
    var activeAPCount = scheduled + inProgress;
    var completionPct = formatPct(completed, totalAP);

    // Sort attention list: overdue first, then soonest deadline, missing deadlines last
    var attentionActionPlans = activeAPs.slice().sort(function (a, b) {
      var aMiss = a.diffDays == null ? 1 : 0;
      var bMiss = b.diffDays == null ? 1 : 0;
      if (aMiss !== bMiss) return aMiss - bMiss;
      if (aMiss === 0 && a.diffDays !== b.diffDays) return a.diffDays - b.diffDays;
      return a.id.localeCompare(b.id);
    }).slice(0, 5);

    // Category distribution (top 4 + Lainnya with underlying real categories exposed)
    var sortedCats = Object.keys(rawCategoryCounts).map(function (k) {
      var meta = CATEGORY_META[k] || { name: k, color: "#64748B" };
      return {
        key: k,
        name: meta.name,
        color: meta.color,
        count: rawCategoryCounts[k],
        pct: formatPct(rawCategoryCounts[k], totalFindings)
      };
    }).sort(function (a, b) { return b.count - a.count; });

    var groupedCategories = [];
    if (sortedCats.length <= 5) {
      groupedCategories = sortedCats;
    } else {
      groupedCategories = sortedCats.slice(0, 4);
      var rest = sortedCats.slice(4);
      var restSum = rest.reduce(function (s, c) { return s + c.count; }, 0);
      groupedCategories.push({
        key: "lainnya",
        name: "Lainnya",
        color: "#94A3B8",
        count: restSum,
        pct: formatPct(restSum, totalFindings),
        children: rest
      });
    }

    return {
      scope: { estate: estate, division: division, period: period, cutoff: cutoff },
      closureRule: "ap_completed_closes_problem",
      problems: {
        total: totalFindings,
        withoutAp: withoutAp,
        incompleteAp: incompleteAp,
        completedAp: completedApProb,
        open: openProblems,
        openPct: openPct,
        resolved: completedApProb
      },
      actionPlans: {
        total: totalAP,
        active: activeAPCount,
        scheduled: scheduled,
        inProgress: inProgress,
        completed: completed,
        completionPct: completionPct
      },
      deadlines: {
        safe: safe,
        dueSoon: dueSoon,
        overdue: overdue,
        unknown: unknownDeadline
      },
      attentionActionPlans: attentionActionPlans,
      categories: {
        all: sortedCats,
        grouped: groupedCategories
      },
      activeProblemsByBlock: activeProblemsByBlock
    };
  }

  function completeActionPlan(apId) {
    var ap = _store.actionPlans.find(function (item) { return item.id === apId; });
    if (!ap) throw new Error("Action Plan tidak ditemukan: " + apId);
    ap.stage = "completed";
    ap.progress = 100;
    var prob = _store.problems.find(function (p) { return p.id === ap.problemId; });
    if (prob) prob.status = "resolved";
    return ap;
  }

  function createActionPlanForProblem(problemId, payload) {
    var prob = _store.problems.find(function (p) { return p.id === problemId; });
    if (!prob) throw new Error("Problem tidak ditemukan: " + problemId);
    var existing = _store.actionPlans.find(function (ap) { return ap.problemId === problemId; });
    if (existing || prob.actionPlanId) {
      throw new Error("Problem ini sudah memiliki Action Plan (" + (existing ? existing.id : prob.actionPlanId) + ").");
    }
    var newId = "AP-" + String(_store.actionPlans.length + 101);
    var ap = {
      id: newId,
      problemId: problemId,
      action: (payload && payload.action) || ("Tindak Lanjut " + prob.categoryName),
      estate: prob.estate,
      division: prob.division,
      block: prob.block,
      pic: (payload && payload.pic) || "Asisten Divisi",
      progress: 0,
      stage: "scheduled",
      targetDate: payload && payload.targetDate !== undefined ? payload.targetDate : "2026-10-15",
      priority: (payload && payload.priority) || "P2",
      period: prob.period
    };
    _store.actionPlans.push(ap);
    prob.actionPlanId = newId;
    return ap;
  }

  function getStoreSnapshot() {
    return _store;
  }

  // Monthly production blocks (potential-weighted aggregation)
  var PRODUCTION_BLOCKS = [
    { block: "F-60", divId: "DIVISI 2", division: "Divisi 2", actualTon: 105, projectedTon: 117, potentialTon: 145 }, // 72.4%, 80.7% -> 81.0%
    { block: "H-49", divId: "DIVISI 2", division: "Divisi 2", actualTon: 125, projectedTon: 138, potentialTon: 159 }, // 78.6%, 86.8%
    { block: "C-14", divId: "DIVISI 2", division: "Divisi 2", actualTon: 119, projectedTon: 130, potentialTon: 143 }, // 83.2%, 90.9%
    { block: "E-32", divId: "DIVISI 2", division: "Divisi 2", actualTon: 116, projectedTon: 136, potentialTon: 138 }, // 84.1%, 98.6%
    { block: "B-12", divId: "DIVISI 1", division: "Divisi 1", actualTon: 210, projectedTon: 229, potentialTon: 249 },
    { block: "A-08", divId: "DIVISI 1", division: "Divisi 1", actualTon: 218, projectedTon: 237, potentialTon: 241 },
    { block: "H-51", divId: "DIVISI 3", division: "Divisi 3", actualTon: 222, projectedTon: 243, potentialTon: 265 },
    { block: "H-52", divId: "DIVISI 3", division: "Divisi 3", actualTon: 229, projectedTon: 250, potentialTon: 265 },
    { block: "E-33", divId: "DIVISI 5", division: "Divisi 5", actualTon: 286, projectedTon: 319, potentialTon: 350 },
    { block: "G-12", divId: "DIVISI 6", division: "Divisi 6", actualTon: 212, projectedTon: 241, potentialTon: 280 }
  ];

  function getProductionSelectors(division, periodStr, activeProblemsByBlock) {
    var normDiv = (division && division !== "all" && division !== "Semua Divisi") ? division.toUpperCase() : "all";
    var isFinal = !(periodStr && (periodStr.indexOf("Oktober") !== -1 || periodStr.indexOf("November") !== -1 || periodStr.indexOf("Desember") !== -1));
    var probMap = activeProblemsByBlock || {};

    var scopedBlocks = PRODUCTION_BLOCKS.filter(function (b) {
      return normDiv === "all" || b.divId === normDiv;
    });

    // Build block items with safe division
    var blockItems = scopedBlocks.map(function (b) {
      var actPct = (isFinal && b.potentialTon > 0) ? +((b.actualTon / b.potentialTon) * 100).toFixed(1) : null;
      var projPct = b.potentialTon > 0 ? +((b.projectedTon / b.potentialTon) * 100).toFixed(1) : null;
      var gapPct = projPct != null ? +(Math.max(0, 100 - projPct)).toFixed(1) : null;
      return {
        key: b.block,
        label: b.block,
        division: b.division,
        actualTon: isFinal ? b.actualTon : null,
        projectedTon: b.projectedTon,
        potentialTon: b.potentialTon,
        actualPct: actPct,
        projPct: projPct,
        gapPct: gapPct,
        activeProblems: probMap[b.block] || 0
      };
    });

    // Comparison items: Divisions when estate-level, Blocks when division-filtered
    var comparisonItems = [];
    if (normDiv === "all") {
      var byDiv = {};
      PRODUCTION_BLOCKS.forEach(function (b) {
        if (!byDiv[b.divId]) byDiv[b.divId] = { key: b.divId, label: b.division, actualTon: 0, projectedTon: 0, potentialTon: 0 };
        byDiv[b.divId].actualTon += b.actualTon;
        byDiv[b.divId].projectedTon += b.projectedTon;
        byDiv[b.divId].potentialTon += b.potentialTon;
      });
      comparisonItems = Object.keys(byDiv).map(function (k) {
        var d = byDiv[k];
        var actPct = (isFinal && d.potentialTon > 0) ? +((d.actualTon / d.potentialTon) * 100).toFixed(1) : null;
        var projPct = d.potentialTon > 0 ? +((d.projectedTon / d.potentialTon) * 100).toFixed(1) : null;
        return {
          key: d.key,
          label: d.label,
          actualPct: actPct,
          projPct: projPct,
          actualTon: isFinal ? d.actualTon : null,
          projectedTon: d.projectedTon,
          potentialTon: d.potentialTon
        };
      });
    } else {
      comparisonItems = blockItems;
    }

    var attentionBlocks = blockItems.slice().sort(function (a, b) {
      var ag = a.gapPct != null ? a.gapPct : -1;
      var bg = b.gapPct != null ? b.gapPct : -1;
      return bg - ag;
    }).slice(0, 5);

    return {
      scope: normDiv,
      isFinal: isFinal,
      comparisonMode: normDiv === "all" ? "division" : "block",
      comparisonItems: comparisonItems,
      attentionBlocks: attentionBlocks
    };
  }

  var api = {
    EVAL_CUTOFF: EVAL_CUTOFF,
    CATEGORY_META: CATEGORY_META,
    getDashboardSelectors: getDashboardSelectors,
    getProductionSelectors: getProductionSelectors,
    completeActionPlan: completeActionPlan,
    createActionPlanForProblem: createActionPlanForProblem,
    getStoreSnapshot: getStoreSnapshot
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.SPT_SELECTORS = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
