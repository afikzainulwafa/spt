(function (root) {
  "use strict";

  var EVAL_CUTOFF = "2026-09-30";

  // Palette for 16 official categories (SPT-01..SPT-16)
  var CAT_PALETTE = [
    "#0284C7", "#16A34A", "#8B5CF6", "#EA580C",
    "#2563EB", "#DC2626", "#CA8A04", "#0D9488",
    "#65A30D", "#D97706", "#4F46E5", "#9333EA",
    "#BE123C", "#B45309", "#0F766E", "#059669"
  ];

  function getMasterCategories() {
    var src = (root.TNKE_SPT_PROBLEM_MASTER_16 && Array.isArray(root.TNKE_SPT_PROBLEM_MASTER_16.categories))
      ? root.TNKE_SPT_PROBLEM_MASTER_16.categories
      : [];
    return src.map(function (c, idx) {
      return {
        id: c.id,
        name: c.name,
        unit: c.unit || "unit",
        exampleAction: c.example_action || ("Tindak lanjut " + c.name),
        color: CAT_PALETTE[idx % CAT_PALETTE.length]
      };
    });
  }

  function getMasterBlocks() {
    var att = (root.TNKEMaster && root.TNKEMaster.ATTACHMENT_DATA) ? root.TNKEMaster.ATTACHMENT_DATA : {};
    var blocks = [];
    Object.keys(att).sort().forEach(function (compositeKey) {
      var parts = compositeKey.split("|");
      if (parts.length !== 3) return;
      var estate = parts[0];
      var divisi = parts[1];
      var blok = parts[2];
      var v = att[compositeKey];
      if (!blok || blok === "-" || !v || typeof v.areaHa !== "number" || v.areaHa <= 0) return;

      var verifiedProdArea = (typeof v.productiveAreaHa === "number" && v.productiveAreaHa > 0) ? v.productiveAreaHa : null;
      blocks.push({
        compositeKey: compositeKey,
        estate: estate,
        divisi: divisi,
        blok: blok,
        areaHa: v.areaHa,
        productiveAreaHa: verifiedProdArea,
        effectiveYphAreaHa: verifiedProdArea || v.areaHa,
        isTotalAreaProxy: verifiedProdArea === null,
        tonHa: typeof v.tonHa === "number" && v.tonHa > 0 ? v.tonHa : 19.5,
        tahunTanam: v.tahunTanam || null,
        komplek: v.komplek || null,
        fullCode: v.fullCode || (estate + blok)
      });
    });
    return blocks;
  }

  function getMasterAudit() {
    var blocks = getMasterBlocks();
    var divCounts = {};
    var totalArea = 0;
    var proxyCount = 0;
    blocks.forEach(function (b) {
      divCounts[b.divisi] = (divCounts[b.divisi] || 0) + 1;
      totalArea += b.areaHa;
      if (b.isTotalAreaProxy) proxyCount++;
    });

    var excludedGeo = 0;
    if (root.TNKE_GEOJSON && Array.isArray(root.TNKE_GEOJSON.features)) {
      var keySet = {};
      blocks.forEach(function (b) { keySet[b.compositeKey] = true; });
      root.TNKE_GEOJSON.features.forEach(function (f) {
        var p = f.properties || {};
        var k = p.estate + "|" + p.divisi + "|" + p.blok;
        if (!keySet[k]) excludedGeo++;
      });
    }

    return {
      eligibleBlocksCount: blocks.length,
      divisions: Object.keys(divCounts).sort(),
      divisionCounts: divCounts,
      totalAreaHa: +totalArea.toFixed(2),
      missingProductiveAreaCount: proxyCount,
      areaBasisDisclosure: proxyCount > 0
        ? "Proxy Luas Total (areaHa): TNKEMaster tidak memiliki atribut productiveAreaHa terpisah; YPH dihitung memakai areaHa sumber."
        : "Luas Produktif Terverifikasi",
      excludedGeoJsonNonBlocks: excludedGeo
    };
  }

  function buildDemoStore() {
    var masterBlocks = getMasterBlocks();
    var masterCats = getMasterCategories();
    var catById = {};
    masterCats.forEach(function (c) { catById[c.id] = c; });

    var blocksByDiv = {};
    masterBlocks.forEach(function (b) {
      if (!blocksByDiv[b.divisi]) blocksByDiv[b.divisi] = [];
      blocksByDiv[b.divisi].push(b);
    });

    var problems = [];
    var actionPlans = [];
    var updates = [];
    var sampling = [];

    // Reconciled Phase 2 target counts across actual divisions:
    // Total = 42 findings (4 without AP, 4 scheduled, 6 in_progress, 28 completed -> 14 open = 33.3%, 28/38 AP = 73.7%)
    // DIVISI 2 = 11 findings (1 without AP, 1 scheduled, 2 in_progress, 7 completed -> 4 open, 10 AP, 7 completed)
    // Active deadlines (10 active): 6 safe (>7d), 3 due_soon (<=7d), 1 overdue
    var specsByDiv = [
      { div: "DIVISI 1", withoutAp: 1, sched: 1, inProg: 1, comp: 7 },
      { div: "DIVISI 2", withoutAp: 1, sched: 1, inProg: 2, comp: 7 },
      { div: "DIVISI 3", withoutAp: 1, sched: 1, inProg: 1, comp: 7 },
      { div: "DIVISI 5", withoutAp: 1, sched: 1, inProg: 1, comp: 4 },
      { div: "DIVISI 6", withoutAp: 0, sched: 0, inProg: 1, comp: 3 }
    ];

    // Deadline schedule for the 10 active APs (1 overdue, 3 due_soon, 6 safe)
    var activeDeadlines = [
      "2026-09-28", // Overdue 2 hari (assigned to DIVISI 2 first active AP)
      "2026-10-03", // Due 3 hari
      "2026-10-05", // Due 5 hari
      "2026-10-07", // Due 7 hari
      "2026-10-12", "2026-10-14", "2026-10-15", "2026-10-16", "2026-10-18", "2026-10-19"
    ];
    // Reorder so DIVISI 2 gets the overdue + 1 due_soon + 1 safe, and total across estate is 1 overdue, 3 due_soon, 6 safe
    var activeDeadlineIdx = 0;

    var pSeq = 1;
    var apSeq = 1;
    var catSeq = 0;

    function nextCat() {
      if (masterCats.length === 0) return { id: "SPT-01", name: "Pasar Pikul Semak", unit: "m", exampleAction: "Semprot pasar pikul", color: "#0284C7" };
      var c = masterCats[catSeq % masterCats.length];
      catSeq++;
      return c;
    }

    // Build records anchored strictly on real master composite keys
    var activeRecords = [];
    specsByDiv.forEach(function (sp) {
      var divBlocks = blocksByDiv[sp.div] || masterBlocks;
      if (divBlocks.length === 0) return;
      var bIdx = 0;
      function pickBlock() {
        var b = divBlocks[bIdx % divBlocks.length];
        bIdx++;
        return b;
      }

      function addFinding(stage) {
        var blk = pickBlock();
        var cat = nextCat();
        var pId = "PRB-" + String(pSeq++).padStart(3, "0");
        var apId = null;

        if (stage) {
          apId = "AP-" + String(apSeq++).padStart(3, "0");
          var targetVol = cat.unit === "ha" ? 4.5 : (cat.unit === "m" ? 400 : 12);
          var apObj = {
            id: apId,
            problemId: pId,
            action: cat.exampleAction,
            estate: blk.estate,
            division: blk.divisi,
            block: blk.blok,
            blockKey: blk.compositeKey,
            pic: (cat.id === "SPT-08")
              ? ("Mandor Pupuk " + blk.divisi)
              : ((apSeq % 3 === 0) ? ("Asisten " + blk.divisi) : ((apSeq % 3 === 1) ? ("Mandor Upkeep " + blk.divisi) : ("Mandor Pupuk " + blk.divisi))),
            targetVolume: targetVol,
            unit: cat.unit === "ha" ? "ha" : (cat.unit === "m" ? "m" : "unit"),
            stage: stage,
            targetDate: stage === "completed" ? "2026-09-25" : "2026-10-15",
            priority: stage === "in_progress" ? "P1" : "P2",
            period: "September 2026"
          };
          actionPlans.push(apObj);

          if (stage === "completed") {
            updates.push({ actionId: apId, date: "2026-09-24", actualCumulative: targetVol, event: "Selesai dilaksanakan" });
          } else if (stage === "in_progress") {
            var partVol = +(targetVol * 0.45).toFixed(1);
            updates.push({ actionId: apId, date: "2026-09-26", actualCumulative: partVol, event: "Progres lapangan berjalan" });
            activeRecords.push(apObj);
          } else {
            activeRecords.push(apObj);
          }
        }

        problems.push({
          id: pId,
          estate: blk.estate,
          division: blk.divisi,
          block: blk.blok,
          blockKey: blk.compositeKey,
          categoryId: cat.id,
          categoryKey: cat.id,
          categoryName: cat.name,
          volume: cat.unit === "ha" ? 2.4 : (cat.unit === "m" ? 250 : 6),
          unit: cat.unit,
          severity: stage === "in_progress" ? "Major" : "Minor",
          identifiedDate: "2026-09-" + String(10 + (pSeq % 18)).padStart(2, "0"),
          period: "September 2026",
          actionPlanId: apId,
          note: "Temuan demo pada blok " + blk.blok + " (" + blk.divisi + ")",
          reporter: "Asisten " + blk.divisi
        });
      }

      for (var i = 0; i < sp.withoutAp; i++) addFinding(null);
      for (var i = 0; i < sp.sched; i++) addFinding("scheduled");
      for (var i = 0; i < sp.inProg; i++) addFinding("in_progress");
      for (var i = 0; i < sp.comp; i++) addFinding("completed");
    });

    // Assign the 10 active deadlines (1 overdue on DIVISI 2 in_progress, 3 due_soon, 6 safe)
    // Put DIVISI 2 in_progress first so it gets 2026-09-28 (overdue)
    var sortedActive = activeRecords.slice().sort(function (a, b) {
      var aScore = (a.division === "DIVISI 2" && a.stage === "in_progress") ? 0 : (a.stage === "in_progress" ? 1 : 2);
      var bScore = (b.division === "DIVISI 2" && b.stage === "in_progress") ? 0 : (b.stage === "in_progress" ? 1 : 2);
      return aScore - bScore;
    });
    sortedActive.forEach(function (ap, idx) {
      ap.targetDate = activeDeadlines[idx % activeDeadlines.length];
    });

    // Build Quality Sampling: 12 Problem + 8 Action Plan = 20 checks (17 Sesuai, 3 Perlu Koreksi)
    for (var i = 0; i < 12 && i < problems.length; i++) {
      sampling.push({
        id: "SMP-P-" + String(i + 1).padStart(2, "0"),
        type: "Problem",
        recordId: problems[i].id,
        blockKey: problems[i].blockKey,
        division: problems[i].division,
        block: problems[i].block,
        objectName: problems[i].categoryName,
        method: i % 3 === 0 ? "Risk-based" : (i % 3 === 1 ? "Random" : "Operasional"),
        date: "2026-09-" + String(18 + (i % 11)).padStart(2, "0"),
        reviewer: "Askep QA",
        result: i === 1 ? "Perlu Koreksi" : "Sesuai",
        note: i === 1 ? "Perlu penyesuaian batas area tagging" : "Sesuai standar SPT"
      });
    }
    for (var j = 0; j < 8 && j < actionPlans.length; j++) {
      sampling.push({
        id: "SMP-AP-" + String(j + 1).padStart(2, "0"),
        type: "Action Plan",
        recordId: actionPlans[j].id,
        blockKey: actionPlans[j].blockKey,
        division: actionPlans[j].division,
        block: actionPlans[j].block,
        objectName: actionPlans[j].action,
        method: j % 2 === 0 ? "Operasional" : "Random",
        date: "2026-09-" + String(20 + (j % 9)).padStart(2, "0"),
        reviewer: "EM / QA",
        result: (j === 0 || j === 4) ? "Perlu Koreksi" : "Sesuai",
        note: (j === 0 || j === 4) ? "Bukti dokumentasi perlu dilengkapi" : "Realisasi terverifikasi sesuai target"
      });
    }

    // Build 24-month Production History (2024-10 .. 2026-09) for ALL eligible real blocks
    var months24 = [];
    for (var mOffset = 0; mOffset < 24; mOffset++) {
      var dt = new Date(2024, 9 + mOffset, 1); // Oct 2024 = month index 9
      var ym = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0");
      var monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      months24.push({
        key: ym,
        label: monthNames[dt.getMonth()] + " " + String(dt.getFullYear()).slice(-2),
        fullLabel: monthNames[dt.getMonth()] + " " + dt.getFullYear(),
        idx: mOffset
      });
    }

    var production = [];
    masterBlocks.forEach(function (blk, bIdx) {
      var annualPotYph = blk.tonHa || 19.5;
      var monthlyPotTon = (annualPotYph / 12) * blk.effectiveYphAreaHa;
      months24.forEach(function (m, mIdx) {
        // Deterministic realistic seasonal + block variation (0.72..0.96 actual, 0.84..0.98 projection)
        var seed = ((bIdx * 17 + mIdx * 13) % 23) / 100; // 0.00..0.22
        var actRatio = Math.min(1.02, 0.72 + seed + (blk.divisi === "DIVISI 1" ? 0.05 : 0));
        var projRatio = Math.min(1.03, Math.max(actRatio + 0.04, 0.82 + seed * 0.7));
        production.push({
          blockKey: blk.compositeKey,
          estate: blk.estate,
          divisi: blk.divisi,
          blok: blk.blok,
          month: m.key,
          monthLabel: m.fullLabel,
          areaHa: blk.effectiveYphAreaHa,
          actualTon: +(monthlyPotTon * actRatio).toFixed(2),
          projectionTon: +(monthlyPotTon * projRatio).toFixed(2),
          potentialTon: +monthlyPotTon.toFixed(2)
        });
      });
    });

    return {
      masterBlocks: masterBlocks,
      masterCategories: masterCats,
      catById: catById,
      problems: problems,
      actionPlans: actionPlans,
      updates: updates,
      sampling: sampling,
      months24: months24,
      production: production
    };
  }

  var _store = null;
  function ensureStore() {
    if (!_store) _store = buildDemoStore();
    return _store;
  }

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
    if (diffDays < 0) return { bucket: "overdue", diffDays: diffDays, label: "Overdue " + Math.abs(diffDays) + " hari" };
    if (diffDays <= 7) return { bucket: "due_soon", diffDays: diffDays, label: diffDays === 0 ? "Jatuh tempo hari ini" : (diffDays + " hari") };
    return { bucket: "safe", diffDays: diffDays, label: "Aman (" + diffDays + " hari)" };
  }

  function formatPct(num, den) {
    if (!den || den <= 0 || num == null || isNaN(num)) return null;
    return +((num / den) * 100).toFixed(1);
  }

  function getLatestCumulativeActual(apId, cutoffStr) {
    var st = ensureStore();
    var cut = cutoffStr || EVAL_CUTOFF;
    var matching = st.updates.filter(function (u) { return u.actionId === apId && u.date <= cut; });
    if (matching.length === 0) return 0;
    matching.sort(function (a, b) { return a.date.localeCompare(b.date); });
    return matching[matching.length - 1].actualCumulative || 0;
  }

  function getDashboardSelectors(filters) {
    var st = ensureStore();
    var f = filters || {};
    var estate = f.estate || "TNKE";
    var division = (f.division && f.division !== "all" && f.division !== "Semua Divisi") ? f.division.toUpperCase() : "all";
    var blockFilter = (f.block && f.block !== "all") ? f.block : "all";
    var period = f.period || "September 2026";
    var cutoff = f.cutoff || EVAL_CUTOFF;

    var scopedProblems = st.problems.filter(function (p) {
      if (estate !== "all" && p.estate !== estate) return false;
      if (division !== "all" && p.division.toUpperCase() !== division) return false;
      if (blockFilter !== "all" && p.block !== blockFilter && p.blockKey !== blockFilter) return false;
      if (period && period !== "all" && p.period !== period) return false;
      return true;
    });

    var problemMap = {};
    scopedProblems.forEach(function (p) { problemMap[p.id] = p; });

    var scopedAPs = st.actionPlans.filter(function (ap) { return !!problemMap[ap.problemId]; });
    var apById = {};
    scopedAPs.forEach(function (ap) { apById[ap.id] = ap; });

    var withoutAp = 0, incompleteAp = 0, completedApProb = 0;
    var activeProblemsByBlock = {};
    var rawCatCounts = {};

    scopedProblems.forEach(function (p) {
      rawCatCounts[p.categoryId] = (rawCatCounts[p.categoryId] || 0) + 1;
      if (!p.actionPlanId) {
        withoutAp++;
        activeProblemsByBlock[p.blockKey] = (activeProblemsByBlock[p.blockKey] || 0) + 1;
      } else {
        var ap = apById[p.actionPlanId];
        if (ap && ap.stage === "completed") completedApProb++;
        else {
          incompleteAp++;
          activeProblemsByBlock[p.blockKey] = (activeProblemsByBlock[p.blockKey] || 0) + 1;
        }
      }
    });

    var totalFindings = scopedProblems.length;
    var openProblems = withoutAp + incompleteAp;

    var scheduled = 0, inProgress = 0, completed = 0;
    var safe = 0, dueSoon = 0, overdue = 0, unknownDeadline = 0;
    var activeAPs = [];
    var enrichedAPs = [];

    scopedAPs.forEach(function (ap) {
      var actualVol = getLatestCumulativeActual(ap.id, cutoff);
      var progress = (ap.targetVolume > 0) ? Math.min(100, Math.round((actualVol / ap.targetVolume) * 100)) : null;
      var dl = ap.stage === "completed" ? { bucket: "completed", diffDays: null, label: "Selesai" } : classifyDeadline(ap.targetDate, cutoff);

      var row = {
        id: ap.id,
        problemId: ap.problemId,
        action: ap.action,
        division: ap.division,
        block: ap.block,
        blockKey: ap.blockKey,
        pic: ap.pic,
        targetVolume: ap.targetVolume,
        actualVolume: actualVol,
        unit: ap.unit,
        progress: progress != null ? progress : 0,
        stage: ap.stage,
        targetDate: ap.targetDate,
        deadlineBucket: dl.bucket,
        diffDays: dl.diffDays,
        deadlineLabel: dl.label
      };
      enrichedAPs.push(row);

      if (ap.stage === "completed") {
        completed++;
      } else {
        if (ap.stage === "scheduled") scheduled++;
        else inProgress++;
        if (dl.bucket === "overdue") overdue++;
        else if (dl.bucket === "due_soon") dueSoon++;
        else if (dl.bucket === "safe") safe++;
        else unknownDeadline++;
        activeAPs.push(row);
      }
    });

    var attentionActionPlans = activeAPs.slice().sort(function (a, b) {
      var aMiss = a.diffDays == null ? 1 : 0;
      var bMiss = b.diffDays == null ? 1 : 0;
      if (aMiss !== bMiss) return aMiss - bMiss;
      if (aMiss === 0 && a.diffDays !== b.diffDays) return a.diffDays - b.diffDays;
      return a.id.localeCompare(b.id);
    }).slice(0, 5);

    var sortedCats = Object.keys(rawCatCounts).map(function (cId) {
      var meta = st.catById[cId] || { name: cId, color: "#64748B" };
      return {
        key: cId,
        name: meta.name,
        color: meta.color,
        count: rawCatCounts[cId],
        pct: formatPct(rawCatCounts[cId], totalFindings)
      };
    }).sort(function (a, b) { return b.count - a.count; });

    var groupedCategories = sortedCats.length <= 5 ? sortedCats : sortedCats.slice(0, 4).concat([{
      key: "lainnya",
      name: "Lainnya",
      color: "#94A3B8",
      count: sortedCats.slice(4).reduce(function (s, c) { return s + c.count; }, 0),
      pct: formatPct(sortedCats.slice(4).reduce(function (s, c) { return s + c.count; }, 0), totalFindings),
      children: sortedCats.slice(4)
    }]);

    // Sampling in scope
    var scopedSampling = st.sampling.filter(function (s) {
      if (division !== "all" && s.division.toUpperCase() !== division) return false;
      if (blockFilter !== "all" && s.block !== blockFilter && s.blockKey !== blockFilter) return false;
      return true;
    });

    return {
      scope: { estate: estate, division: division, block: blockFilter, period: period, cutoff: cutoff },
      closureRule: "ap_completed_closes_problem",
      masterAudit: getMasterAudit(),
      problems: {
        total: totalFindings,
        withoutAp: withoutAp,
        incompleteAp: incompleteAp,
        completedAp: completedApProb,
        open: openProblems,
        openPct: formatPct(openProblems, totalFindings),
        resolved: completedApProb,
        records: scopedProblems
      },
      actionPlans: {
        total: scopedAPs.length,
        active: scheduled + inProgress,
        scheduled: scheduled,
        inProgress: inProgress,
        completed: completed,
        completionPct: formatPct(completed, scopedAPs.length),
        records: enrichedAPs
      },
      deadlines: { safe: safe, dueSoon: dueSoon, overdue: overdue, unknown: unknownDeadline },
      attentionActionPlans: attentionActionPlans,
      categories: { all: sortedCats, grouped: groupedCategories },
      sampling: {
        total: scopedSampling.length,
        problemCount: scopedSampling.filter(function (s) { return s.type === "Problem"; }).length,
        apCount: scopedSampling.filter(function (s) { return s.type === "Action Plan"; }).length,
        sesuaiCount: scopedSampling.filter(function (s) { return s.result === "Sesuai"; }).length,
        koreksiCount: scopedSampling.filter(function (s) { return s.result !== "Sesuai"; }).length,
        records: scopedSampling
      },
      activeProblemsByBlock: activeProblemsByBlock
    };
  }

  function getProductionSelectors(division, periodStr, activeProblemsByBlock) {
    var st = ensureStore();
    var normDiv = (division && division !== "all" && division !== "Semua Divisi") ? division.toUpperCase() : "all";
    var probMap = activeProblemsByBlock || {};

    // Map period string (e.g. "September 2026" -> "2026-09")
    var monthMap = { Januari: "01", Februari: "02", Maret: "03", April: "04", Mei: "05", Juni: "06", Juli: "07", Agustus: "08", September: "09", Oktober: "10", November: "11", Desember: "12" };
    var targetYm = "2026-09";
    if (periodStr) {
      var parts = periodStr.trim().split(/\s+/);
      if (parts.length === 2 && monthMap[parts[0]]) targetYm = parts[1] + "-" + monthMap[parts[0]];
    }

    var scopedBlocks = st.masterBlocks.filter(function (b) { return normDiv === "all" || b.divisi.toUpperCase() === normDiv; });
    var blockKeys = {};
    scopedBlocks.forEach(function (b) { blockKeys[b.compositeKey] = true; });

    var monthRecords = st.production.filter(function (r) { return r.month === targetYm && blockKeys[r.blockKey]; });

    // Area-weighted totals
    var sumAct = 0, sumProj = 0, sumPot = 0, sumArea = 0;
    monthRecords.forEach(function (r) {
      sumAct += r.actualTon;
      sumProj += r.projectionTon;
      sumPot += r.potentialTon;
      sumArea += r.areaHa;
    });

    var aggActualPct = formatPct(sumAct, sumPot);
    var aggProjPct = formatPct(sumProj, sumPot);
    var aggGapPct = aggProjPct != null ? +(100 - aggProjPct).toFixed(1) : null;
    var aggMonthlyYph = sumArea > 0 ? +(sumAct / sumArea).toFixed(2) : null;

    // Rolling 12-month YPH (sum of trailing 12 complete months / sumArea)
    var mIdx = st.months24.findIndex(function (m) { return m.key === targetYm; });
    var rollingYph = null;
    if (mIdx >= 11 && sumArea > 0) {
      var winKeys = {};
      for (var w = mIdx - 11; w <= mIdx; w++) winKeys[st.months24[w].key] = true;
      var winTon = st.production.filter(function (r) { return winKeys[r.month] && blockKeys[r.blockKey]; })
        .reduce(function (s, r) { return s + r.actualTon; }, 0);
      rollingYph = +(winTon / sumArea).toFixed(2);
    }

    // Comparison items (Divisions when all, Blocks when single division)
    var comparisonItems = [];
    if (normDiv === "all") {
      var byDiv = {};
      monthRecords.forEach(function (r) {
        if (!byDiv[r.divisi]) byDiv[r.divisi] = { key: r.divisi, label: r.divisi, act: 0, proj: 0, pot: 0, area: 0 };
        byDiv[r.divisi].act += r.actualTon;
        byDiv[r.divisi].proj += r.projectionTon;
        byDiv[r.divisi].pot += r.potentialTon;
        byDiv[r.divisi].area += r.areaHa;
      });
      comparisonItems = Object.keys(byDiv).sort().map(function (k) {
        var d = byDiv[k];
        return {
          key: d.key,
          label: d.label,
          actualPct: formatPct(d.act, d.pot),
          projPct: formatPct(d.proj, d.pot),
          actualYph: d.area > 0 ? +(d.act / d.area).toFixed(2) : null,
          areaHa: +d.area.toFixed(1)
        };
      });
    } else {
      comparisonItems = monthRecords.slice(0, 8).map(function (r) {
        return {
          key: r.blok,
          blockKey: r.blockKey,
          label: r.blok,
          division: r.divisi,
          actualPct: formatPct(r.actualTon, r.potentialTon),
          projPct: formatPct(r.projectionTon, r.potentialTon),
          actualYph: r.areaHa > 0 ? +(r.actualTon / r.areaHa).toFixed(2) : null,
          areaHa: r.areaHa
        };
      });
    }

    var blockItems = monthRecords.map(function (r) {
      var actPct = formatPct(r.actualTon, r.potentialTon);
      var projPct = formatPct(r.projectionTon, r.potentialTon);
      return {
        key: r.blok,
        blockKey: r.blockKey,
        label: r.blok,
        division: r.divisi,
        actualTon: r.actualTon,
        projectedTon: r.projectionTon,
        potentialTon: r.potentialTon,
        areaHa: r.areaHa,
        actualPct: actPct,
        projPct: projPct,
        gapPct: projPct != null ? +(Math.max(0, 100 - projPct)).toFixed(1) : null,
        actualYph: r.areaHa > 0 ? +(r.actualTon / r.areaHa).toFixed(2) : null,
        activeProblems: probMap[r.blockKey] || 0
      };
    });

    var attentionBlocks = blockItems.slice().sort(function (a, b) {
      return (b.gapPct != null ? b.gapPct : -1) - (a.gapPct != null ? a.gapPct : -1);
    }).slice(0, 5);

    // Production Matrix (6 achievement buckets across divisions in scope)
    var matrixBuckets = ["<60%", "60–<70%", "70–<80%", "80–<90%", "90–<100%", ">=100%"];
    var matrixByDiv = {};
    blockItems.forEach(function (b) {
      if (!matrixByDiv[b.division]) {
        matrixByDiv[b.division] = { division: b.division, total: 0, counts: [0, 0, 0, 0, 0, 0], blocksByBucket: [[], [], [], [], [], []] };
      }
      var p = b.actualPct;
      var idx = p == null ? -1 : (p < 60 ? 0 : (p < 70 ? 1 : (p < 80 ? 2 : (p < 90 ? 3 : (p < 100 ? 4 : 5)))));
      if (idx >= 0) {
        matrixByDiv[b.division].total++;
        matrixByDiv[b.division].counts[idx]++;
        matrixByDiv[b.division].blocksByBucket[idx].push(b);
      }
    });

    return {
      scope: normDiv,
      monthKey: targetYm,
      isFinal: monthRecords.length > 0,
      eligibleBlocksCount: scopedBlocks.length,
      totalRecordsCount: st.production.length,
      areaBasisDisclosure: getMasterAudit().areaBasisDisclosure,
      summary: {
        actualTon: +sumAct.toFixed(1),
        projectedTon: +sumProj.toFixed(1),
        potentialTon: +sumPot.toFixed(1),
        areaHa: +sumArea.toFixed(2),
        actualPct: aggActualPct,
        projPct: aggProjPct,
        gapPct: aggGapPct,
        monthlyYph: aggMonthlyYph,
        rolling12mYph: rollingYph,
        projMonthlyYph: sumArea > 0 ? +(sumProj / sumArea).toFixed(2) : null,
        potMonthlyYph: sumArea > 0 ? +(sumPot / sumArea).toFixed(2) : null
      },
      trendSeries: (function () {
        var series = [];
        var endIdx = mIdx >= 0 ? mIdx : (st.months24.length - 1);
        var startIdx = Math.max(0, endIdx - 11);
        for (var k = startIdx; k <= endIdx; k++) {
          var mObj = st.months24[k];
          var mRecs = st.production.filter(function (r) { return r.month === mObj.key && blockKeys[r.blockKey]; });
          var mAct = 0, mProj = 0, mPot = 0, mArea = 0;
          mRecs.forEach(function (r) { mAct += r.actualTon; mProj += r.projectionTon; mPot += r.potentialTon; mArea += r.areaHa; });
          var roll12 = null;
          if (k >= 11 && mArea > 0) {
            var wKeys = {};
            for (var wk = k - 11; wk <= k; wk++) wKeys[st.months24[wk].key] = true;
            var wAct = st.production.filter(function (r) { return wKeys[r.month] && blockKeys[r.blockKey]; }).reduce(function (s, r) { return s + r.actualTon; }, 0);
            roll12 = +(wAct / mArea).toFixed(2);
          }
          series.push({
            key: mObj.key,
            label: mObj.label,
            actualPct: formatPct(mAct, mPot),
            projPct: formatPct(mProj, mPot),
            actualYph: mArea > 0 ? +(mAct / mArea).toFixed(2) : null,
            projYph: mArea > 0 ? +(mProj / mArea).toFixed(2) : null,
            potYph: mArea > 0 ? +(mPot / mArea).toFixed(2) : null,
            rolling12mYph: roll12,
            actualTon: +mAct.toFixed(1),
            areaHa: +mArea.toFixed(1)
          });
        }
        return series;
      })(),
      comparisonMode: normDiv === "all" ? "division" : "block",
      comparisonItems: comparisonItems,
      blockItems: blockItems,
      attentionBlocks: attentionBlocks,
      matrix: {
        buckets: matrixBuckets,
        rows: Object.keys(matrixByDiv).sort().map(function (k) { return matrixByDiv[k]; })
      }
    };
  }

  function completeActionPlan(apId) {
    var st = ensureStore();
    var ap = st.actionPlans.find(function (item) { return item.id === apId; });
    if (!ap) throw new Error("Action Plan tidak ditemukan: " + apId);
    ap.stage = "completed";
    st.updates.push({ actionId: apId, date: EVAL_CUTOFF, actualCumulative: ap.targetVolume, event: "Diselesaikan" });
    return ap;
  }

  function createActionPlanForProblem(problemId, payload) {
    var st = ensureStore();
    var prob = st.problems.find(function (p) { return p.id === problemId; });
    if (!prob) throw new Error("Problem tidak ditemukan: " + problemId);
    var existing = st.actionPlans.find(function (ap) { return ap.problemId === problemId; });
    if (existing || prob.actionPlanId) {
      throw new Error("Problem ini sudah memiliki Action Plan (" + (existing ? existing.id : prob.actionPlanId) + ").");
    }
    var newId = "AP-" + String(st.actionPlans.length + 101);
    var ap = {
      id: newId,
      problemId: problemId,
      action: (payload && payload.action) || ("Tindak Lanjut " + prob.categoryName),
      estate: prob.estate,
      division: prob.division,
      block: prob.block,
      blockKey: prob.blockKey,
      pic: (payload && payload.pic) || "Asisten " + prob.division,
      targetVolume: (payload && payload.targetVolume) || 10,
      unit: (payload && payload.unit) || prob.unit,
      stage: "scheduled",
      targetDate: payload && payload.targetDate !== undefined ? payload.targetDate : "2026-10-15",
      priority: (payload && payload.priority) || "P2",
      period: prob.period
    };
    st.actionPlans.push(ap);
    prob.actionPlanId = newId;
    return ap;
  }

  function getStoreSnapshot() {
    return ensureStore();
  }

  var api = {
    EVAL_CUTOFF: EVAL_CUTOFF,
    getMasterBlocks: getMasterBlocks,
    getMasterCategories: getMasterCategories,
    getMasterAudit: getMasterAudit,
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
