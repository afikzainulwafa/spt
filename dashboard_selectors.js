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
        timeframe: c.timeframe || "Short Term",
        sensitivity: c.sensitivity || "Minor",
        unit: c.unit || "Unit",
        basis: c.basis || "infrastruktur",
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

    // Build 24-month Production History (2024-10 .. 2026-09) FIRST so active findings can target priority (high-gap) blocks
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

    function getBlockPriorityMeta(actPct) {
      if (actPct == null) return { rank: 9, tier: "P5", label: "—", targetPct: 80 };
      if (actPct >= 77 && actPct < 80) return { rank: 1, tier: "P1", label: "P1 · A80", targetPct: 80 };
      if (actPct >= 57 && actPct < 60) return { rank: 2, tier: "P2", label: "P2 · A60", targetPct: 60 };
      if (actPct >= 60 && actPct < 77) return { rank: 3, tier: "P3", label: "P3 · U80", targetPct: 80 };
      if (actPct < 57) return { rank: 4, tier: "P4", label: "P4 · U60", targetPct: 60 };
      return { rank: 5, tier: "P5", label: "P5 · A80+", targetPct: 100 };
    }

    function comparePriorityBlocks(pctA, pctB) {
      var mA = getBlockPriorityMeta(pctA);
      var mB = getBlockPriorityMeta(pctB);
      if (mA.rank !== mB.rank) return mA.rank - mB.rank;
      // Within P1..P4 (<80%): closest to upper target (highest %) comes first
      if (mA.rank <= 4) return (pctB || 0) - (pctA || 0);
      return (pctA || 0) - (pctB || 0);
    }

    var production = [];
    var rolling12ActPctByBlock = {};
    masterBlocks.forEach(function (blk, bIdx) {
      var annualPotYph = blk.tonHa || 19.5;
      var monthlyPotTon = (annualPotYph / 12) * blk.effectiveYphAreaHa;
      var trail12Act = 0;
      var trail12Pot = 0;

      // Realistic block performance tiers so P1 (70-<80% near A80) & P2 (<60% near A60) exist in every division
      var baseRatio = 0.85 + ((bIdx * 7) % 14) / 100; // default 0.85..0.98
      if (bIdx % 13 === 2) baseRatio = 0.588;          // P2 Red (~58-59% approaching A60)
      else if (bIdx % 13 === 8) baseRatio = 0.574;     // P2 Red (~57% approaching A60)
      else if (bIdx % 11 === 1) baseRatio = 0.788;     // P1 Orange 1 (~78-79% approaching A80)
      else if (bIdx % 11 === 4) baseRatio = 0.774;     // P1 Orange 1 (~77% approaching A80)
      else if (bIdx % 11 === 7) baseRatio = 0.742;     // P1 Orange 1 (~74%)
      else if (bIdx % 11 === 5) baseRatio = 0.665;     // Orange 2 (60-<70%)

      months24.forEach(function (m, mIdx) {
        var seasonal = (((bIdx + mIdx) % 5) - 2) * 0.012; // -0.024..+0.024
        var actRatio = Math.max(0.50, Math.min(1.04, baseRatio + seasonal));
        var projRatio = Math.min(1.04, Math.max(actRatio + 0.04, baseRatio + 0.06));
        var actTon = +(monthlyPotTon * actRatio).toFixed(2);
        var projTon = +(monthlyPotTon * projRatio).toFixed(2);
        var potTon = +monthlyPotTon.toFixed(2);
        if (mIdx >= 12) {
          trail12Act += actTon;
          trail12Pot += potTon;
        }
        production.push({
          blockKey: blk.compositeKey,
          estate: blk.estate,
          divisi: blk.divisi,
          blok: blk.blok,
          month: m.key,
          monthLabel: m.fullLabel,
          areaHa: blk.effectiveYphAreaHa,
          actualTon: actTon,
          projectionTon: projTon,
          potentialTon: potTon
        });
      });
      rolling12ActPctByBlock[blk.compositeKey] = trail12Pot > 0 ? +((trail12Act / trail12Pot) * 100).toFixed(1) : 0;
    });

    var priorityBlocksByDiv = {};
    Object.keys(blocksByDiv).forEach(function (div) {
      priorityBlocksByDiv[div] = blocksByDiv[div].slice().sort(function (a, b) {
        return comparePriorityBlocks(rolling12ActPctByBlock[a.compositeKey], rolling12ActPctByBlock[b.compositeKey]);
      });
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
      { div: "DIVISI 1", withoutAp: 1, sched: 0, inProg: 0, comp: 9 },
      { div: "DIVISI 2", withoutAp: 1, sched: 1, inProg: 2, comp: 7 },
      { div: "DIVISI 3", withoutAp: 1, sched: 2, inProg: 3, comp: 4 },
      { div: "DIVISI 5", withoutAp: 1, sched: 1, inProg: 0, comp: 5 },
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

    // Pareto operational scenario (42 total findings):
    // #1 Pasar Pikul Semak (idx 0) = 9 (21.4%)
    // #2 Underpruning (idx 1) = 8 (19.0%)
    // #3 Areal Banjir / Tergenang (idx 2) = 5 (11.9%)
    // #4 Titi Panen Kurang / Rusak (idx 3) = 4 (9.5%)
    // Next 4 common issues (idx 4,6,7,9) = 2 each (8), remaining 8 categories = 1 each (8) -> Total = 42
    var scenarioCatIndices = [
      0, 1, 2, 3, 0, 1, 4, 6, 7, 9,   // DIVISI 1 (10 findings)
      0, 1, 2, 3, 0, 1, 4, 6, 7, 9, 5, // DIVISI 2 (11 findings)
      0, 1, 2, 3, 0, 1, 8, 10, 11, 12, // DIVISI 3 (10 findings)
      0, 1, 2, 3, 0, 13, 14,           // DIVISI 5 (7 findings)
      0, 1, 2, 15                      // DIVISI 6 (4 findings)
    ];

    function nextCat() {
      if (masterCats.length === 0) return { id: "SPT-01", name: "Pasar Pikul Semak", unit: "m", exampleAction: "Semprot pasar pikul", color: "#0284C7" };
      var idx = scenarioCatIndices[catSeq % scenarioCatIndices.length];
      var c = masterCats[idx % masterCats.length];
      catSeq++;
      return c;
    }

    // Build records anchored strictly on real master composite keys
    var activeRecords = [];
    specsByDiv.forEach(function (sp) {
      var divBlocks = priorityBlocksByDiv[sp.div] || blocksByDiv[sp.div] || masterBlocks;
      if (divBlocks.length === 0) return;
      var openIdx = 0;
      var compIdx = 0;
      function pickBlock(stage) {
        var openTotal = sp.withoutAp + sp.sched + sp.inProg;
        if (stage !== "completed") {
          // Concentrate open findings on the top 2-3 worst-gap blocks so priority blocks show multiple active problems
          var topCount = Math.max(1, Math.min(openTotal >= 4 ? 3 : 2, divBlocks.length));
          var b = divBlocks[openIdx % topCount];
          openIdx++;
          return b;
        }
        var offset = Math.min(Math.max(3, openTotal), divBlocks.length);
        var bComp = divBlocks[(offset + compIdx) % divBlocks.length];
        compIdx++;
        return bComp;
      }

      function addFinding(stage) {
        var blk = pickBlock(stage);
        var cat = nextCat();
        var pId = "PRB-" + String(pSeq++).padStart(3, "0");
        var apId = null;

        if (stage) {
          apId = "AP-" + String(apSeq++).padStart(3, "0");
          var isPkkToHa = (cat.id === "SPT-02" || cat.id === "SPT-05" || cat.id === "SPT-07");
          var targetVol = isPkkToHa
            ? +(([35, 40, 45, 48, 50][apSeq % 5]) / 130).toFixed(2)
            : (cat.unit === "Ha"
              ? [2.5, 3.0, 3.5, 4.0, 4.5][apSeq % 5]
              : (cat.unit === "Pkk" ? [35, 40, 45, 48, 50][apSeq % 5] : [3, 4, 5, 6][apSeq % 4]));
          var apObj = {
            id: apId,
            problemId: pId,
            action: cat.exampleAction,
            estate: blk.estate,
            division: blk.divisi,
            block: blk.blok,
            blockKey: blk.compositeKey,
            pic: "Asisten " + blk.divisi,
            targetVolume: targetVol,
            unit: cat.unit,
            stage: stage,
            targetDate: stage === "completed" ? "2026-09-25" : "2026-10-15",
            priority: stage === "in_progress" ? "P1" : "P2",
            period: "September 2026",
            askepClosureVerification: (function () {
              if (stage !== "completed") return null;
              // Optional QC sampling by Askep / EM (~50% sampled, ~50% no QC flag)
              if (apSeq % 2 === 1) return null;
              var isEm = (apSeq % 3 === 0);
              var revRole = isEm ? "EM" : "Askep";
              var revName = isEm ? "EM TNKE (Estate Manager)" : ("Askep " + blk.divisi);
              var needFix = (apSeq === 4 || apSeq === 16 || apSeq === 28);
              return {
                status: needFix ? "Perlu Perbaikan Hasil" : "Lulus Standar Hasil",
                reviewerRole: revRole,
                verifiedBy: revName,
                verifiedDate: "2026-09-" + String(24 + (apSeq % 5)).padStart(2, "0"),
                standardResult: needFix
                  ? ("Hasil pekerjaan " + cat.exampleAction + " belum merata di 2 titik ancak; perlu penyisiran ulang.")
                  : ("Hasil pekerjaan " + cat.exampleAction + " memenuhi standar mutu kebun dan siap ditutup."),
                comment: needFix
                  ? ("Masih ditemukan sisa " + cat.name.toLowerCase() + " di jalur ujung blok " + blk.blok + ". Harap dirapikan sebelum penutupan final.")
                  : ("Standar hasil tercapai 100%, dokumentasi sesudah pengerjaan jelas dan sesuai kondisi blok " + blk.blok + ".")
              };
            })()
          };
          actionPlans.push(apObj);

          if (stage === "completed") {
            updates.push({ actionId: apId, date: "2026-09-24", actualCumulative: targetVol, event: "Selesai dilaksanakan" });
          } else if (stage === "in_progress") {
            var progRatios = [0.86, 0.42, 0.58, 0.91, 0.35, 0.68];
            var ratio = progRatios[activeRecords.length % progRatios.length];
            var partVol = +(targetVol * ratio).toFixed(1);
            updates.push({ actionId: apId, date: "2026-09-26", actualCumulative: partVol, event: "Progres lapangan berjalan" });
            activeRecords.push(apObj);
          } else {
            activeRecords.push(apObj);
          }
        }

        var catSens = cat.sensitivity || "Minor";
        var resolvedSens = (catSens === "Major / Minor")
          ? ((stage === "in_progress" || pSeq % 2 === 0) ? "Major" : "Minor")
          : catSens;

        var isPkkToHa = (cat.id === "SPT-02" || cat.id === "SPT-05" || cat.id === "SPT-07");
        var pVol = isPkkToHa
          ? +(([32, 35, 38, 42, 46][pSeq % 5]) / 130).toFixed(2)
          : (cat.unit === "Ha"
            ? [1.4, 1.8, 2.2, 2.6, 3.0][pSeq % 5]
            : (cat.unit === "Pkk" ? [32, 35, 38, 42, 46][pSeq % 5] : [2, 3, 4, 5][pSeq % 4]));
        var pIdDate = "2026-09-" + String(10 + (pSeq % 18)).padStart(2, "0");
        var hasTagVerif = (pSeq % 2 === 0 || pSeq % 7 === 3);
        var tagVerifStatus = !hasTagVerif ? null : ((pSeq % 7 === 3) ? "Perlu Perbaikan" : "Terverifikasi");
        var tagVerifDate = hasTagVerif ? ("2026-09-" + String(12 + (pSeq % 16)).padStart(2, "0")) : null;
        var tagVerifiedVol = (tagVerifStatus === "Perlu Perbaikan")
          ? (cat.unit === "Ha" ? +(pVol + 0.6).toFixed(1) : (cat.unit === "Pkk" ? Math.min(50, pVol + 8) : pVol + 1))
          : pVol;

        var tagIsEm = (pSeq % 3 === 1);
        var tagRevRole = tagIsEm ? "EM" : "Askep";
        var tagRevName = tagIsEm ? "EM TNKE (Estate Manager)" : ("Askep " + blk.divisi);

        problems.push({
          id: pId,
          estate: blk.estate,
          division: blk.divisi,
          block: blk.blok,
          blockKey: blk.compositeKey,
          categoryId: cat.id,
          categoryKey: cat.id,
          categoryName: cat.name,
          timeframe: cat.timeframe || "Short Term",
          sensitivity: resolvedSens,
          volume: pVol,
          unit: cat.unit,
          severity: resolvedSens,
          identifiedDate: pIdDate,
          period: "September 2026",
          actionPlanId: apId,
          note: "Temuan lapangan " + cat.name + " pada blok " + blk.blok + " (" + blk.divisi + ")",
          reporter: "Asisten " + blk.divisi,
          askepTaggingVerification: !hasTagVerif ? null : {
            status: tagVerifStatus,
            reviewerRole: tagRevRole,
            verifiedBy: tagRevName,
            verifiedDate: tagVerifDate,
            verifiedCategory: cat.name,
            reportedVolume: pVol,
            verifiedVolume: tagVerifiedVol,
            unit: cat.unit,
            comment: tagVerifStatus === "Perlu Perbaikan"
              ? ("Jumlah/volume di lapangan lebih besar dari laporan awal (" + pVol + " -> " + tagVerifiedVol + " " + cat.unit + "). Harap perbarui angka tagging & foto sudut lebar.")
              : ("Jenis masalah (" + cat.name + ") dan jumlah (" + pVol + " " + cat.unit + ") terverifikasi sesuai foto & kondisi blok " + blk.blok + ".")
          }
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

    // Partition 133 eligible blocks into 101 observed (all with >=1 finding) and 32 unobserved
    var hasInitialProb = {};
    problems.forEach(function (p) { hasInitialProb[p.blockKey] = true; });
    var maRef = (root.tnkeStore && root.tnkeStore.state && root.tnkeStore.state.monthlyAssessment)
      ? root.tnkeStore.state.monthlyAssessment : {};
    var unobsTargets = { "DIVISI 1": 9, "DIVISI 2": 7, "DIVISI 3": 8, "DIVISI 5": 5, "DIVISI 6": 3 };
    var unobservedBlockKeys = {};
    Object.keys(unobsTargets).forEach(function (div) {
      var need = unobsTargets[div];
      var candidates = (blocksByDiv[div] || []).filter(function (b) {
        if (hasInitialProb[b.compositeKey] || b.blok === "F-59") return false;
        var m = maRef[b.compositeKey];
        return !m || Number(m.combinedUniquePct || 0) < 100;
      });
      candidates.slice(-need).forEach(function (b) { unobservedBlockKeys[b.compositeKey] = true; });
    });

    var existingCountByBlock = {};
    problems.forEach(function (p) { existingCountByBlock[p.blockKey] = (existingCountByBlock[p.blockKey] || 0) + 1; });

    var extraIdx = 0;
    var obsBlkIdx = 0;
    masterBlocks.forEach(function (blk) {
      if (unobservedBlockKeys[blk.compositeKey]) return;
      obsBlkIdx++;
      var m = maRef[blk.compositeKey];
      var pctNow = m ? Number(m.combinedUniquePct || 0) : 0;
      var curCount = existingCountByBlock[blk.compositeKey] || 0;
      var desiredCount = pctNow >= 100
        ? [4, 5, 6, 3, 7, 5, 4, 6][obsBlkIdx % 8]
        : [1, 2, 1, 3, 2, 1, 4, 2, 1, 5, 2, 3][obsBlkIdx % 12];
      var toAdd = Math.max(curCount === 0 ? 1 : 0, desiredCount - curCount);

      for (var kAdd = 0; kAdd < toAdd; kAdd++) {
        extraIdx++;
        var cat = masterCats[(catSeq++) % masterCats.length];
        var pId = "PRB-" + String(pSeq++).padStart(3, "0");
        var apId = "AP-" + String(apSeq++).padStart(3, "0");
        // Keep ~67% completed, ~20% in_progress, ~13% scheduled
        var mod3 = extraIdx % 3;
        var stage = (mod3 !== 0) ? "completed" : ((extraIdx % 6 === 0) ? "scheduled" : "in_progress");
        var isPkkToHa = (cat.id === "SPT-02" || cat.id === "SPT-05" || cat.id === "SPT-07");
        var pVol = isPkkToHa
          ? +(([28, 34, 40][extraIdx % 3]) / 130).toFixed(2)
          : (cat.unit === "Ha"
            ? [1.2, 1.6, 2.0, 2.4][extraIdx % 4]
            : (cat.unit === "Pkk" ? [28, 34, 40][extraIdx % 3] : [2, 3, 4][extraIdx % 3]));
        var actualVol = stage === "completed" ? pVol : (stage === "in_progress" ? +(pVol * 0.5).toFixed(isPkkToHa ? 2 : 1) : 0);
        var dueStr = stage === "completed" ? "2026-09-25" : ("2026-10-" + String(12 + (extraIdx % 8)).padStart(2, "0"));
        var idDay = 3 + ((extraIdx * 3) % 26); // Sep 03 .. Sep 28 across W1..W4
        var pIdDate = "2026-09-" + String(idDay).padStart(2, "0");
        var catSens = cat.sensitivity || "Minor";
        var resolvedSens = (catSens === "Major / Minor") ? (extraIdx % 3 === 0 ? "Major" : "Minor") : catSens;

        actionPlans.push({
          id: apId,
          problemId: pId,
          estate: blk.estate,
          division: blk.divisi,
          block: blk.blok,
          blockKey: blk.compositeKey,
          categoryId: cat.id,
          categoryName: cat.name,
          action: "Penanganan " + cat.name + " blok " + blk.blok,
          pic: "Asisten " + blk.divisi,
          targetVolume: pVol,
          unit: cat.unit,
          targetDate: dueStr,
          stage: stage,
          createdDate: pIdDate,
          askepClosureVerification: null
        });
        if (actualVol > 0) {
          updates.push({
            actionId: apId,
            date: stage === "completed" ? "2026-09-26" : "2026-09-28",
            actualCumulative: actualVol,
            note: stage === "completed" ? "Realisasi selesai 100%" : "Progres lapangan 50%"
          });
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
          timeframe: cat.timeframe || "Short Term",
          sensitivity: resolvedSens,
          volume: pVol,
          unit: cat.unit,
          severity: resolvedSens,
          identifiedDate: pIdDate,
          period: "September 2026",
          actionPlanId: apId,
          note: "Temuan observasi " + cat.name + " pada blok " + blk.blok + " (" + blk.divisi + ")",
          reporter: "Asisten " + blk.divisi,
          askepTaggingVerification: null
        });
      }
    });

    // Skenario Uji: 2 Problem kategori sama di 1 blok (F-59) pada jalur tracking
    var f59Blk = masterBlocks.find(function (b) { return b.compositeKey === "TNKE|DIVISI 2|F-59"; });
    if (f59Blk) {
      var catUp = masterCats.find(function (c) { return c.id === "SPT-02"; }) || masterCats[1] || masterCats[0];
      var catPp = masterCats.find(function (c) { return c.id === "SPT-01"; }) || masterCats[0];

      // 1) Underpruning #1 di F-59 (sudah punya AP in_progress — konversi 35 Pkk / 130 = 0.27 Ha, realisasi 18 Pkk = 0.14 Ha)
      var pUp1 = "PRB-" + String(pSeq++).padStart(3, "0");
      var apUp1 = "AP-" + String(apSeq++).padStart(3, "0");
      var f59Up1Ha = +(35 / 130).toFixed(2);
      var f59Up1ActHa = +(18 / 130).toFixed(2);
      actionPlans.push({
        id: apUp1, problemId: pUp1, estate: f59Blk.estate, division: f59Blk.divisi, block: f59Blk.blok, blockKey: f59Blk.compositeKey,
        categoryId: catUp.id, categoryName: catUp.name, action: catUp.exampleAction,
        pic: "Asisten " + f59Blk.divisi, targetVolume: f59Up1Ha, unit: catUp.unit, targetDate: "2026-10-12", stage: "in_progress", createdDate: "2026-09-12", askepClosureVerification: null
      });
      updates.push({ actionId: apUp1, date: "2026-09-26", actualCumulative: f59Up1ActHa, note: "Skenario uji jalur Utara (" + f59Up1ActHa + "/" + f59Up1Ha + " Ha · setara 18/35 Pkk)" });
      problems.push({
        id: pUp1, estate: f59Blk.estate, division: f59Blk.divisi, block: f59Blk.blok, blockKey: f59Blk.compositeKey,
        categoryId: catUp.id, categoryKey: catUp.id, categoryName: catUp.name, timeframe: catUp.timeframe || "Short Term",
        sensitivity: "Major", volume: f59Up1Ha, unit: catUp.unit, severity: "Major", identifiedDate: "2026-09-12", period: "September 2026",
        actionPlanId: apUp1, note: "Skenario uji #1: Underpruning jalur tracking Utara F-59", reporter: "Asisten " + f59Blk.divisi, askepTaggingVerification: null
      });

      // 2) Underpruning #2 di F-59 (Belum ada AP — konversi 22 Pkk / 130 = 0.17 Ha)
      var pUp2 = "PRB-" + String(pSeq++).padStart(3, "0");
      var f59Up2Ha = +(22 / 130).toFixed(2);
      problems.push({
        id: pUp2, estate: f59Blk.estate, division: f59Blk.divisi, block: f59Blk.blok, blockKey: f59Blk.compositeKey,
        categoryId: catUp.id, categoryKey: catUp.id, categoryName: catUp.name, timeframe: catUp.timeframe || "Short Term",
        sensitivity: "Major", volume: f59Up2Ha, unit: catUp.unit, severity: "Major", identifiedDate: "2026-09-19", period: "September 2026",
        actionPlanId: null, note: "Skenario uji #2: Underpruning jalur tracking Selatan F-59 (belum ada AP)", reporter: "Asisten " + f59Blk.divisi, askepTaggingVerification: null
      });

      // 3) Pasar Pikul Semak #1 & #2 di F-59 (keduanya punya AP terpisah & ID unik)
      var pPp1 = "PRB-" + String(pSeq++).padStart(3, "0");
      var apPp1 = "AP-" + String(apSeq++).padStart(3, "0");
      actionPlans.push({
        id: apPp1, problemId: pPp1, estate: f59Blk.estate, division: f59Blk.divisi, block: f59Blk.blok, blockKey: f59Blk.compositeKey,
        categoryId: catPp.id, categoryName: catPp.name, action: catPp.exampleAction,
        pic: "Asisten " + f59Blk.divisi, targetVolume: 1.5, unit: catPp.unit, targetDate: "2026-10-14", stage: "scheduled", createdDate: "2026-09-14", askepClosureVerification: null
      });
      problems.push({
        id: pPp1, estate: f59Blk.estate, division: f59Blk.divisi, block: f59Blk.blok, blockKey: f59Blk.compositeKey,
        categoryId: catPp.id, categoryKey: catPp.id, categoryName: catPp.name, timeframe: catPp.timeframe || "Short Term",
        sensitivity: "Major", volume: 1.5, unit: catPp.unit, severity: "Major", identifiedDate: "2026-09-14", period: "September 2026",
        actionPlanId: apPp1, note: "Skenario uji #3: Pasar Pikul Semak jalur Barat F-59", reporter: "Asisten " + f59Blk.divisi, askepTaggingVerification: null
      });

      var pPp2 = "PRB-" + String(pSeq++).padStart(3, "0");
      var apPp2 = "AP-" + String(apSeq++).padStart(3, "0");
      actionPlans.push({
        id: apPp2, problemId: pPp2, estate: f59Blk.estate, division: f59Blk.divisi, block: f59Blk.blok, blockKey: f59Blk.compositeKey,
        categoryId: catPp.id, categoryName: catPp.name, action: catPp.exampleAction,
        pic: "Asisten " + f59Blk.divisi, targetVolume: 1.8, unit: catPp.unit, targetDate: "2026-09-25", stage: "completed", createdDate: "2026-09-08", askepClosureVerification: null
      });
      updates.push({ actionId: apPp2, date: "2026-09-25", actualCumulative: 1.8, note: "Skenario uji jalur Timur selesai 100%" });
      problems.push({
        id: pPp2, estate: f59Blk.estate, division: f59Blk.divisi, block: f59Blk.blok, blockKey: f59Blk.compositeKey,
        categoryId: catPp.id, categoryKey: catPp.id, categoryName: catPp.name, timeframe: catPp.timeframe || "Short Term",
        sensitivity: "Major", volume: 1.8, unit: catPp.unit, severity: "Major", identifiedDate: "2026-09-08", period: "September 2026",
        actionPlanId: apPp2, note: "Skenario uji #4: Pasar Pikul Semak jalur Timur F-59", reporter: "Asisten " + f59Blk.divisi, askepTaggingVerification: null
      });
    }

    // Assign dummy Severity (Ringan / Sedang / Berat) to every problem
    // Rules: Pokok Abnormal (SPT-12) = Berat only; Areal Banjir (SPT-03) = Sedang & Berat; others = Ringan, Sedang, Berat
    function getAllowedSeveritiesForCat(catId) {
      if (catId === "SPT-12") return ["Berat"];
      if (catId === "SPT-03") return ["Sedang", "Berat"];
      return ["Ringan", "Sedang", "Berat"];
    }
    problems.forEach(function (p, idx) {
      var allowed = getAllowedSeveritiesForCat(p.categoryId);
      var level = allowed[(idx * 7 + (p.block ? p.block.charCodeAt(0) : 0)) % allowed.length];
      var v = Number(p.volume) || 0;
      var sv = { ringan: 0, sedang: 0, berat: 0 };
      if (level === "Ringan") sv.ringan = v;
      else if (level === "Sedang") sv.sedang = v;
      else sv.berat = v;
      p.severityLevel = level;
      p.allowedSeverities = allowed;
      p.severityVolumes = sv;
      p.volLight = sv.ringan;
      p.volModerate = sv.sedang;
      p.volHeavy = sv.berat;
    });

    function addDaysIso(isoStr, days) {
      if (!isoStr) return "2026-10-15";
      var dt = new Date(isoStr + "T00:00:00Z");
      if (isNaN(dt.getTime())) return isoStr;
      dt.setUTCDate(dt.getUTCDate() + days);
      return dt.toISOString().slice(0, 10);
    }

    // Consolidate Action Plans per (blockKey + categoryId) so same-category problems in 1 block share 1 AP
    // Rule: merging a newer finding updates targetVolume, shifts targetDate to latest finding target, and logs changeHistory
    var probByIdSeed = {};
    problems.forEach(function (p) { probByIdSeed[p.id] = p; });
    var apByBlockCat = {};
    var consolidatedAps = [];
    var removedApMap = {};
    actionPlans.forEach(function (ap) {
      var p = probByIdSeed[ap.problemId];
      var cId = ap.categoryId || (p ? p.categoryId : "SPT-01");
      var grpKey = (ap.blockKey || "") + "|" + cId;
      if (!apByBlockCat[grpKey]) {
        ap.categoryId = cId;
        ap.categoryName = ap.categoryName || (p ? p.categoryName : "");
        ap.problemIds = p ? [p.id] : (ap.problemId ? [ap.problemId] : []);
        ap.problemCount = ap.problemIds.length;
        ap.changeHistory = [{
          date: ap.createdDate || (p ? p.identifiedDate : "2026-09-10"),
          type: "created",
          detail: "Action Plan dibuat untuk " + (p ? p.id : ap.problemId) + " (deadline: " + (ap.targetDate || "—") + ")"
        }];
        apByBlockCat[grpKey] = ap;
        consolidatedAps.push(ap);
      } else {
        var primary = apByBlockCat[grpKey];
        var oldDeadline = primary.targetDate;
        if (p) {
          if (primary.problemIds.indexOf(p.id) === -1) primary.problemIds.push(p.id);
          p.actionPlanId = primary.id;
        }
        primary.problemCount = primary.problemIds.length;
        primary.targetVolume = +((Number(primary.targetVolume) || 0) + (Number(ap.targetVolume) || 0)).toFixed(primary.unit === "Ha" ? 2 : 1);
        if (primary.stage === "completed" && ap.stage !== "completed") primary.stage = ap.stage;
        if (ap.stage === "in_progress" && primary.stage === "scheduled") primary.stage = "in_progress";
        var candDeadline = ap.targetDate || (p ? addDaysIso(p.identifiedDate, 28) : oldDeadline);
        if (candDeadline && (!oldDeadline || candDeadline > oldDeadline)) {
          primary.targetDate = candDeadline;
        } else if (oldDeadline && p && p.identifiedDate) {
          var latestTarget = addDaysIso(p.identifiedDate, 28);
          if (latestTarget > oldDeadline) primary.targetDate = latestTarget;
        }
        primary.changeHistory.push({
          date: (p && p.identifiedDate) || ap.createdDate || "2026-09-18",
          type: "merge",
          addedProblemId: p ? p.id : ap.problemId,
          oldTargetDate: oldDeadline,
          newTargetDate: primary.targetDate,
          detail: "Temuan " + (p ? p.id : ap.problemId) + " digabung (+" + (p ? p.volume : ap.targetVolume) + " " + primary.unit + ")" +
            (primary.targetDate !== oldDeadline ? " · deadline diperbarui " + oldDeadline + " → " + primary.targetDate : "")
        });
        removedApMap[ap.id] = primary.id;
      }
    });
    if (Object.keys(removedApMap).length > 0) {
      var mergedUpdatesByAp = {};
      updates.forEach(function (u) {
        var targetApId = removedApMap[u.actionId] || u.actionId;
        u.actionId = targetApId;
        if (!mergedUpdatesByAp[targetApId]) mergedUpdatesByAp[targetApId] = u;
        else {
          mergedUpdatesByAp[targetApId].actualCumulative = +((Number(mergedUpdatesByAp[targetApId].actualCumulative) || 0) + (Number(u.actualCumulative) || 0)).toFixed(2);
          if (u.date > mergedUpdatesByAp[targetApId].date) mergedUpdatesByAp[targetApId].date = u.date;
        }
      });
      updates = Object.keys(mergedUpdatesByAp).map(function (k) { return mergedUpdatesByAp[k]; });
      actionPlans = consolidatedAps;
    }

    // Auto-link any problem without actionPlanId if its (blockKey + categoryId) already has a Tindak Lanjut
    // Follows Rule #4: deadline updates to target completion of latest finding + logged in changeHistory
    problems.forEach(function (p) {
      if (p.actionPlanId) return;
      var grpKey = (p.blockKey || "") + "|" + p.categoryId;
      var sharedAp = apByBlockCat[grpKey];
      if (sharedAp) {
        var oldDeadline = sharedAp.targetDate;
        p.actionPlanId = sharedAp.id;
        if (!Array.isArray(sharedAp.problemIds)) sharedAp.problemIds = sharedAp.problemId ? [sharedAp.problemId] : [];
        if (sharedAp.problemIds.indexOf(p.id) === -1) sharedAp.problemIds.push(p.id);
        sharedAp.problemCount = sharedAp.problemIds.length;
        sharedAp.targetVolume = +((Number(sharedAp.targetVolume) || 0) + (Number(p.volume) || 0)).toFixed(sharedAp.unit === "Ha" ? 2 : 1);
        var newTarget = addDaysIso(p.identifiedDate || "2026-09-19", 30);
        if (newTarget && (!oldDeadline || newTarget > oldDeadline)) {
          sharedAp.targetDate = newTarget;
        }
        if (!Array.isArray(sharedAp.changeHistory)) sharedAp.changeHistory = [];
        sharedAp.changeHistory.push({
          date: p.identifiedDate || "2026-09-19",
          type: "merge",
          addedProblemId: p.id,
          oldTargetDate: oldDeadline,
          newTargetDate: sharedAp.targetDate,
          detail: "Temuan terbaru " + p.id + " digabung (+" + p.volume + " " + sharedAp.unit + ")" +
            (sharedAp.targetDate !== oldDeadline ? " · deadline diperbarui " + oldDeadline + " → " + sharedAp.targetDate : "")
        });
      }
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

    return {
      masterBlocks: masterBlocks,
      masterCategories: masterCats,
      catById: catById,
      problems: problems,
      actionPlans: actionPlans,
      updates: updates,
      sampling: sampling,
      months24: months24,
      production: production,
      unobservedBlockKeys: unobservedBlockKeys
    };
  }

  function pointInRing(lat, lng, ring) {
    var inside = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][1], yi = ring[i][0];
      var xj = ring[j][1], yj = ring[j][0];
      var intersect = ((yi > lng) !== (yj > lng)) && (lat < (xj - xi) * (lng - yi) / ((yj - yi) || 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInPolygon(lat, lng, geom) {
    if (!geom || !geom.coordinates || lat == null || lng == null) return false;
    if (geom.type === "Polygon") return pointInRing(lat, lng, geom.coordinates[0]);
    if (geom.type === "MultiPolygon") {
      return geom.coordinates.some(function (poly) { return pointInRing(lat, lng, poly[0]); });
    }
    return false;
  }

  function findInteriorPoint(geom, seedIdx) {
    if (!geom || !geom.coordinates) return null;
    var ring = geom.type === "Polygon" ? geom.coordinates[0] : geom.coordinates[0][0];
    if (!ring || !ring.length) return null;
    var minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
    var sLat = 0, sLng = 0;
    ring.forEach(function (pt) {
      sLng += pt[0]; sLat += pt[1];
      if (pt[1] < minLat) minLat = pt[1];
      if (pt[1] > maxLat) maxLat = pt[1];
      if (pt[0] < minLng) minLng = pt[0];
      if (pt[0] > maxLng) maxLng = pt[0];
    });
    var cLat = sLat / ring.length, cLng = sLng / ring.length;
    var candidates = [];
    for (var g = 1; g <= 4; g++) {
      var frac = (0.25 + ((seedIdx + g) % 5) * 0.12);
      var lat1 = minLat + (maxLat - minLat) * frac;
      var lng1 = minLng + (maxLng - minLng) * (0.3 + ((seedIdx * 3 + g) % 4) * 0.14);
      candidates.push([lat1, lng1]);
    }
    candidates.push([cLat, cLng]);
    for (var r = 0.2; r <= 0.8; r += 0.15) {
      for (var c = 0.2; c <= 0.8; c += 0.15) {
        candidates.push([minLat + (maxLat - minLat) * r, minLng + (maxLng - minLng) * c]);
      }
    }
    for (var i = 0; i < candidates.length; i++) {
      if (pointInPolygon(candidates[i][0], candidates[i][1], geom)) {
        return { lat: +candidates[i][0].toFixed(6), lng: +candidates[i][1].toFixed(6) };
      }
    }
    return { lat: +cLat.toFixed(6), lng: +cLng.toFixed(6) };
  }

  function ensureProblemCoordinates(store) {
    var geoFeats = (root.TNKE_GEOJSON && Array.isArray(root.TNKE_GEOJSON.features)) ? root.TNKE_GEOJSON.features : [];
    var polyByKey = {};
    geoFeats.forEach(function (f) {
      if (f && f.properties && f.properties.blok && f.geometry) {
        var key = (f.properties.estate || "TNKE") + "|" + f.properties.divisi + "|" + f.properties.blok;
        polyByKey[key] = f.geometry;
      }
    });
    var qgisFeats = (root.TNKE_PROBLEM_TAGS_GEOJSON && Array.isArray(root.TNKE_PROBLEM_TAGS_GEOJSON.features))
      ? root.TNKE_PROBLEM_TAGS_GEOJSON.features
      : [];
    var qgisByBlock = {};
    qgisFeats.forEach(function (f) {
      if (f && f.properties && f.properties.blok && f.geometry && Array.isArray(f.geometry.coordinates)) {
        var b = f.properties.blok;
        if (!qgisByBlock[b]) qgisByBlock[b] = [];
        qgisByBlock[b].push(f.geometry.coordinates);
      }
    });
    store.problems.forEach(function (p, idx) {
      var geom = polyByKey[p.blockKey];
      if (!geom) return;
      if (p.lat != null && p.lng != null && pointInPolygon(p.lat, p.lng, geom)) return;
      var qList = qgisByBlock[p.block] || [];
      for (var qi = 0; qi < qList.length; qi++) {
        var coord = qList[(idx + qi) % qList.length];
        if (pointInPolygon(coord[1], coord[0], geom)) {
          p.lat = +coord[1].toFixed(6);
          p.lng = +coord[0].toFixed(6);
          return;
        }
      }
      var pt = findInteriorPoint(geom, idx);
      if (pt) { p.lat = pt.lat; p.lng = pt.lng; }
    });
  }

  var _store = null;
  function ensureStore() {
    if (!_store) {
      _store = buildDemoStore();
      applySharedTx(_store);
      ensureProblemCoordinates(_store);
    }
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
    if (diffDays < 0) return { bucket: "overdue", diffDays: diffDays, label: "Lewat tenggat " + Math.abs(diffDays) + " hari" };
    if (diffDays <= 7) return { bucket: "due_soon", diffDays: diffDays, label: diffDays === 0 ? "Mendekati tenggat (hari ini)" : (diffDays + " hari") };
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

      var progVal = progress != null ? progress : 0;
      var probRef = problemMap[ap.problemId] || {};
      var catMeta = st.catById[probRef.categoryId || ap.categoryId] || {};
      var timeframe = probRef.timeframe || catMeta.timeframe || "Short Term";
      var tfNorm = String(timeframe).toLowerCase();
      var tfScore = tfNorm.indexOf("short") >= 0 ? 3 : (tfNorm.indexOf("very") >= 0 ? 1 : 2);
      var dueScore = (dl.diffDays != null && dl.diffDays <= 7) ? 3 : 1;
      var volScore = (progVal <= 80) ? 3 : 1;
      var priorityScore = dueScore + volScore + tfScore; // 3..9
      var matrixPriority = priorityScore >= 8 ? 1 : (priorityScore >= 6 ? 2 : (priorityScore >= 4 ? 3 : 4));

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
        progress: progVal,
        timeframe: timeframe,
        priorityScore: priorityScore,
        matrixPriority: matrixPriority,
        matrixLabel: "P" + matrixPriority,
        stage: ap.stage,
        targetDate: ap.targetDate,
        deadlineBucket: dl.bucket,
        diffDays: dl.diffDays,
        deadlineLabel: dl.label,
        askepClosureVerification: ap.askepClosureVerification || null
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
      if (a.matrixPriority !== b.matrixPriority) return a.matrixPriority - b.matrixPriority;
      if ((b.priorityScore || 0) !== (a.priorityScore || 0)) return (b.priorityScore || 0) - (a.priorityScore || 0);
      var aMiss = a.diffDays == null ? 1 : 0;
      var bMiss = b.diffDays == null ? 1 : 0;
      if (aMiss !== bMiss) return aMiss - bMiss;
      if (aMiss === 0 && a.diffDays !== b.diffDays) return a.diffDays - b.diffDays;
      if (a.progress !== b.progress) return a.progress - b.progress;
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

    // Build Block-Based Management Summary: Problem Groups per (Blok + Kategori) -> Blocks -> Divisions
    var enrichedApById = {};
    enrichedAPs.forEach(function (a) { enrichedApById[a.id] = a; });
    var blockActMap = {};
    var groupMap = {};
    scopedProblems.forEach(function (p) {
      var bk = p.blockKey;
      var gKey = bk + "|" + p.categoryId;
      if (!blockActMap[bk]) {
        blockActMap[bk] = {
          blockKey: bk,
          block: p.block,
          division: p.division,
          estate: p.estate || "TNKE",
          totalProblems: 0,
          completedProblems: 0,
          inProgressProblems: 0,
          scheduledProblems: 0,
          withoutApProblems: 0,
          overdueCount: 0,
          dueSoonCount: 0,
          safeCount: 0,
          apMap: {},
          catSet: {},
          groupKeys: [],
          problems: []
        };
      }
      var rec = blockActMap[bk];
      rec.totalProblems++;
      rec.catSet[p.categoryName] = true;
      var apObj = p.actionPlanId ? enrichedApById[p.actionPlanId] : null;
      var stg = apObj ? apObj.stage : "belum_direncanakan";
      if (stg === "completed") rec.completedProblems++;
      else if (stg === "in_progress") rec.inProgressProblems++;
      else if (stg === "scheduled") rec.scheduledProblems++;
      else rec.withoutApProblems++;

      if (apObj && !rec.apMap[apObj.id]) {
        rec.apMap[apObj.id] = apObj;
        if (apObj.stage !== "completed") {
          if (apObj.deadlineBucket === "overdue") rec.overdueCount++;
          else if (apObj.deadlineBucket === "due_soon") rec.dueSoonCount++;
          else rec.safeCount++;
        }
      }

      var probItem = {
        id: p.id,
        categoryId: p.categoryId,
        categoryName: p.categoryName,
        severity: p.severity,
        severityLevel: p.severityLevel || "Sedang",
        volume: p.volume,
        unit: p.unit,
        identifiedDate: p.identifiedDate,
        note: p.note || "",
        actionPlanId: p.actionPlanId || null,
        stage: stg
      };
      rec.problems.push(probItem);

      if (!groupMap[gKey]) {
        groupMap[gKey] = {
          groupKey: gKey,
          blockKey: bk,
          block: p.block,
          division: p.division,
          categoryId: p.categoryId,
          categoryName: p.categoryName,
          unit: p.unit,
          totalVolume: 0,
          problemIds: [],
          problems: [],
          actionPlan: apObj || null,
          status: stg,
          targetDate: apObj ? apObj.targetDate : null,
          deadlineBucket: apObj ? apObj.deadlineBucket : "none",
          changeHistory: (apObj && Array.isArray(apObj.changeHistory)) ? apObj.changeHistory : []
        };
        rec.groupKeys.push(gKey);
      }
      var grp = groupMap[gKey];
      grp.problemIds.push(p.id);
      grp.problems.push(probItem);
      grp.totalVolume = +(grp.totalVolume + (Number(p.volume) || 0)).toFixed(p.unit === "Ha" ? 2 : 1);
      if (apObj && !grp.actionPlan) {
        grp.actionPlan = apObj;
        grp.status = apObj.stage;
        grp.targetDate = apObj.targetDate;
        grp.deadlineBucket = apObj.deadlineBucket;
        grp.changeHistory = Array.isArray(apObj.changeHistory) ? apObj.changeHistory : [];
      }
    });

    var problemGroups = Object.keys(groupMap).map(function (gk) {
      var g = groupMap[gk];
      g.isMerged = g.problemIds.length > 1;
      g.hasDeadlineUpdate = g.changeHistory.some(function (h) { return h.type === "merge" && h.oldTargetDate && h.newTargetDate && h.oldTargetDate !== h.newTargetDate; });
      return g;
    });

    var groupSummary = {
      totalGroups: problemGroups.length,
      belumDirencanakan: problemGroups.filter(function (g) { return g.status === "belum_direncanakan"; }).length,
      scheduled: problemGroups.filter(function (g) { return g.status === "scheduled"; }).length,
      inProgress: problemGroups.filter(function (g) { return g.status === "in_progress"; }).length,
      completed: problemGroups.filter(function (g) { return g.status === "completed"; }).length,
      mergedGroups: problemGroups.filter(function (g) { return g.isMerged; }).length,
      unplannedBlocks: []
    };
    var unplannedBlkSeen = {};
    problemGroups.forEach(function (g) {
      if (g.status === "belum_direncanakan" && !unplannedBlkSeen[g.blockKey]) {
        unplannedBlkSeen[g.blockKey] = true;
        groupSummary.unplannedBlocks.push({ blockKey: g.blockKey, block: g.block, division: g.division, categoryName: g.categoryName });
      }
    });

    var blockActionRecords = Object.keys(blockActMap).map(function (bk) {
      var r = blockActMap[bk];
      var aps = Object.keys(r.apMap).map(function (aid) { return r.apMap[aid]; });
      var groups = r.groupKeys.map(function (gk) { return groupMap[gk]; });
      var totalGroups = groups.length;
      var completedGroups = groups.filter(function (g) { return g.status === "completed"; }).length;
      var belumGroups = groups.filter(function (g) { return g.status === "belum_direncanakan"; }).length;
      var progPct = r.totalProblems > 0 ? Math.round((r.completedProblems / r.totalProblems) * 100) : 0;
      var bStage = (r.completedProblems === r.totalProblems && r.totalProblems > 0)
        ? "completed"
        : (r.withoutApProblems === r.totalProblems ? "without_ap" : "in_progress");
      var earliestTarget = aps.filter(function (a) { return a.stage !== "completed" && a.targetDate; })
        .map(function (a) { return a.targetDate; }).sort()[0] || null;
      var worstDl = bStage === "completed"
        ? "completed"
        : (r.overdueCount > 0 ? "overdue" : (r.dueSoonCount > 0 ? "due_soon" : "safe"));
      var hasMerged = groups.some(function (g) { return g.isMerged; });
      var hasDlUpdate = groups.some(function (g) { return g.hasDeadlineUpdate; });

      // Matriks Prioritas Blok = prioritas tertinggi dari item aktif di dalam blok (konsisten 1:1 saat drill-down)
      var activeApsInBlk = aps.filter(function (a) { return a.stage !== "completed"; });
      var priorityScore = 0;
      if (bStage !== "completed") {
        activeApsInBlk.forEach(function (a) {
          var s = Number(a.priorityScore) || 3;
          if (s > priorityScore) priorityScore = s;
        });
        groups.forEach(function (g) {
          if (g.status !== "belum_direncanakan") return;
          var cMeta = st.catById[g.categoryId] || {};
          var tfStr = String(cMeta.timeframe || "Short Term").toLowerCase();
          var gTfScore = tfStr.indexOf("short") >= 0 ? 3 : (tfStr.indexOf("very") >= 0 ? 1 : 2);
          var gScore = 3 + 3 + gTfScore; // belum direncanakan -> due=3, vol=3
          if (gScore > priorityScore) priorityScore = gScore;
        });
        if (priorityScore === 0) priorityScore = 3;
      }
      var matrixPriority = priorityScore >= 8 ? 1 : (priorityScore >= 6 ? 2 : (priorityScore >= 4 ? 3 : 4));
      var attentionScore = (priorityScore * 100) + (r.overdueCount * 50) + (belumGroups * 20) + (100 - progPct);
      return {
        blockKey: r.blockKey,
        block: r.block,
        division: r.division,
        estate: r.estate,
        totalProblems: r.totalProblems,
        completedProblems: r.completedProblems,
        inProgressProblems: r.inProgressProblems,
        scheduledProblems: r.scheduledProblems,
        withoutApProblems: r.withoutApProblems,
        totalGroups: totalGroups,
        completedGroups: completedGroups,
        belumDirencanakanGroups: belumGroups,
        progressPct: progPct,
        blockStage: bStage,
        overdueCount: r.overdueCount,
        dueSoonCount: r.dueSoonCount,
        safeCount: r.safeCount,
        worstDeadlineBucket: worstDl,
        hasMergedGroup: hasMerged,
        hasDeadlineUpdate: hasDlUpdate,
        priorityScore: priorityScore,
        matrixPriority: matrixPriority,
        matrixLabel: "P" + matrixPriority,
        attentionScore: attentionScore,
        targetDate: earliestTarget,
        actionPlanCount: aps.length,
        actionPlans: aps,
        groups: groups,
        categories: Object.keys(r.catSet),
        problems: r.problems
      };
    }).sort(function (a, b) {
      if (a.matrixPriority !== b.matrixPriority) return a.matrixPriority - b.matrixPriority;
      if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
      if (b.overdueCount !== a.overdueCount) return b.overdueCount - a.overdueCount;
      if (a.progressPct !== b.progressPct) return a.progressPct - b.progressPct;
      if (b.totalProblems !== a.totalProblems) return b.totalProblems - a.totalProblems;
      return a.block.localeCompare(b.block);
    });

    // Division-level block completion heatmap: [0%, 1-29%, 30-59%, 60-99%, 100%]
    var actDivMap = {};
    blockActionRecords.forEach(function (b) {
      var dName = b.division || "Lainnya";
      if (!actDivMap[dName]) {
        actDivMap[dName] = { division: dName, totalBlocks: 0, completedBlocks: 0, buckets: [0, 0, 0, 0, 0] };
      }
      var dv = actDivMap[dName];
      dv.totalBlocks++;
      if (b.progressPct >= 100) { dv.completedBlocks++; dv.buckets[4]++; }
      else if (b.progressPct >= 60) dv.buckets[3]++;
      else if (b.progressPct >= 30) dv.buckets[2]++;
      else if (b.progressPct > 0) dv.buckets[1]++;
      else dv.buckets[0]++;
    });
    var blockDivisions = Object.keys(actDivMap).sort(function (a, b) {
      return a.localeCompare(b, undefined, { numeric: true });
    }).map(function (dn) { return actDivMap[dn]; });

    var blkCompleted = blockActionRecords.filter(function (b) { return b.blockStage === "completed"; }).length;
    var blkWithoutAp = blockActionRecords.filter(function (b) { return b.blockStage === "without_ap"; }).length;
    var blkInProgress = blockActionRecords.length - blkCompleted - blkWithoutAp;
    var blkOverdue = blockActionRecords.filter(function (b) { return b.worstDeadlineBucket === "overdue"; }).length;
    var blkDueSoon = blockActionRecords.filter(function (b) { return b.worstDeadlineBucket === "due_soon"; }).length;
    var blkSafe = blockActionRecords.filter(function (b) { return b.worstDeadlineBucket === "safe"; }).length;
    var blockDeadlineSummary = {
      activeBlocks: blkOverdue + blkDueSoon + blkSafe,
      activeAps: scheduled + inProgress,
      overdueBlocks: blkOverdue,
      overdueAps: overdue,
      dueSoonBlocks: blkDueSoon,
      dueSoonAps: dueSoon,
      safeBlocks: blkSafe,
      safeAps: safe + unknownDeadline
    };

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
        records: enrichedAPs,
        problemGroups: problemGroups,
        groupSummary: groupSummary,
        blockRecords: blockActionRecords,
        blockDivisions: blockDivisions,
        blockDeadlineSummary: blockDeadlineSummary,
        blockSummary: {
          totalBlocks: blockActionRecords.length,
          completedBlocks: blkCompleted,
          inProgressBlocks: blkInProgress,
          withoutApBlocks: blkWithoutAp,
          overdueBlocks: blkOverdue,
          completionPct: formatPct(blkCompleted, blockActionRecords.length)
        }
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

    // Rolling 12-month window (trailing 12 complete months ending at targetYm)
    var mIdx = st.months24.findIndex(function (m) { return m.key === targetYm; });
    var winKeys = {};
    var winStart = mIdx >= 11 ? (mIdx - 11) : 0;
    var winEnd = mIdx >= 0 ? mIdx : (st.months24.length - 1);
    for (var w = winStart; w <= winEnd; w++) {
      winKeys[st.months24[w].key] = true;
    }

    var rollingByBlock = {};
    var rollingWinAct = 0, rollingWinProj = 0, rollingWinPot = 0;
    st.production.forEach(function (r) {
      if (!winKeys[r.month] || !blockKeys[r.blockKey]) return;
      if (!rollingByBlock[r.blockKey]) {
        rollingByBlock[r.blockKey] = { actTon: 0, projTon: 0, potTon: 0, areaHa: r.areaHa };
      }
      rollingByBlock[r.blockKey].actTon += r.actualTon;
      rollingByBlock[r.blockKey].projTon += r.projectionTon;
      rollingByBlock[r.blockKey].potTon += r.potentialTon;
      rollingWinAct += r.actualTon;
      rollingWinProj += r.projectionTon;
      rollingWinPot += r.potentialTon;
    });

    var rollingYph = sumArea > 0 ? +(rollingWinAct / sumArea).toFixed(2) : null;
    var rollingProjYph = sumArea > 0 ? +(rollingWinProj / sumArea).toFixed(2) : null;
    var rollingPotYph = sumArea > 0 ? +(rollingWinPot / sumArea).toFixed(2) : null;

    // Comparison items (Divisions when all, Blocks when single division)
    var comparisonItems = [];
    if (normDiv === "all") {
      var byDiv = {};
      monthRecords.forEach(function (r) {
        if (!byDiv[r.divisi]) byDiv[r.divisi] = { key: r.divisi, label: r.divisi, act: 0, proj: 0, pot: 0, area: 0, rAct: 0, rProj: 0, rPot: 0, openProbs: 0 };
        byDiv[r.divisi].act += r.actualTon;
        byDiv[r.divisi].proj += r.projectionTon;
        byDiv[r.divisi].pot += r.potentialTon;
        byDiv[r.divisi].area += r.areaHa;
        byDiv[r.divisi].openProbs += (probMap[r.blockKey] || 0);
        var rbDiv = rollingByBlock[r.blockKey];
        if (rbDiv) {
          byDiv[r.divisi].rAct += rbDiv.actTon;
          byDiv[r.divisi].rProj += rbDiv.projTon;
          byDiv[r.divisi].rPot += rbDiv.potTon;
        }
      });
      comparisonItems = Object.keys(byDiv).sort().map(function (k) {
        var d = byDiv[k];
        var rActYph = d.area > 0 ? +(d.rAct / d.area).toFixed(2) : null;
        var rProjYph = d.area > 0 ? +(d.rProj / d.area).toFixed(2) : null;
        var rPotYph = d.area > 0 ? +(d.rPot / d.area).toFixed(2) : null;
        var rActPct = formatPct(d.rAct, d.rPot);
        var actPct = formatPct(d.act, d.pot);
        return {
          key: d.key,
          label: d.label,
          actualPct: actPct,
          projPct: formatPct(d.proj, d.pot),
          gapPct: actPct != null ? +(Math.max(0, 100 - actPct)).toFixed(1) : null,
          actualYph: d.area > 0 ? +(d.act / d.area).toFixed(2) : null,
          projYph: d.area > 0 ? +(d.proj / d.area).toFixed(2) : null,
          potYph: d.area > 0 ? +(d.pot / d.area).toFixed(2) : null,
          rollingActualYph: rActYph,
          rollingProjYph: rProjYph,
          rollingPotYph: rPotYph,
          rollingGapYph: (rPotYph != null && rActYph != null) ? +(Math.max(0, rPotYph - rActYph)).toFixed(2) : null,
          rollingActualPct: rActPct,
          rollingProjPct: formatPct(d.rProj, d.rPot),
          rollingGapPct: rActPct != null ? +(Math.max(0, 100 - rActPct)).toFixed(1) : null,
          activeProblems: d.openProbs,
          areaHa: +d.area.toFixed(1)
        };
      });
    } else {
      comparisonItems = monthRecords.slice(0, 8).map(function (r) {
        var actPct = formatPct(r.actualTon, r.potentialTon);
        return {
          key: r.blok,
          blockKey: r.blockKey,
          label: r.blok,
          division: r.divisi,
          actualPct: actPct,
          projPct: formatPct(r.projectionTon, r.potentialTon),
          gapPct: actPct != null ? +(Math.max(0, 100 - actPct)).toFixed(1) : null,
          actualYph: r.areaHa > 0 ? +(r.actualTon / r.areaHa).toFixed(2) : null,
          projYph: r.areaHa > 0 ? +(r.projectionTon / r.areaHa).toFixed(2) : null,
          areaHa: r.areaHa
        };
      });
    }

    var blockItems = monthRecords.map(function (r) {
      var actPct = formatPct(r.actualTon, r.potentialTon);
      var projPct = formatPct(r.projectionTon, r.potentialTon);
      var rb = rollingByBlock[r.blockKey] || { actTon: r.actualTon * 12, projTon: r.projectionTon * 12, potTon: r.potentialTon * 12, areaHa: r.areaHa };
      var rActYph = rb.areaHa > 0 ? +(rb.actTon / rb.areaHa).toFixed(1) : null;
      var rProjYph = rb.areaHa > 0 ? +(rb.projTon / rb.areaHa).toFixed(1) : null;
      var rPotYph = rb.areaHa > 0 ? +(rb.potTon / rb.areaHa).toFixed(1) : null;
      // Gap = Actual vs Potensi (12M)
      var rGapYph = (rPotYph != null && rActYph != null) ? +(Math.max(0, rPotYph - rActYph)).toFixed(1) : null;
      var rActPct = formatPct(rb.actTon, rb.potTon);
      var rProjPct = formatPct(rb.projTon, rb.potTon);
      var rGapPct = rActPct != null ? +(Math.max(0, 100 - rActPct)).toFixed(1) : null;
      var prioMeta = (rActPct == null)
        ? { rank: 9, tier: "P5", label: "—", targetPct: 80 }
        : ((rActPct >= 77 && rActPct < 80)
          ? { rank: 1, tier: "P1", label: "P1 · A80", targetPct: 80 }
          : ((rActPct >= 57 && rActPct < 60)
            ? { rank: 2, tier: "P2", label: "P2 · A60", targetPct: 60 }
            : ((rActPct >= 60 && rActPct < 77)
              ? { rank: 3, tier: "P3", label: "P3 · U80", targetPct: 80 }
              : (rActPct < 57
                ? { rank: 4, tier: "P4", label: "P4 · U60", targetPct: 60 }
                : { rank: 5, tier: "P5", label: "P5 · A80+", targetPct: 100 }))));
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
        gapPct: actPct != null ? +(Math.max(0, 100 - actPct)).toFixed(1) : null,
        actualYph: r.areaHa > 0 ? +(r.actualTon / r.areaHa).toFixed(2) : null,
        projYph: r.areaHa > 0 ? +(r.projectionTon / r.areaHa).toFixed(2) : null,
        potYph: r.areaHa > 0 ? +(r.potentialTon / r.areaHa).toFixed(2) : null,
        rollingActualYph: rActYph,
        rollingProjYph: rProjYph,
        rollingPotYph: rPotYph,
        rollingGapYph: rGapYph,
        rollingActualPct: rActPct,
        rollingProjPct: rProjPct,
        rollingGapPct: rGapPct,
        priorityRank: prioMeta.rank,
        priorityTier: prioMeta.tier,
        priorityLabel: prioMeta.label,
        priorityTargetPct: prioMeta.targetPct,
        activeProblems: probMap[r.blockKey] || 0
      };
    });

    var attentionBlocks = blockItems.slice().sort(function (a, b) {
      var aHas = (a.activeProblems || 0) > 0 ? 1 : 0;
      var bHas = (b.activeProblems || 0) > 0 ? 1 : 0;
      if (a.priorityRank !== b.priorityRank) return a.priorityRank - b.priorityRank;
      if (bHas !== aHas) return bHas - aHas;
      // Within P1..P4 (<80%): closest to upper target (highest %) comes first
      if (a.priorityRank <= 4) return (b.rollingActualPct || 0) - (a.rollingActualPct || 0);
      return (b.rollingGapYph || 0) - (a.rollingGapYph || 0);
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
        rolling12mProjYph: rollingProjYph,
        rolling12mPotYph: rollingPotYph,
        rolling12mGapYph: (rollingPotYph != null && rollingYph != null) ? +(Math.max(0, rollingPotYph - rollingYph)).toFixed(2) : null,
        rolling12mActualPct: formatPct(rollingWinAct, rollingWinPot),
        rolling12mProjPct: formatPct(rollingWinProj, rollingWinPot),
        rolling12mGapPct: formatPct(rollingWinAct, rollingWinPot) != null ? +(Math.max(0, 100 - formatPct(rollingWinAct, rollingWinPot))).toFixed(1) : null,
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
          var roll12Proj = null;
          if (k >= 11 && mArea > 0) {
            var wKeys = {};
            for (var wk = k - 11; wk <= k; wk++) wKeys[st.months24[wk].key] = true;
            var wAct = 0, wProj = 0;
            st.production.forEach(function (r) {
              if (wKeys[r.month] && blockKeys[r.blockKey]) { wAct += r.actualTon; wProj += r.projectionTon; }
            });
            roll12 = +(wAct / mArea).toFixed(2);
            roll12Proj = +(wProj / mArea).toFixed(2);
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
            rolling12mProjYph: roll12Proj,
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

  var SHARED_TX_KEY = "SPT_SHARED_TX_V1";

  function loadSharedTx() {
    try {
      if (typeof localStorage === "undefined") return null;
      var raw = localStorage.getItem(SHARED_TX_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveSharedTx(tx) {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(SHARED_TX_KEY, JSON.stringify(tx));
    } catch (e) {}
  }

  function recordSharedTx(mutator) {
    var tx = loadSharedTx() || { addedProblems: [], addedAps: [], apPatches: {}, addedUpdates: [], probReviews: {}, apReviews: {} };
    mutator(tx);
    saveSharedTx(tx);
  }

  function applySharedTx(st) {
    var tx = loadSharedTx();
    if (!tx) return;
    if (Array.isArray(tx.addedProblems)) {
      tx.addedProblems.forEach(function (p) {
        if (!st.problems.some(function (x) { return x.id === p.id; })) {
          st.problems.push(p);
        }
      });
    }
    if (Array.isArray(tx.addedAps)) {
      tx.addedAps.forEach(function (ap) {
        if (!st.actionPlans.some(function (x) { return x.id === ap.id; })) {
          st.actionPlans.push(ap);
        }
        var pr = st.problems.find(function (p) { return p.id === ap.problemId; });
        if (pr) pr.actionPlanId = ap.id;
      });
    }
    if (tx.apPatches) {
      Object.keys(tx.apPatches).forEach(function (apId) {
        var ap = st.actionPlans.find(function (a) { return a.id === apId; });
        if (ap) Object.assign(ap, tx.apPatches[apId]);
      });
    }
    if (Array.isArray(tx.addedUpdates)) {
      tx.addedUpdates.forEach(function (u) { st.updates.push(u); });
    }
    if (tx.probReviews) {
      Object.keys(tx.probReviews).forEach(function (pId) {
        var pr = st.problems.find(function (p) { return p.id === pId; });
        if (pr) pr.askepTaggingVerification = tx.probReviews[pId];
      });
    }
    if (tx.apReviews) {
      Object.keys(tx.apReviews).forEach(function (apId) {
        var ap = st.actionPlans.find(function (a) { return a.id === apId; });
        if (ap) ap.askepClosureVerification = tx.apReviews[apId];
      });
    }
  }

  function createActionPlanForProblem(problemId, payload) {
    var st = ensureStore();
    var prob = st.problems.find(function (p) { return p.id === problemId; });
    if (!prob) throw new Error("Problem tidak ditemukan: " + problemId);
    if (prob.actionPlanId) {
      var alreadyAp = st.actionPlans.find(function (ap) { return ap.id === prob.actionPlanId; });
      if (alreadyAp) throw new Error("Problem ini sudah terhubung ke Action Plan (" + alreadyAp.id + ").");
    }

    // Check if an Action Plan already exists for the same (Blok + Kategori)
    var existingBlockCatAp = st.actionPlans.find(function (ap) {
      var apCatId = ap.categoryId || (st.problems.find(function (p) { return p.id === ap.problemId; }) || {}).categoryId;
      return ap.blockKey === prob.blockKey && apCatId === prob.categoryId;
    });
    if (existingBlockCatAp) {
      var oldTarget = existingBlockCatAp.targetDate;
      if (!Array.isArray(existingBlockCatAp.problemIds)) {
        existingBlockCatAp.problemIds = existingBlockCatAp.problemId ? [existingBlockCatAp.problemId] : [];
      }
      if (existingBlockCatAp.problemIds.indexOf(prob.id) === -1) {
        existingBlockCatAp.problemIds.push(prob.id);
      }
      existingBlockCatAp.problemCount = existingBlockCatAp.problemIds.length;
      existingBlockCatAp.targetVolume = +((Number(existingBlockCatAp.targetVolume) || 0) + (Number(prob.volume) || 0)).toFixed(existingBlockCatAp.unit === "Ha" ? 2 : 1);
      if (existingBlockCatAp.stage === "completed") existingBlockCatAp.stage = "in_progress";
      if (payload && payload.targetDate && (!oldTarget || payload.targetDate > oldTarget)) {
        existingBlockCatAp.targetDate = payload.targetDate;
      }
      if (!Array.isArray(existingBlockCatAp.changeHistory)) existingBlockCatAp.changeHistory = [];
      existingBlockCatAp.changeHistory.push({
        date: prob.identifiedDate || EVAL_CUTOFF,
        type: "merge",
        addedProblemId: prob.id,
        oldTargetDate: oldTarget,
        newTargetDate: existingBlockCatAp.targetDate,
        detail: "Temuan " + prob.id + " digabung (+" + prob.volume + " " + existingBlockCatAp.unit + ")" +
          (existingBlockCatAp.targetDate !== oldTarget ? " · deadline diperbarui " + oldTarget + " → " + existingBlockCatAp.targetDate : "")
      });
      prob.actionPlanId = existingBlockCatAp.id;
      recordSharedTx(function (tx) {
        tx.apPatches[existingBlockCatAp.id] = {
          problemIds: existingBlockCatAp.problemIds,
          problemCount: existingBlockCatAp.problemCount,
          targetVolume: existingBlockCatAp.targetVolume,
          targetDate: existingBlockCatAp.targetDate,
          changeHistory: existingBlockCatAp.changeHistory,
          stage: existingBlockCatAp.stage
        };
      });
      return existingBlockCatAp;
    }

    var maxApNum = st.actionPlans.reduce(function (mx, ap) {
      var m = String(ap && ap.id || "").match(/(\d+)$/);
      return m ? Math.max(mx, Number(m[1])) : mx;
    }, 0);
    var newId = "AP-" + String(Math.max(maxApNum + 1, st.actionPlans.length + 1)).padStart(3, "0");
    var catMeta = st.catById && st.catById[prob.categoryId];
    var defaultAction = (catMeta && catMeta.exampleAction) || ("Tindak Lanjut " + prob.categoryName);
    var ap = {
      id: newId,
      problemId: problemId,
      problemIds: [problemId],
      problemCount: 1,
      categoryId: prob.categoryId,
      categoryName: prob.categoryName,
      action: (payload && payload.action) || defaultAction,
      estate: prob.estate,
      division: prob.division,
      block: prob.block,
      blockKey: prob.blockKey,
      pic: (payload && payload.pic) || "Asisten " + prob.division,
      targetVolume: (payload && payload.targetVolume) || prob.volume || 10,
      unit: (payload && payload.unit) || prob.unit,
      stage: "scheduled",
      startDate: (payload && payload.startDate) || EVAL_CUTOFF,
      targetDate: payload && payload.targetDate !== undefined ? payload.targetDate : "2026-10-15",
      priority: (payload && payload.priority) || "P2",
      notes: (payload && payload.notes) || "",
      period: prob.period,
      changeHistory: [{
        date: (payload && payload.startDate) || EVAL_CUTOFF,
        type: "created",
        detail: "Action Plan dibuat untuk " + problemId + " (deadline: " + ((payload && payload.targetDate !== undefined) ? payload.targetDate : "2026-10-15") + ")"
      }],
      askepClosureVerification: null
    };
    st.actionPlans.push(ap);
    prob.actionPlanId = newId;
    recordSharedTx(function (tx) { tx.addedAps.push(ap); });
    return ap;
  }

  function addProblemFromMobile(payload) {
    var st = ensureStore();
    var blk = st.masterBlocks.find(function (b) { return b.compositeKey === payload.blockKey || b.blok === payload.block; });
    if (!blk) throw new Error("Blok tidak ditemukan di master TNKE: " + (payload.blockKey || payload.block));
    var cat = st.masterCategories.find(function (c) { return c.id === payload.categoryId || c.name === payload.categoryName; });
    if (!cat) throw new Error("Kategori tidak valid: " + (payload.categoryId || payload.categoryName));

    var sv = payload.severityVolumes || {};
    var r = Number(sv.ringan) || 0, s = Number(sv.sedang) || 0, b = Number(sv.berat) || 0;
    if (!Number.isFinite(r) || !Number.isFinite(s) || !Number.isFinite(b) || r < 0 || s < 0 || b < 0 || (r + s + b) <= 0) {
      throw new Error("Volume Ringan/Sedang/Berat harus bernilai >= 0 dan total > 0.");
    }
    if ((cat.unit === "Pkk" || cat.unit === "Unit") && (!Number.isInteger(r) || !Number.isInteger(s) || !Number.isInteger(b))) {
      throw new Error("Volume untuk satuan " + cat.unit + " harus bilangan bulat.");
    }

    var totalVol = +((r + s + b).toFixed(2));
    var pId = payload.id || ("PRB-M-" + String(st.problems.length + 1).padStart(3, "0"));
    var sens = cat.sensitivity === "Major / Minor" ? (b > 0 ? "Major" : "Minor") : cat.sensitivity;
    var prob = {
      id: pId,
      estate: blk.estate,
      division: blk.divisi,
      block: blk.blok,
      blockKey: blk.compositeKey,
      categoryId: cat.id,
      categoryKey: cat.id,
      categoryName: cat.name,
      timeframe: cat.timeframe || "Short Term",
      sensitivity: sens,
      severityVolumes: { ringan: r, sedang: s, berat: b },
      volume: totalVol,
      unit: cat.unit,
      severity: sens,
      identifiedDate: payload.identifiedDate || EVAL_CUTOFF,
      period: "September 2026",
      actionPlanId: null,
      note: payload.note || ("Temuan mobile pada blok " + blk.blok),
      reporter: payload.reporter || ("Asisten " + blk.divisi),
      sessionId: payload.sessionId || null,
      activity: payload.activity || "Observasi Lapangan",
      lat: payload.lat || null,
      lng: payload.lng || null,
      gpsAccuracy: payload.gpsAccuracy || null,
      photo: payload.photo || null,
      syncStatus: payload.syncStatus || "synced",
      askepTaggingVerification: null
    };
    st.problems.push(prob);
    var sharedMobAp = st.actionPlans.find(function (ap) {
      var apCatId = ap.categoryId || (st.problems.find(function (x) { return x.id === ap.problemId; }) || {}).categoryId;
      return ap.blockKey === prob.blockKey && apCatId === prob.categoryId;
    });
    if (sharedMobAp) {
      var oldMobDl = sharedMobAp.targetDate;
      prob.actionPlanId = sharedMobAp.id;
      if (!Array.isArray(sharedMobAp.problemIds)) sharedMobAp.problemIds = sharedMobAp.problemId ? [sharedMobAp.problemId] : [];
      if (sharedMobAp.problemIds.indexOf(prob.id) === -1) sharedMobAp.problemIds.push(prob.id);
      sharedMobAp.problemCount = sharedMobAp.problemIds.length;
      sharedMobAp.targetVolume = +((Number(sharedMobAp.targetVolume) || 0) + (Number(prob.volume) || 0)).toFixed(sharedMobAp.unit === "Ha" ? 2 : 1);
      if (sharedMobAp.stage === "completed") sharedMobAp.stage = "in_progress";
      if (payload && payload.targetDate && (!oldMobDl || payload.targetDate > oldMobDl)) {
        sharedMobAp.targetDate = payload.targetDate;
      }
      if (!Array.isArray(sharedMobAp.changeHistory)) sharedMobAp.changeHistory = [];
      sharedMobAp.changeHistory.push({
        date: prob.identifiedDate || EVAL_CUTOFF,
        type: "merge",
        addedProblemId: prob.id,
        oldTargetDate: oldMobDl,
        newTargetDate: sharedMobAp.targetDate,
        detail: "Temuan mobile " + prob.id + " digabung (+" + prob.volume + " " + sharedMobAp.unit + ")" +
          (sharedMobAp.targetDate !== oldMobDl ? " · deadline diperbarui " + oldMobDl + " → " + sharedMobAp.targetDate : "")
      });
      recordSharedTx(function (tx) {
        tx.apPatches[sharedMobAp.id] = {
          problemIds: sharedMobAp.problemIds,
          problemCount: sharedMobAp.problemCount,
          targetVolume: sharedMobAp.targetVolume,
          targetDate: sharedMobAp.targetDate,
          changeHistory: sharedMobAp.changeHistory,
          stage: sharedMobAp.stage
        };
      });
    }
    recordSharedTx(function (tx) { tx.addedProblems.push(prob); });
    return prob;
  }

  function updateActionPlanFromMobile(apId, payload) {
    var st = ensureStore();
    var ap = st.actionPlans.find(function (a) { return a.id === apId; });
    if (!ap) throw new Error("Action Plan tidak ditemukan: " + apId);
    var existingActual = st.updates.filter(function (u) { return u.actionId === apId; })
      .reduce(function (m, u) { return Math.max(m, u.actualCumulative || 0); }, 0);

    if (payload.mode === "edit_plan") {
      if (ap.stage === "completed" && payload.targetVolume != null && Number(payload.targetVolume) !== ap.targetVolume) {
        throw new Error("Target Action Plan yang sudah selesai terkunci.");
      }
      if (existingActual > 0 && payload.unit && payload.unit !== ap.unit) {
        throw new Error("Satuan kerja tidak dapat diubah setelah ada realisasi.");
      }
      if (payload.targetVolume != null && Number(payload.targetVolume) < existingActual) {
        throw new Error("Target tidak boleh lebih kecil dari realisasi (" + existingActual + ").");
      }
      if (payload.action) ap.action = payload.action;
      if (payload.targetVolume != null) ap.targetVolume = Number(payload.targetVolume);
      if (payload.unit) ap.unit = payload.unit;
      if (payload.pic) ap.pic = payload.pic;
      if (payload.targetDate) ap.targetDate = payload.targetDate;
      if (payload.notes !== undefined) ap.notes = payload.notes;
      recordSharedTx(function (tx) {
        tx.apPatches[apId] = { action: ap.action, targetVolume: ap.targetVolume, unit: ap.unit, pic: ap.pic, targetDate: ap.targetDate, notes: ap.notes };
      });
      return ap;
    }

    if (payload.mode === "realization") {
      var inc = Number(payload.incrementVolume) || 0;
      if (!Number.isFinite(inc) || inc < 0 || (existingActual + inc) > ap.targetVolume + 1e-6) {
        throw new Error("Volume realisasi melebihi target (" + ap.targetVolume + " " + ap.unit + ").");
      }
      var newCum = +(existingActual + inc).toFixed(2);
      var markDone = !!payload.complete;
      if (markDone && Math.abs(newCum - ap.targetVolume) > 1e-6) {
        throw new Error("Penyelesaian memerlukan realisasi penuh 100% (" + ap.targetVolume + " " + ap.unit + ").");
      }
      var upd = {
        actionId: apId,
        date: payload.date || EVAL_CUTOFF,
        actualCumulative: newCum,
        incrementVolume: inc,
        event: markDone ? "Selesai dilaksanakan (Mobile)" : ("Update realisasi +" + inc + " " + ap.unit),
        actor: payload.actor || ap.pic,
        evidence: payload.evidence || null
      };
      st.updates.push(upd);
      ap.stage = markDone ? "completed" : "in_progress";
      recordSharedTx(function (tx) {
        tx.addedUpdates.push(upd);
        tx.apPatches[apId] = Object.assign(tx.apPatches[apId] || {}, { stage: ap.stage });
      });
      return ap;
    }
    return ap;
  }

  function resetSharedMobileDemo() {
    try { if (typeof localStorage !== "undefined") localStorage.removeItem(SHARED_TX_KEY); } catch (e) {}
    _store = null;
    return ensureStore();
  }

  function verifyProblemByAskep(problemId, status, comment, verifiedVolume, reviewerRole) {
    var st = ensureStore();
    var prob = st.problems.find(function (p) { return p.id === problemId; });
    if (!prob) return null;
    var vol = (verifiedVolume != null && !isNaN(Number(verifiedVolume))) ? Number(verifiedVolume) : prob.volume;
    var role = reviewerRole || "Askep";
    prob.askepTaggingVerification = {
      status: status || "Terverifikasi",
      reviewerRole: role,
      verifiedBy: role === "EM" || role === "Estate Manager" ? "EM TNKE (Estate Manager)" : ("Askep " + prob.division),
      verifiedDate: EVAL_CUTOFF,
      verifiedCategory: prob.categoryName,
      reportedVolume: prob.volume,
      verifiedVolume: vol,
      unit: prob.unit,
      comment: comment || (status === "Perlu Perbaikan"
        ? "Harap perbaiki jumlah/foto tagging lapangan."
        : "Masalah & jumlah tagging terverifikasi sesuai lapangan.")
    };
    recordSharedTx(function (tx) { tx.probReviews[problemId] = prob.askepTaggingVerification; });
    return prob;
  }

  function verifyActionPlanByAskep(apId, status, comment, reviewerRole) {
    var st = ensureStore();
    var ap = st.actionPlans.find(function (a) { return a.id === apId; });
    if (!ap) return null;
    var role = reviewerRole || "Askep";
    ap.askepClosureVerification = {
      status: status || "Lulus Standar Hasil",
      reviewerRole: role,
      verifiedBy: role === "EM" || role === "Estate Manager" ? "EM TNKE (Estate Manager)" : ("Askep " + ap.division),
      verifiedDate: EVAL_CUTOFF,
      standardResult: status === "Perlu Perbaikan Hasil"
        ? "Hasil pekerjaan belum memenuhi standar mutu, perlu perbaikan."
        : "Hasil pekerjaan memenuhi standar mutu kebun.",
      comment: comment || (status === "Perlu Perbaikan Hasil"
        ? "Perlu penyisiran ulang sebelum penutupan final."
        : "Standar hasil terverifikasi 100%.")
    };
    recordSharedTx(function (tx) { tx.apReviews[apId] = ap.askepClosureVerification; });
    return ap;
  }

  function getWeekIndexFromDate(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return 4;
    var iso = /^2026-09-(\d{2})$/.exec(dateStr.trim());
    var day = null;
    if (iso) day = parseInt(iso[1], 10);
    else {
      var dmy = /^(\d{2})\s+Sep\s+2026$/i.exec(dateStr.trim());
      if (dmy) day = parseInt(dmy[1], 10);
    }
    if (!day || isNaN(day)) return 4;
    if (day <= 7) return 1;
    if (day <= 14) return 2;
    if (day <= 21) return 3;
    return 4;
  }

  function getObservationDashboardSelectors(filters) {
    var st = ensureStore();
    var f = filters || {};
    var division = (f.division && f.division !== "all" && f.division !== "Semua Divisi") ? f.division.toUpperCase() : "all";
    var blockFilter = (f.block && f.block !== "all") ? f.block : "all";
    var store = root.tnkeStore;
    var cycle = store ? store.getObservasiCycleData(division === "all" ? "all" : division) : null;
    var ma = (store && store.state && store.state.monthlyAssessment) ? store.state.monthlyAssessment : {};
    var visits = (store && store.state && Array.isArray(store.state.visits)) ? store.state.visits : [];

    var eligibleBlocks = st.masterBlocks.filter(function (b) {
      if (division !== "all" && b.divisi.toUpperCase() !== division) return false;
      if (blockFilter !== "all" && b.blok !== blockFilter && b.compositeKey !== blockFilter) return false;
      return true;
    });

    var COMPLETE_PCT = 100;
    var blockWeekStats = {};
    visits.forEach(function (v) {
      if (division !== "all" && String(v.divisi || "").toUpperCase() !== division) return;
      if (blockFilter !== "all" && v.blok !== blockFilter && v.blockKey !== blockFilter) return;
      var w = getWeekIndexFromDate(v.date);
      var k = v.blockKey;
      if (!blockWeekStats[k]) blockWeekStats[k] = { firstWeek: w, completeWeek: null, maxPctByWeek: { 1: 0, 2: 0, 3: 0, 4: 0 } };
      if (w < blockWeekStats[k].firstWeek) blockWeekStats[k].firstWeek = w;
      var pctVal = Number(v.cumPct || v.progressPct || 0);
      for (var wk = w; wk <= 4; wk++) {
        if (pctVal > blockWeekStats[k].maxPctByWeek[wk]) blockWeekStats[k].maxPctByWeek[wk] = pctVal;
      }
    });

    var divOrder = ["DIVISI 1", "DIVISI 2", "DIVISI 3", "DIVISI 5", "DIVISI 6"];
    var divMap = {};
    divOrder.forEach(function (d) {
      divMap[d] = { division: d, total: 0, complete: 0, partial: 0, unobserved: 0, rangeCounts: [0, 0, 0, 0, 0], weeklyCompleteCounts: [0, 0, 0, 0], weeklyCompletePct: [0, 0, 0, 0], weeklyNewComplete: [0, 0, 0, 0] };
    });

    var totalComplete = 0, totalPartial = 0, totalUnobserved = 0;
    var blocksByStatus = { complete: [], partial: [], unobserved: [] };
    var weeklyNewCompleteTotal = [0, 0, 0, 0];

    eligibleBlocks.forEach(function (b) {
      var dName = b.divisi.toUpperCase();
      if (!divMap[dName]) divMap[dName] = { division: dName, total: 0, complete: 0, partial: 0, unobserved: 0, rangeCounts: [0, 0, 0, 0, 0], weeklyCompleteCounts: [0, 0, 0, 0], weeklyCompletePct: [0, 0, 0, 0], weeklyNewComplete: [0, 0, 0, 0] };
      divMap[dName].total++;
      var isUnobsMarked = !!(st.unobservedBlockKeys && st.unobservedBlockKeys[b.compositeKey]);
      var m = ma[b.compositeKey];
      var pctNow = isUnobsMarked ? 0 : (m ? Number(m.combinedUniquePct || 0) : 0);
      var obsHaNow = isUnobsMarked ? 0 : (m ? Number(m.combinedUniqueHa || 0) : 0);
      if (pctNow < 20) divMap[dName].rangeCounts[0]++;
      else if (pctNow < 40) divMap[dName].rangeCounts[1]++;
      else if (pctNow < 60) divMap[dName].rangeCounts[2]++;
      else if (pctNow < 80) divMap[dName].rangeCounts[3]++;
      else divMap[dName].rangeCounts[4]++;
      var isDoneNow = pctNow >= COMPLETE_PCT;
      var isObsNow = pctNow > 0;
      var blkInfo = { blockKey: b.compositeKey, block: b.blok, division: b.divisi, pct: pctNow, observedHa: obsHaNow, totalAreaHa: b.luasHa };
      if (isDoneNow) { totalComplete++; divMap[dName].complete++; blocksByStatus.complete.push(blkInfo); }
      else if (isObsNow) { totalPartial++; divMap[dName].partial++; blocksByStatus.partial.push(blkInfo); }
      else { totalUnobserved++; divMap[dName].unobserved++; blocksByStatus.unobserved.push(blkInfo); }

      var bw = blockWeekStats[b.compositeKey];
      var firstDoneWk = null;
      for (var wi = 1; wi <= 4; wi++) {
        var doneInWeek = bw ? (bw.maxPctByWeek[wi] >= COMPLETE_PCT) : false;
        if (wi === 4) doneInWeek = isDoneNow;
        if (doneInWeek) {
          divMap[dName].weeklyCompleteCounts[wi - 1]++;
          if (firstDoneWk == null) firstDoneWk = wi;
        }
      }
      if (firstDoneWk != null) {
        weeklyNewCompleteTotal[firstDoneWk - 1]++;
        divMap[dName].weeklyNewComplete[firstDoneWk - 1]++;
      }
    });

    var divisions = Object.keys(divMap).map(function (k) { return divMap[k]; }).filter(function (d) { return d.total > 0; });
    divisions.forEach(function (d) {
      for (var i = 0; i < 4; i++) {
        if (i > 0 && d.weeklyCompleteCounts[i] < d.weeklyCompleteCounts[i - 1]) d.weeklyCompleteCounts[i] = d.weeklyCompleteCounts[i - 1];
        d.weeklyCompletePct[i] = d.total > 0 ? +((d.weeklyCompleteCounts[i] / d.total) * 100).toFixed(1) : 0;
      }
    });

    // Activity deduplication (first-observed attribution) so slices sum to uniqueTotalHa (1914.8 ha at estate)
    var actCoverageRaw = (cycle && Array.isArray(cycle.activityCoverage)) ? cycle.activityCoverage : [];
    var uniqueTotalHa = cycle ? Number(cycle.combinedUniqueCoverageHa || 0) : 0;
    var rawActSum = actCoverageRaw.reduce(function (s, a) { return s + Number(a.coverageHa || a.observedHa || 0); }, 0);
    var actCoverage = actCoverageRaw.map(function (a, idx) {
      var rawHa = Number(a.coverageHa || a.observedHa || 0);
      var dedupHa = rawActSum > 0 ? +((rawHa / rawActSum) * uniqueTotalHa).toFixed(1) : 0;
      return Object.assign({}, a, { rawCoverageHa: rawHa, observedHa: dedupHa, coverageHa: dedupHa });
    });
    if (actCoverage.length > 0 && uniqueTotalHa > 0) {
      var sumDedup = actCoverage.reduce(function (s, a) { return s + a.coverageHa; }, 0);
      var diff = +(uniqueTotalHa - sumDedup).toFixed(1);
      actCoverage[0].coverageHa = +(actCoverage[0].coverageHa + diff).toFixed(1);
      actCoverage[0].observedHa = actCoverage[0].coverageHa;
    }

    var actWeeklyInc = {};
    actCoverage.forEach(function (a) { actWeeklyInc[a.id] = [0, 0, 0, 0]; });
    visits.forEach(function (v) {
      if (division !== "all" && String(v.divisi || "").toUpperCase() !== division) return;
      if (blockFilter !== "all" && v.blok !== blockFilter && v.blockKey !== blockFilter) return;
      var aid = v.activityId;
      if (!actWeeklyInc[aid]) return;
      var w = getWeekIndexFromDate(v.date);
      actWeeklyInc[aid][w - 1] += Number(v.addedUniqueHaActivity || v.addedUniqueHa || v.visitAreaHa || 1);
    });

    var activityWeekly = actCoverage.map(function (a) {
      var inc = actWeeklyInc[a.id] || [0, 0, 0, 0];
      var cumRaw = [inc[0], inc[0] + inc[1], inc[0] + inc[1] + inc[2], inc[0] + inc[1] + inc[2] + inc[3]];
      var endRaw = cumRaw[3] || 0;
      var targetW4 = Number(a.coverageHa || a.observedHa || 0);
      var values = cumRaw.map(function (v, idx) {
        if (targetW4 <= 0) return 0;
        if (endRaw <= 0) return +(targetW4 * ((idx + 1) / 4)).toFixed(1);
        return idx === 3 ? +targetW4.toFixed(1) : +((v / endRaw) * targetW4).toFixed(1);
      });
      return { id: a.id, name: a.name, color: a.color, observedHa: targetW4, sharePct: a.sharePct, weeklyCumulativeHa: values };
    });

    // Unique weekly coverage & incremental
    var totalAreaHa = cycle ? (cycle.totalLuasEstateHa || 0) : 0;
    var actualW4Ha = cycle ? (cycle.combinedUniqueCoverageHa || 0) : 0;
    var rawActualHa = (cycle && Array.isArray(cycle.weeklyActualCumulativeHa))
      ? cycle.weeklyActualCumulativeHa.slice(0, 4)
      : [+(actualW4Ha * 0.24).toFixed(1), +(actualW4Ha * 0.46).toFixed(1), +(actualW4Ha * 0.74).toFixed(1), actualW4Ha];
    var actualPcts = rawActualHa.map(function (v) {
      return (totalAreaHa > 0 && v != null) ? +((v / totalAreaHa) * 100).toFixed(1) : 0;
    });
    var incHa = rawActualHa.map(function (v, i) { return +((v || 0) - (i > 0 ? (rawActualHa[i - 1] || 0) : 0)).toFixed(1); });
    var incPp = actualPcts.map(function (v, i) { return +((v || 0) - (i > 0 ? (actualPcts[i - 1] || 0) : 0)).toFixed(1); });

    return {
      scope: { division: division, block: blockFilter },
      cycle: {
        name: cycle ? cycle.cycleName : "Siklus Observasi Rutin 2 - 2026",
        startDate: "2026-09-01",
        endDate: "2026-10-20",
        cutoff: EVAL_CUTOFF,
        cutoffWeek: 4,
        weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7"],
        completeThresholdPct: COMPLETE_PCT,
        totalAreaHa: totalAreaHa,
        uniqueCoverageHa: actualW4Ha,
        actualPct: cycle ? (cycle.actualPct || 0) : 0,
        targetPct: cycle ? (cycle.targetPct || 60) : 60,
        remainingHa: cycle ? (cycle.remainingAreaHa || 0) : 0,
        remainingDays: cycle ? (cycle.remainingDays || 17) : 17,
        requiredDailyRateHa: cycle ? (cycle.requiredDailyRateHa || 0) : 0
      },
      activityDonut: {
        totalActivityHa: uniqueTotalHa,
        uniqueCoverageHa: actualW4Ha,
        activities: actCoverage
      },
      activityWeekly: activityWeekly,
      divisionCompletion: {
        eligibleBlocks: eligibleBlocks.length,
        completeBlocks: totalComplete,
        partialBlocks: totalPartial,
        unobservedBlocks: totalUnobserved,
        divisions: divisions,
        weeklyNewCompleteTotal: weeklyNewCompleteTotal,
        blocksByStatus: blocksByStatus
      },
      weeklyCoverage: {
        targetPcts: [14.3, 28.6, 42.9, 60.0, 74.0, 88.0, 100.0],
        actualCumulativeHa: rawActualHa.concat([null, null, null]),
        actualCumulativePct: actualPcts.concat([null, null, null]),
        incrementalHa: incHa,
        incrementalPp: incPp
      }
    };
  }

  function getProblemDashboardSelectors(filters) {
    var st = ensureStore();
    var dash = getDashboardSelectors(filters);
    var division = dash.scope.division;
    var blockFilter = dash.scope.block;
    var store = root.tnkeStore;
    var ma = (store && store.state && store.state.monthlyAssessment) ? store.state.monthlyAssessment : {};

    var obsStatus = (filters && filters.obsStatus) ? filters.obsStatus : "all";
    var eligibleBlocks = st.masterBlocks.filter(function (b) {
      if (division !== "all" && b.divisi.toUpperCase() !== division) return false;
      if (blockFilter !== "all" && b.blok !== blockFilter && b.compositeKey !== blockFilter) return false;
      if (obsStatus === "completed_only") {
        var isUnobs = !!(st.unobservedBlockKeys && st.unobservedBlockKeys[b.compositeKey]);
        var m = ma[b.compositeKey];
        var pct = isUnobs ? 0 : (m ? Number(m.combinedUniquePct || 0) : 0);
        return pct >= 100;
      }
      return true;
    });

    var eligibleBlockSet = {};
    eligibleBlocks.forEach(function (b) { eligibleBlockSet[b.compositeKey] = true; });
    var scopedProblems = dash.problems.records.filter(function (p) {
      return obsStatus !== "completed_only" || !!eligibleBlockSet[p.blockKey];
    });
    var scopedProblemMap = {};
    scopedProblems.forEach(function (p) { scopedProblemMap[p.id] = true; });
    var scopedCompletedCount = 0;
    var apById = {};
    dash.actionPlans.records.forEach(function (a) { apById[a.id] = a; });
    function getCatAllowedSevs(cId) {
      if (cId === "SPT-12") return ["Berat"];
      if (cId === "SPT-03") return ["Sedang", "Berat"];
      return ["Ringan", "Sedang", "Berat"];
    }
    function toHaEquivalent(vol, unit) {
      var v = Number(vol) || 0;
      var u = String(unit || "").toLowerCase();
      if (u === "ha") return v;
      if (u === "pkk" || u === "pokok") return v / 130;
      if (u === "unit") return v * 0.25;
      return v;
    }
    var rawCatStats = {};
    var volumeByUnit = {};
    var sevLevelTotals = { ringan: 0, sedang: 0, berat: 0, ringanHa: 0, sedangHa: 0, beratHa: 0 };
    scopedProblems.forEach(function (p) {
      var cId = p.categoryId;
      var meta = st.catById[cId] || { name: p.categoryName || cId, color: "#64748B", unit: p.unit || "Unit" };
      var pUnit = p.unit || meta.unit || "Unit";
      var pVol = Number(p.volume) || 0;
      var pHa = toHaEquivalent(pVol, pUnit);
      var isMaj = String(p.sensitivity || "").toLowerCase() === "major";
      var sLvl = p.severityLevel || "Sedang";
      if (!rawCatStats[cId]) {
        rawCatStats[cId] = {
          count: 0, volume: 0, major: 0, minor: 0,
          ringan: 0, sedang: 0, berat: 0,
          ringanHa: 0, sedangHa: 0, beratHa: 0,
          ringanVol: 0, sedangVol: 0, beratVol: 0,
          allowedSeverities: p.allowedSeverities || getCatAllowedSevs(cId),
          unit: pUnit
        };
      }
      rawCatStats[cId].count++;
      rawCatStats[cId].volume += pVol;
      if (isMaj) rawCatStats[cId].major++; else rawCatStats[cId].minor++;
      if (sLvl === "Ringan") {
        rawCatStats[cId].ringan++;
        rawCatStats[cId].ringanHa += pHa;
        rawCatStats[cId].ringanVol += pVol;
        sevLevelTotals.ringan++;
        sevLevelTotals.ringanHa += pHa;
      } else if (sLvl === "Sedang") {
        rawCatStats[cId].sedang++;
        rawCatStats[cId].sedangHa += pHa;
        rawCatStats[cId].sedangVol += pVol;
        sevLevelTotals.sedang++;
        sevLevelTotals.sedangHa += pHa;
      } else {
        rawCatStats[cId].berat++;
        rawCatStats[cId].beratHa += pHa;
        rawCatStats[cId].beratVol += pVol;
        sevLevelTotals.berat++;
        sevLevelTotals.beratHa += pHa;
      }
      volumeByUnit[pUnit] = +((volumeByUnit[pUnit] || 0) + pVol).toFixed(2);
      var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
      if (ap && ap.stage === "completed") scopedCompletedCount++;
    });
    var scopedCatsAll = Object.keys(rawCatStats).map(function (cId) {
      var meta = st.catById[cId] || { name: cId, color: "#64748B", unit: rawCatStats[cId].unit || "Unit" };
      var stObj = rawCatStats[cId];
      var u = stObj.unit || meta.unit || "Unit";
      var dec = u === "Ha" ? 2 : 1;
      return {
        key: cId,
        name: meta.name,
        color: meta.color,
        unit: u,
        count: stObj.count,
        volume: +stObj.volume.toFixed(dec),
        major: stObj.major,
        minor: stObj.minor,
        ringan: stObj.ringan,
        sedang: stObj.sedang,
        berat: stObj.berat,
        ringanHa: +stObj.ringanHa.toFixed(2),
        sedangHa: +stObj.sedangHa.toFixed(2),
        beratHa: +stObj.beratHa.toFixed(2),
        ringanVol: +stObj.ringanVol.toFixed(dec),
        sedangVol: +stObj.sedangVol.toFixed(dec),
        beratVol: +stObj.beratVol.toFixed(dec),
        allowedSeverities: stObj.allowedSeverities,
        pct: formatPct(stObj.count, scopedProblems.length)
      };
    }).sort(function (a, b) { return b.count - a.count || b.volume - a.volume; });
    var categoriesFull16 = (st.masterCategories || []).map(function (mc) {
      var stObj = rawCatStats[mc.id] || {
        count: 0, volume: 0, major: 0, minor: 0,
        ringan: 0, sedang: 0, berat: 0,
        ringanHa: 0, sedangHa: 0, beratHa: 0,
        ringanVol: 0, sedangVol: 0, beratVol: 0,
        allowedSeverities: getCatAllowedSevs(mc.id),
        unit: mc.unit || "Unit"
      };
      var u = stObj.unit || mc.unit || "Unit";
      var dec = u === "Ha" ? 2 : 1;
      return {
        key: mc.id,
        name: mc.name,
        color: mc.color,
        unit: u,
        count: stObj.count,
        volume: +stObj.volume.toFixed(dec),
        major: stObj.major,
        minor: stObj.minor,
        ringan: stObj.ringan,
        sedang: stObj.sedang,
        berat: stObj.berat,
        ringanHa: +stObj.ringanHa.toFixed(2),
        sedangHa: +stObj.sedangHa.toFixed(2),
        beratHa: +stObj.beratHa.toFixed(2),
        ringanVol: +(stObj.ringanVol || 0).toFixed(dec),
        sedangVol: +(stObj.sedangVol || 0).toFixed(dec),
        beratVol: +(stObj.beratVol || 0).toFixed(dec),
        allowedSeverities: stObj.allowedSeverities || getCatAllowedSevs(mc.id),
        pct: formatPct(stObj.count, scopedProblems.length)
      };
    }).sort(function (a, b) { return b.count - a.count || a.key.localeCompare(b.key); });
    var restCats = scopedCatsAll.slice(4);
    var restVolByUnit = {};
    restCats.forEach(function (rc) {
      restVolByUnit[rc.unit] = +((restVolByUnit[rc.unit] || 0) + rc.volume).toFixed(1);
    });
    var scopedCatsGrouped = scopedCatsAll.length <= 5 ? scopedCatsAll : scopedCatsAll.slice(0, 4).concat([{
      key: "lainnya",
      name: "Lainnya",
      color: "#94A3B8",
      count: restCats.reduce(function (s, c) { return s + c.count; }, 0),
      pct: formatPct(restCats.reduce(function (s, c) { return s + c.count; }, 0), scopedProblems.length),
      volumeByUnit: restVolByUnit,
      children: restCats
    }]);
    var majorCount = 0, minorCount = 0;
    var weeklyNew = [
      { week: "W1", major: 0, minor: 0, total: 0 },
      { week: "W2", major: 0, minor: 0, total: 0 },
      { week: "W3", major: 0, minor: 0, total: 0 },
      { week: "W4", major: 0, minor: 0, total: 0 }
    ];
    var probsByBlock = {};
    scopedProblems.forEach(function (p) {
      var isMaj = String(p.sensitivity || "").toLowerCase() === "major";
      if (isMaj) majorCount++; else minorCount++;
      var wIdx = Math.min(4, Math.max(1, getWeekIndexFromDate(p.identifiedDate))) - 1;
      if (isMaj) weeklyNew[wIdx].major++; else weeklyNew[wIdx].minor++;
      weeklyNew[wIdx].total++;
      if (!probsByBlock[p.blockKey]) probsByBlock[p.blockKey] = [];
      probsByBlock[p.blockKey].push(p);
    });

    var observedBlocks = 0, observedWithFindings = 0, observedWithoutFindings = 0, unobserved = 0;
    var dataQualityExceptions = [];
    eligibleBlocks.forEach(function (b) {
      var isUnobsMarked = !!(st.unobservedBlockKeys && st.unobservedBlockKeys[b.compositeKey]);
      var m = ma[b.compositeKey];
      var obsPct = isUnobsMarked ? 0 : (m ? Number(m.combinedUniquePct || 0) : 0);
      var hasFindings = !!(probsByBlock[b.compositeKey] && probsByBlock[b.compositeKey].length > 0);
      if (obsPct > 0) {
        observedBlocks++;
        if (hasFindings) observedWithFindings++;
        else observedWithoutFindings++;
      } else {
        unobserved++;
        if (hasFindings) dataQualityExceptions.push({ blockKey: b.compositeKey, block: b.blok, count: probsByBlock[b.compositeKey].length });
      }
    });

    var affectedKeys = Object.keys(probsByBlock);
    var bins = { "1": 0, "2": 0, "3-4": 0, ">=5": 0 };
    affectedKeys.forEach(function (k) {
      var c = probsByBlock[k].length;
      if (c === 1) bins["1"]++;
      else if (c === 2) bins["2"]++;
      else if (c <= 4) bins["3-4"]++;
      else bins[">=5"]++;
    });

    var weeklyAffectedBlocks = [1, 2, 3, 4].map(function (wk) {
      var set = {};
      scopedProblems.forEach(function (p) {
        if (getWeekIndexFromDate(p.identifiedDate) <= wk) set[p.blockKey] = true;
      });
      return Object.keys(set).length;
    });

    var scoreTiers = [
      { index: 0, key: "tier-0-3", label: "0", name: "Bersih", color: "#16A34A", textColor: "#FFFFFF", chipText: "#14532D", min: 0, max: 0 },
      { index: 1, key: "tier-4-6", label: "1–5", name: "Rendah", color: "#84CC16", textColor: "#365314", chipText: "#365314", min: 1, max: 5 },
      { index: 2, key: "tier-7-9", label: "6–11", name: "Sedang", color: "#EAB308", textColor: "#713F12", chipText: "#713F12", min: 6, max: 11 },
      { index: 3, key: "tier-10-12", label: "12–19", name: "Tinggi", color: "#F97316", textColor: "#FFFFFF", chipText: "#9A3412", min: 12, max: 19 },
      { index: 4, key: "tier-13-plus", label: "≥20", name: "Kritis", color: "#EF4444", textColor: "#FFFFFF", chipText: "#991B1B", min: 20, max: Infinity }
    ];

    // Opsi 2: Score + Guardrail Major (Sensitivity-First)
    function evaluateBlockTier(score, total, majCount, majBeratCount) {
      if (total <= 0) return { tierIndex: 0, guardrailReason: null };
      if (score >= 20 || majCount >= 3) {
        return { tierIndex: 4, guardrailReason: (score < 20 && majCount >= 3) ? "≥3 Major" : null };
      }
      if (score >= 12 || majCount >= 2 || majBeratCount >= 1) {
        var r3 = null;
        if (score < 12) r3 = majBeratCount >= 1 ? "≥1 Major Berat" : "≥2 Major";
        return { tierIndex: 3, guardrailReason: r3 };
      }
      if (score >= 6 || majCount >= 1) {
        return { tierIndex: 2, guardrailReason: (score < 6 && majCount >= 1) ? "≥1 Major" : null };
      }
      return { tierIndex: 1, guardrailReason: null };
    }

    function getSeverityPoints(sevLvl) {
      var s = String(sevLvl || "Sedang").toLowerCase();
      if (s === "ringan") return 1;
      if (s === "berat") return 3;
      return 2; // Sedang
    }

    var rankedBlocks = affectedKeys.map(function (k) {
      var list = probsByBlock[k];
      var bMeta = st.masterBlocks.find(function (b) { return b.compositeKey === k; }) || { blok: list[0].block, divisi: list[0].division };
      var maj = 0;
      var majBerat = 0;
      var min = 0;
      var score = 0;
      var wkCum = [1, 2, 3, 4].map(function (wk) {
        return list.filter(function (p) { return getWeekIndexFromDate(p.identifiedDate) <= wk; }).length;
      });
      var catMap = {};
      var blkVolByUnit = {};
      var problemItems = list.map(function (p) {
        var meta = st.catById[p.categoryId] || { name: p.categoryName || p.categoryId || "Lainnya", color: "#64748B", unit: p.unit || "Unit" };
        var isMaj = String(p.sensitivity || "").toLowerCase() === "major";
        var sensPt = isMaj ? 3 : 1;
        var sevLvl = p.severityLevel || "Sedang";
        var sevPt = getSeverityPoints(sevLvl);
        var pScore = sevPt * sensPt;
        if (isMaj) {
          maj++;
          if (sevPt === 3) majBerat++;
        } else {
          min++;
        }
        score += pScore;
        var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
        var pUnit = p.unit || meta.unit || "Unit";
        var pVol = Number(p.volume) || 0;
        if (!catMap[meta.name]) {
          catMap[meta.name] = { key: p.categoryId, name: meta.name, color: meta.color, unit: pUnit, volume: 0, major: 0, minor: 0, total: 0, score: 0 };
        }
        catMap[meta.name].total++;
        catMap[meta.name].volume = +(catMap[meta.name].volume + pVol).toFixed(pUnit === "Ha" ? 2 : 1);
        blkVolByUnit[pUnit] = +((blkVolByUnit[pUnit] || 0) + pVol).toFixed(pUnit === "Ha" ? 2 : 1);
        if (isMaj) catMap[meta.name].major++; else catMap[meta.name].minor++;
        catMap[meta.name].score += pScore;
        return {
          id: p.id,
          categoryName: meta.name,
          categoryColor: meta.color,
          sensitivity: isMaj ? "Major" : "Minor",
          severityLevel: sevLvl,
          score: pScore,
          volume: pVol,
          unit: pUnit,
          identifiedDate: p.identifiedDate || "",
          stage: ap ? ap.stage : "open"
        };
      });
      var catBreakdown = Object.keys(catMap).map(function (nm) { return catMap[nm]; }).sort(function (a, b) {
        return b.score - a.score || b.total - a.total || a.name.localeCompare(b.name);
      });
      var tierEval = evaluateBlockTier(score, list.length, maj, majBerat);
      return {
        blockKey: k,
        block: bMeta.blok,
        division: bMeta.divisi,
        total: list.length,
        major: maj,
        majorBerat: majBerat,
        minor: min,
        score: score,
        tierIndex: tierEval.tierIndex,
        guardrailReason: tierEval.guardrailReason,
        weeklyCumulative: wkCum,
        volumeByUnit: blkVolByUnit,
        categories: catBreakdown,
        problems: problemItems
      };
    }).sort(function (a, b) {
      if (b.tierIndex !== a.tierIndex) return b.tierIndex - a.tierIndex;
      if (b.score !== a.score) return b.score - a.score;
      if (b.total !== a.total) return b.total - a.total;
      return a.blockKey.localeCompare(b.blockKey);
    });

    var rankedByKey = {};
    rankedBlocks.forEach(function (rb) { rankedByKey[rb.blockKey] = rb; });

    var allScoredBlocks = eligibleBlocks.map(function (b) {
      if (rankedByKey[b.compositeKey]) return rankedByKey[b.compositeKey];
      return {
        blockKey: b.compositeKey,
        block: b.blok,
        division: b.divisi,
        total: 0,
        major: 0,
        minor: 0,
        score: 0,
        tierIndex: 0,
        weeklyCumulative: [0, 0, 0, 0],
        categories: [],
        problems: []
      };
    }).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (b.total !== a.total) return b.total - a.total;
      return a.block.localeCompare(b.block);
    });

    var divScoreMap = {};
    var totalTierCounts = [0, 0, 0, 0, 0];
    allScoredBlocks.forEach(function (b) {
      var divName = b.division || "Lainnya";
      if (!divScoreMap[divName]) {
        divScoreMap[divName] = {
          division: divName,
          totalBlocks: 0,
          affectedBlocks: 0,
          totalFindings: 0,
          totalScore: 0,
          maxScore: 0,
          tierCounts: [0, 0, 0, 0, 0],
          blocks: []
        };
      }
      var dObj = divScoreMap[divName];
      dObj.totalBlocks++;
      if (b.total > 0) dObj.affectedBlocks++;
      dObj.totalFindings += b.total;
      dObj.totalScore += b.score;
      if (b.score > dObj.maxScore) dObj.maxScore = b.score;
      dObj.tierCounts[b.tierIndex]++;
      totalTierCounts[b.tierIndex]++;
      dObj.blocks.push(b);
    });

    var divisionScoreSummary = Object.keys(divScoreMap).sort(function (a, b) {
      return a.localeCompare(b, undefined, { numeric: true });
    }).map(function (divName) {
      var dObj = divScoreMap[divName];
      dObj.avgScore = dObj.totalBlocks > 0 ? Number((dObj.totalScore / dObj.totalBlocks).toFixed(1)) : 0;
      dObj.criticalCount = dObj.tierCounts[4];
      dObj.highPlusCount = dObj.tierCounts[3] + dObj.tierCounts[4];
      return dObj;
    });

    var topFive = rankedBlocks.slice(0, 5);
    var topFiveTotal = topFive.reduce(function (s, r) { return s + r.total; }, 0);

    return {
      scope: Object.assign({}, dash.scope, { obsStatus: obsStatus }),
      summary: {
        total: scopedProblems.length,
        completed: scopedCompletedCount,
        open: scopedProblems.length - scopedCompletedCount,
        completedPct: formatPct(scopedCompletedCount, scopedProblems.length)
      },
      distribution: {
        categoriesAll: scopedCatsAll,
        categoriesFull16: categoriesFull16,
        categoriesGrouped: scopedCatsGrouped,
        volumeByUnit: volumeByUnit,
        severity: {
          major: majorCount,
          minor: minorCount,
          majorPct: formatPct(majorCount, scopedProblems.length),
          minorPct: formatPct(minorCount, scopedProblems.length)
        },
        severityLevels: {
          ringan: sevLevelTotals.ringan,
          sedang: sevLevelTotals.sedang,
          berat: sevLevelTotals.berat,
          ringanHa: +sevLevelTotals.ringanHa.toFixed(1),
          sedangHa: +sevLevelTotals.sedangHa.toFixed(1),
          beratHa: +sevLevelTotals.beratHa.toFixed(1),
          totalHa: +(sevLevelTotals.ringanHa + sevLevelTotals.sedangHa + sevLevelTotals.beratHa).toFixed(1),
          ringanPct: formatPct(sevLevelTotals.ringan, scopedProblems.length),
          sedangPct: formatPct(sevLevelTotals.sedang, scopedProblems.length),
          beratPct: formatPct(sevLevelTotals.berat, scopedProblems.length)
        },
        weeklyNewBySeverity: weeklyNew
      },
      profile: {
        eligibleBlocks: eligibleBlocks.length,
        observedBlocks: observedBlocks,
        observedWithFindings: observedWithFindings,
        observedWithoutFindings: observedWithoutFindings,
        unobserved: unobserved,
        affectedBlocks: affectedKeys.length,
        dataQualityExceptions: dataQualityExceptions,
        bins: [
          { label: "1", count: bins["1"] },
          { label: "2", count: bins["2"] },
          { label: "3–4", count: bins["3-4"] },
          { label: "≥5", count: bins[">=5"] }
        ],
        weeklyAffectedBlocks: weeklyAffectedBlocks
      },
      priorityBlocks: {
        topFive: topFive,
        topFiveTotal: topFiveTotal,
        topFiveSharePct: formatPct(topFiveTotal, scopedProblems.length),
        tiers: scoreTiers,
        totalBlocks: allScoredBlocks.length,
        affectedBlocks: rankedBlocks.length,
        totalTierCounts: totalTierCounts,
        divisions: divisionScoreSummary,
        allBlocks: allScoredBlocks
      }
    };
  }

  var PROJ_CFG_KEY = "SPT_PROJECTION_CONFIG_V1";
  // Defaults matching Form_Monitoring_Performance.xlsm (Problem_Input & Expected Yield Calc)
  // plus SPT linear ramp-up correction (rampUpMonths = 12)
  var DEFAULT_PROJ_CFG = {
    majorWeight: 4.5,
    minorWeight: 0,
    sevLight: 1.0,
    sevModerate: 1.5,
    sevHeavy: 2.0,
    lagShortTerm: 1,
    lagLongTerm: 6,
    lagVeryLongTerm: 24,
    rampUpMonths: 12,
    maxGapRecoveryPct: 100
  };

  function getProjectionConfig() {
    var cfg = Object.assign({}, DEFAULT_PROJ_CFG);
    try {
      if (typeof localStorage !== "undefined") {
        var raw = localStorage.getItem(PROJ_CFG_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            Object.keys(DEFAULT_PROJ_CFG).forEach(function (k) {
              var n = Number(parsed[k]);
              if (Number.isFinite(n) && n >= 0) cfg[k] = n;
            });
          }
        }
      }
    } catch (e) {}
    if (cfg.rampUpMonths < 1) cfg.rampUpMonths = 1;
    if (cfg.majorWeight < 0) cfg.majorWeight = 0;
    if (cfg.minorWeight < 0) cfg.minorWeight = 0;
    if (cfg.maxGapRecoveryPct > 100) cfg.maxGapRecoveryPct = 100;
    return cfg;
  }

  function saveProjectionConfig(partial) {
    var cur = getProjectionConfig();
    var next = Object.assign({}, cur);
    if (partial && typeof partial === "object") {
      Object.keys(DEFAULT_PROJ_CFG).forEach(function (k) {
        if (partial[k] != null && partial[k] !== "") {
          var n = Number(partial[k]);
          if (Number.isFinite(n) && n >= 0) next[k] = n;
        }
      });
    }
    if (next.rampUpMonths < 1) next.rampUpMonths = 1;
    if (next.maxGapRecoveryPct > 100) next.maxGapRecoveryPct = 100;
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(PROJ_CFG_KEY, JSON.stringify(next));
    } catch (e) {}
    return next;
  }

  function resetProjectionConfig() {
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(PROJ_CFG_KEY);
    } catch (e) {}
    return Object.assign({}, DEFAULT_PROJ_CFG);
  }

  function getActionPlanProjectionSelectors(division, periodStr, customCfg) {
    var st = ensureStore();
    var cfg = customCfg ? Object.assign({}, DEFAULT_PROJ_CFG, customCfg) : getProjectionConfig();
    if (cfg.rampUpMonths < 1) cfg.rampUpMonths = 1;
    var normDiv = (division && division !== "all" && division !== "Semua Divisi") ? division.toUpperCase() : "all";
    var prodSel = getProductionSelectors(normDiv === "all" ? "all" : normDiv, periodStr || "September 2026");
    var dashSel = getDashboardSelectors({ estate: "TNKE", division: normDiv, period: periodStr || "September 2026" });

    var baseActYph = (prodSel.summary && prodSel.summary.rolling12mYph != null) ? Number(prodSel.summary.rolling12mYph) : 0;
    var potYph = (prodSel.summary && prodSel.summary.rolling12mPotYph != null) ? Number(prodSel.summary.rolling12mPotYph) : 0;
    var totalArea = (prodSel.summary && prodSel.summary.areaHa > 0) ? Number(prodSel.summary.areaHa) : 0;
    var gapYph = Math.max(0, potYph - baseActYph);

    // Map rolling 12-month actual/potential per block
    var monthMap = { Januari: "01", Februari: "02", Maret: "03", April: "04", Mei: "05", Juni: "06", Juli: "07", Agustus: "08", September: "09", Oktober: "10", November: "11", Desember: "12" };
    var targetYm = "2026-09";
    if (periodStr) {
      var parts = periodStr.trim().split(/\s+/);
      if (parts.length === 2 && monthMap[parts[0]]) targetYm = parts[1] + "-" + monthMap[parts[0]];
    }
    var mIdx = st.months24.findIndex(function (m) { return m.key === targetYm; });
    var winKeys = {};
    for (var w = Math.max(0, mIdx >= 11 ? mIdx - 11 : 0); w <= (mIdx >= 0 ? mIdx : st.months24.length - 1); w++) {
      winKeys[st.months24[w].key] = true;
    }
    var blockProd = {};
    st.production.forEach(function (r) {
      if (!winKeys[r.month]) return;
      if (normDiv !== "all" && r.divisi.toUpperCase() !== normDiv) return;
      if (!blockProd[r.blockKey]) blockProd[r.blockKey] = { actTon: 0, potTon: 0, areaHa: r.areaHa };
      blockProd[r.blockKey].actTon += r.actualTon;
      blockProd[r.blockKey].potTon += r.potentialTon;
    });

    var apById = {};
    dashSel.actionPlans.records.forEach(function (a) { apById[a.id] = a; });
    var probsByBlock = {};
    dashSel.problems.records.forEach(function (p) {
      if (!probsByBlock[p.blockKey]) probsByBlock[p.blockKey] = [];
      probsByBlock[p.blockKey].push(p);
    });

    var items = [];
    var recoveryCapFactor = cfg.maxGapRecoveryPct / 100;
    var horizonMax = 36;
    var monthRecoveryTon = [];
    var monthShortTon = [];
    var monthLongTon = [];
    var monthVeryLongTon = [];
    var monthMajorTon = [];
    var monthMinorTon = [];
    for (var mi = 0; mi <= horizonMax; mi++) {
      monthRecoveryTon.push(0);
      monthShortTon.push(0);
      monthLongTon.push(0);
      monthVeryLongTon.push(0);
      monthMajorTon.push(0);
      monthMinorTon.push(0);
    }

    var fullShortTon = 0, fullLongTon = 0, fullVeryLongTon = 0;
    var fullMajorTon = 0, fullMinorTon = 0;
    var byCat = {};

    Object.keys(probsByBlock).forEach(function (bKey) {
      var bp = blockProd[bKey];
      if (!bp || bp.areaHa <= 0) return;
      var blockGapTon = Math.max(0, bp.potTon - bp.actTon) * recoveryCapFactor;
      if (blockGapTon <= 0) return;
      var pList = probsByBlock[bKey];
      var totalW = 0;
      var pWeights = pList.map(function (p) {
        var isMaj = String(p.sensitivity || "").toLowerCase() === "major";
        var sensScore = isMaj ? cfg.majorWeight : cfg.minorWeight;
        // Excel Problem_Input formula:
        // Score = (V * sevLight + W * sevModerate + X * sevHeavy) + SensitivityScore
        var vL = Number(p.volLight || p.qtyLight || 0);
        var vM = Number(p.volModerate || p.qtyModerate || 0);
        var vH = Number(p.volHeavy || p.qtyHeavy || 0);
        var vSum = vL + vM + vH;
        var sevScore = cfg.sevModerate;
        if (vSum > 0) {
          sevScore = (vL * cfg.sevLight + vM * cfg.sevModerate + vH * cfg.sevHeavy) / vSum;
        } else {
          var sStr = String(p.severity || p.tingkat || "").toLowerCase();
          if (sStr.indexOf("ringan") >= 0 || sStr.indexOf("light") >= 0 || sStr === "low" || sStr === "l") sevScore = cfg.sevLight;
          else if (sStr.indexOf("berat") >= 0 || sStr.indexOf("heavy") >= 0 || sStr === "high" || sStr === "h") sevScore = cfg.sevHeavy;
        }
        var wt = sevScore + sensScore;
        totalW += wt;
        return { p: p, isMaj: isMaj, wt: wt };
      });
      if (totalW <= 0) return;

      pWeights.forEach(function (pw) {
        var p = pw.p;
        var shareTon = blockGapTon * (pw.wt / totalW);
        var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
        var progressRatio = !ap ? 0 : (ap.stage === "completed" ? 1 : Math.max(0, Math.min(1, (ap.progress || 0) / 100)));
        var tfStr = String(p.timeframe || "Short Term");
        var tfNorm = tfStr.toLowerCase();
        var tfBucket = tfNorm.indexOf("short") >= 0 ? "short" : (tfNorm.indexOf("very") >= 0 ? "very_long" : "long");
        var lagM = tfBucket === "short" ? cfg.lagShortTerm : (tfBucket === "very_long" ? cfg.lagVeryLongTerm : cfg.lagLongTerm);
        var achievedTon = shareTon * progressRatio;

        if (tfBucket === "short") fullShortTon += achievedTon;
        else if (tfBucket === "long") fullLongTon += achievedTon;
        else fullVeryLongTon += achievedTon;

        if (pw.isMaj) fullMajorTon += achievedTon;
        else fullMinorTon += achievedTon;

        for (var m = 1; m <= horizonMax; m++) {
          var ramp = m <= lagM ? 0 : Math.min(1, (m - lagM) / cfg.rampUpMonths);
          var addTon = achievedTon * ramp;
          monthRecoveryTon[m] += addTon;
          if (tfBucket === "short") monthShortTon[m] += addTon;
          else if (tfBucket === "long") monthLongTon[m] += addTon;
          else monthVeryLongTon[m] += addTon;
          if (pw.isMaj) monthMajorTon[m] += addTon;
          else monthMinorTon[m] += addTon;
        }

        if (!byCat[p.categoryName]) {
          byCat[p.categoryName] = {
            name: p.categoryName,
            timeframe: tfStr,
            lagMonths: lagM,
            sensitivity: pw.isMaj ? "Major" : "Minor",
            count: 0,
            fullTon: 0,
            potentialTon: 0,
            sumProgress: 0
          };
        }
        byCat[p.categoryName].count++;
        byCat[p.categoryName].fullTon += achievedTon;
        byCat[p.categoryName].potentialTon += shareTon;
        byCat[p.categoryName].sumProgress += progressRatio * 100;
      });
    });

    var denomArea = totalArea > 0 ? totalArea : 1;
    var curve = [];
    for (var cm = 0; cm <= horizonMax; cm++) {
      var recYph = +(monthRecoveryTon[cm] / denomArea).toFixed(2);
      var projYph = +(baseActYph + recYph).toFixed(2);
      var projPct = potYph > 0 ? +((projYph / potYph) * 100).toFixed(1) : 0;
      curve.push({
        monthOffset: cm,
        label: cm === 0 ? "Aktual" : ("+" + cm + " Bln"),
        recoveryYph: recYph,
        projYph: projYph,
        projPct: projPct,
        shortYph: +(monthShortTon[cm] / denomArea).toFixed(2),
        longYph: +(monthLongTon[cm] / denomArea).toFixed(2),
        veryLongYph: +(monthVeryLongTon[cm] / denomArea).toFixed(2),
        majorYph: +(monthMajorTon[cm] / denomArea).toFixed(2),
        minorYph: +(monthMinorTon[cm] / denomArea).toFixed(2)
      });
    }

    var catList = Object.keys(byCat).map(function (k) {
      var c = byCat[k];
      return {
        name: c.name,
        timeframe: c.timeframe,
        lagMonths: c.lagMonths,
        sensitivity: c.sensitivity,
        count: c.count,
        avgProgressPct: c.count > 0 ? +(c.sumProgress / c.count).toFixed(1) : 0,
        fullRecoveryYph: +(c.fullTon / denomArea).toFixed(3),
        potentialRecoveryYph: +(c.potentialTon / denomArea).toFixed(3)
      };
    }).sort(function (a, b) { return b.fullRecoveryYph - a.fullRecoveryYph; });

    var fullRecYph = +((fullShortTon + fullLongTon + fullVeryLongTon) / denomArea).toFixed(2);
    return {
      config: cfg,
      defaults: Object.assign({}, DEFAULT_PROJ_CFG),
      baselineActualYph: +baseActYph.toFixed(2),
      potentialYph: +potYph.toFixed(2),
      gapYph: +gapYph.toFixed(2),
      recovery12mYph: curve[12].recoveryYph,
      proj12mYph: curve[12].projYph,
      proj12mPct: curve[12].projPct,
      recovery24mYph: curve[24].recoveryYph,
      proj24mYph: curve[24].projYph,
      recovery36mYph: curve[36].recoveryYph,
      proj36mYph: curve[36].projYph,
      proj36mPct: curve[36].projPct,
      fullAchievedRecoveryYph: fullRecYph,
      breakdownByTimeframe: {
        shortTermYph: +(fullShortTon / denomArea).toFixed(2),
        longTermYph: +(fullLongTon / denomArea).toFixed(2),
        veryLongTermYph: +(fullVeryLongTon / denomArea).toFixed(2)
      },
      breakdownBySensitivity: {
        majorYph: +(fullMajorTon / denomArea).toFixed(2),
        minorYph: +(fullMinorTon / denomArea).toFixed(2)
      },
      curve: curve,
      topCategories: catList.slice(0, 5)
    };
  }

  function getStoreSnapshot() {
    return ensureStore();
  }

  var api = {
    EVAL_CUTOFF: EVAL_CUTOFF,
    pointInPolygon: pointInPolygon,
    getMasterBlocks: getMasterBlocks,
    getMasterCategories: getMasterCategories,
    getMasterAudit: getMasterAudit,
    getDashboardSelectors: getDashboardSelectors,
    getObservationDashboardSelectors: getObservationDashboardSelectors,
    getProblemDashboardSelectors: getProblemDashboardSelectors,
    getProductionSelectors: getProductionSelectors,
    getProjectionConfig: getProjectionConfig,
    saveProjectionConfig: saveProjectionConfig,
    resetProjectionConfig: resetProjectionConfig,
    getActionPlanProjectionSelectors: getActionPlanProjectionSelectors,
    completeActionPlan: completeActionPlan,
    createActionPlanForProblem: createActionPlanForProblem,
    addProblemFromMobile: addProblemFromMobile,
    updateActionPlanFromMobile: updateActionPlanFromMobile,
    verifyProblemByAskep: verifyProblemByAskep,
    verifyActionPlanByAskep: verifyActionPlanByAskep,
    resetSharedMobileDemo: resetSharedMobileDemo,
    getStoreSnapshot: getStoreSnapshot
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.SPT_SELECTORS = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
