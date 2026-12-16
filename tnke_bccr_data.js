(function (root) {
  "use strict";

  // BCCR 2026 monthly data (Months 1..8 = Jan..Agu 2026)
  // Source: User-provided sheet (133 blocks, Estate TNKE)
  var RAW_ROWS = {
    "TNKE1C-27": [37,36,35,34,31,31,29,26],
    "TNKE1C-29": [41,42,42,46,49,53,56,59],
    "TNKE1D-29": [68,66,69,71,72,74,73,73],
    "TNKE1D-31": [45,43,43,44,43,44,44,45],
    "TNKE1D-32": [71,71,72,74,72,71,67,62],
    "TNKE1D-33": [81,78,76,75,73,71,69,64],
    "TNKE1D-34": [84,84,86,86,83,85,83,79],
    "TNKE1D-44": [65,66,67,67,69,68,68,68],
    "TNKE1D-45": [63,64,65,63,66,66,63,62],
    "TNKE1D-46": [100,101,100,97,97,96,91,85],
    "TNKE1D-47": [70,73,73,73,75,77,76,78],
    "TNKE1D-48": [72,73,71,71,74,73,72,69],
    "TNKE1E-29": [53,51,49,51,50,48,49,48],
    "TNKE1E-32": [56,55,56,59,60,63,66,67],
    "TNKE1E-36": [65,63,65,66,68,65,65,64],
    "TNKE1E-38": [82,83,85,83,85,85,83,81],
    "TNKE1E-39": [87,85,84,83,85,86,86,85],
    "TNKE1E-40": [70,70,70,70,73,75,74,75],
    "TNKE1E-41": [55,54,52,53,54,55,54,53],
    "TNKE1E-43": [79,82,81,81,82,82,81,82],
    "TNKE1E-46": [80,79,78,77,78,76,76,73],
    "TNKE1E-47": [77,80,80,79,81,82,81,85],
    "TNKE1E-48": [70,72,72,72,75,77,77,82],
    "TNKE1F-33": [64,63,62,67,68,69,69,69],
    "TNKE1F-34": [63,61,61,62,62,60,60,58],
    "TNKE1F-36": [73,72,73,72,73,68,69,68],
    "TNKE1F-37": [69,70,74,76,79,76,83,84],
    "TNKE1F-38": [78,81,81,82,84,82,84,83],
    "TNKE1F-39": [93,93,92,97,99,99,102,106],
    "TNKE1F-40": [67,67,67,67,68,68,70,74],
    "TNKE1F-41": [72,76,76,79,83,84,82,83],
    "TNKE1F-42": [59,56,55,58,59,62,65,65],
    "TNKE1F-43": [87,88,87,89,86,85,78,74],
    "TNKE1F-44": [64,63,62,61,60,60,57,57],
    "TNKE1F-46": [71,72,71,71,74,73,73,73],
    "TNKE1F-47": [70,72,74,75,76,78,76,78],
    "TNKE1F-48": [74,73,71,68,70,71,68,69],
    "TNKE2D-49": [63,63,66,67,70,71,69,70],
    "TNKE2D-50": [63,62,63,63,65,65,66,65],
    "TNKE2D-51": [55,54,56,57,59,58,58,60],
    "TNKE2D-52": [73,73,74,73,74,75,76,75],
    "TNKE2D-53": [71,71,73,75,76,76,78,79],
    "TNKE2D-55": [56,55,57,60,63,63,64,66],
    "TNKE2E-49": [76,78,80,81,82,82,81,83],
    "TNKE2E-50": [80,81,80,81,80,80,79,82],
    "TNKE2E-51": [66,67,65,64,64,63,64,63],
    "TNKE2E-52": [64,66,65,69,69,70,69,69],
    "TNKE2E-53": [61,62,64,65,68,67,66,66],
    "TNKE2E-54": [69,69,70,72,76,77,77,74],
    "TNKE2E-55": [67,66,69,69,71,69,71,71],
    "TNKE2E-56": [82,81,82,83,83,81,84,83],
    "TNKE2E-57": [82,81,83,84,84,79,83,79],
    "TNKE2E-58": [75,74,75,77,79,78,80,76],
    "TNKE2E-59": [62,61,61,64,66,66,71,68],
    "TNKE2E-60": [73,73,74,76,77,75,79,81],
    "TNKE2F-49": [75,76,75,76,73,75,74,77],
    "TNKE2F-50": [68,69,69,71,72,74,76,76],
    "TNKE2F-51": [71,73,72,75,75,75,78,79],
    "TNKE2F-52": [74,77,77,74,74,73,74,74],
    "TNKE2F-53": [64,66,67,66,68,69,69,70],
    "TNKE2F-54": [69,70,71,71,74,73,72,70],
    "TNKE2F-55": [86,89,89,90,90,91,88,87],
    "TNKE2F-56": [69,72,72,73,73,75,76,77],
    "TNKE2F-57": [77,81,79,81,80,81,81,81],
    "TNKE2F-58": [84,85,83,85,84,87,86,84],
    "TNKE2F-59": [74,75,75,75,76,78,79,79],
    "TNKE2F-60": [77,80,79,82,80,82,83,81],
    "TNKE3G-44": [96,95,98,98,99,98,95,93],
    "TNKE3G-45": [93,93,95,93,95,95,94,96],
    "TNKE3G-46": [92,92,90,91,92,93,87,85],
    "TNKE3G-47": [110,106,105,102,102,101,97,94],
    "TNKE3G-48": [87,86,86,85,84,84,85,81],
    "TNKE3G-49": [70,71,71,72,72,71,71,68],
    "TNKE3G-50": [74,75,75,74,75,72,74,68],
    "TNKE3G-51": [66,67,68,66,66,65,67,63],
    "TNKE3G-52": [71,72,70,69,73,73,72,70],
    "TNKE3G-53": [68,66,66,67,67,67,68,68],
    "TNKE3G-54": [78,79,77,75,78,76,79,79],
    "TNKE3G-55": [76,77,75,78,79,75,78,77],
    "TNKE3G-56": [80,81,77,81,79,78,80,78],
    "TNKE3H-45": [91,88,95,95,97,97,97,98],
    "TNKE3H-47": [96,95,97,96,96,99,97,96],
    "TNKE3H-48": [97,98,104,103,102,102,100,96],
    "TNKE3H-49": [93,95,100,99,100,101,102,102],
    "TNKE3H-50": [70,71,73,75,74,74,75,73],
    "TNKE3H-51": [93,92,97,96,96,97,98,96],
    "TNKE3H-52": [71,72,70,74,80,79,81,81],
    "TNKE3H-53": [80,80,80,80,82,82,82,80],
    "TNKE3H-54": [80,79,81,84,86,86,86,86],
    "TNKE3H-55": [80,80,82,84,79,77,78,75],
    "TNKE3H-56": [80,77,78,82,80,80,80,77],
    "TNKE3I-49": [85,89,88,91,86,89,93,93],
    "TNKE3I-50": [83,83,80,84,83,85,86,85],
    "TNKE3I-51": [92,94,92,95,92,95,96,94],
    "TNKE3I-52": [86,83,81,85,84,83,86,85],
    "TNKE3I-53": [89,92,92,97,99,97,98,99],
    "TNKE3I-54": [97,96,96,99,98,100,99,96],
    "TNKE3I-55": [88,88,87,91,90,92,93,93],
    "TNKE3I-56": [91,90,91,94,93,94,96,97],
    "TNKE5D-11": [61,58,58,57,56,55,56,57],
    "TNKE5D-14": [50,49,48,48,48,48,49,49],
    "TNKE5D-20": [50,52,51,51,51,51,54,58],
    "TNKE5E-11": [54,53,53,54,52,50,48,46],
    "TNKE5E-13": [58,57,56,58,58,59,61,61],
    "TNKE5E-15": [75,73,73,74,71,68,68,66],
    "TNKE5E-16": [82,84,84,84,85,80,81,82],
    "TNKE5E-17": [73,75,77,76,76,76,79,80],
    "TNKE5E-18": [72,73,71,70,71,70,71,71],
    "TNKE5E-19": [70,71,72,70,70,71,70,67],
    "TNKE5E-20": [47,47,46,47,50,49,51,55],
    "TNKE5E-21": [44,46,46,46,45,46,44,45],
    "TNKE5E-22": [72,64,60,57,52,51,49,46],
    "TNKE5F-13": [68,69,69,72,70,67,67,66],
    "TNKE5F-15": [56,57,57,58,59,59,60,59],
    "TNKE5F-16": [70,70,70,71,70,68,69,69],
    "TNKE5F-17": [72,75,75,77,77,77,75,76],
    "TNKE5F-18": [76,76,75,73,74,72,74,71],
    "TNKE5F-19": [77,78,78,78,80,79,79,81],
    "TNKE5F-24": [48,49,50,51,50,52,52,53],
    "TNKE6G-13": [43,42,41,40,40,36,37,34],
    "TNKE6G-15": [44,43,44,44,47,46,47,48],
    "TNKE6G-16": [45,46,45,48,51,51,52,51],
    "TNKE6G-20": [68,68,66,70,69,69,69,66],
    "TNKE6H-14": [44,45,46,49,51,51,56,55],
    "TNKE6H-19": [52,52,53,53,56,57,57,56],
    "TNKE6H-22": [76,76,77,76,76,78,74,71],
    "TNKE6I-20": [61,61,64,65,67,68,68,69],
    "TNKE6J-18": [37,38,39,39,39,39,38,38],
    "TNKE6J-25": [44,43,41,41,42,42,41,41],
    "TNKE6J-26": [75,74,76,74,73,73,73,70],
    "TNKE6J-28": [54,54,54,53,52,53,54,56],
    "TNKE6J-30": [53,51,52,54,54,56,57,58],
    "TNKE6J-32": [58,60,61,61,62,60,60,62]
  };

  var MONTH_LABELS = ["", "Jan 2026", "Feb 2026", "Mar 2026", "Apr 2026", "Mei 2026", "Jun 2026", "Jul 2026", "Agu 2026"];
  var DEFAULT_MONTH = 8;

  var TIERS = [
    { key: "<60", label: "<60%", name: "Kritis", color: "#DC2626", textColor: "#FFFFFF", min: -Infinity, max: 60 },
    { key: "60-70", label: "60–70%", name: "Rendah", color: "#F97316", textColor: "#FFFFFF", min: 60, max: 70 },
    { key: "70-80", label: "70–80%", name: "Sedang", color: "#EAB308", textColor: "#422006", min: 70, max: 80 },
    { key: "80-90", label: "80–90%", name: "Baik", color: "#84CC16", textColor: "#1A2E05", min: 80, max: 90 },
    { key: "90-100", label: "90–100%+", name: "Optimal", color: "#16A34A", textColor: "#FFFFFF", min: 90, max: Infinity }
  ];

  // Index by compositeKey: "TNKE|DIVISI 1|C-27"
  var BLOCKS_BY_COMPOSITE = {};
  Object.keys(RAW_ROWS).forEach(function (rawKey) {
    var m = rawKey.match(/^([A-Z]+)(\d+)([A-Z]+-\d+)$/);
    if (!m) return;
    var compositeKey = m[1] + "|DIVISI " + m[2] + "|" + m[3];
    BLOCKS_BY_COMPOSITE[compositeKey] = RAW_ROWS[rawKey];
  });

  function getSeries(estate, divisi, blok) {
    var key = (estate || "TNKE") + "|" + (divisi || "") + "|" + (blok || "");
    if (BLOCKS_BY_COMPOSITE[key]) return BLOCKS_BY_COMPOSITE[key];
    // Fallback by block code only
    var suffix = "|" + (blok || "");
    var found = Object.keys(BLOCKS_BY_COMPOSITE).find(function (k) {
      return k.slice(-suffix.length) === suffix;
    });
    return found ? BLOCKS_BY_COMPOSITE[found] : null;
  }

  function getBlockBccr(estate, divisi, blok, month) {
    var series = getSeries(estate, divisi, blok);
    if (!series) return null;
    var m = Number(month) || DEFAULT_MONTH;
    var idx = Math.min(series.length - 1, Math.max(0, m - 1));
    return series[idx];
  }

  function getTier(val) {
    if (val === null || val === undefined || isNaN(val)) {
      return { key: "nodata", label: "N/A", name: "Tanpa Data", color: "#94A3B8", textColor: "#FFFFFF" };
    }
    var v = Number(val);
    if (v < 60) return TIERS[0];
    if (v < 70) return TIERS[1];
    if (v < 80) return TIERS[2];
    if (v < 90) return TIERS[3];
    return TIERS[4];
  }

  function matchesFilter(val, rangeKey) {
    if (!rangeKey || rangeKey === "all") return true;
    if (val === null || val === undefined || isNaN(val)) return false;
    var v = Number(val);
    if (rangeKey === "<60") return v < 60;
    if (rangeKey === "60-70") return v >= 60 && v < 70;
    if (rangeKey === "70-80") return v >= 70 && v < 80;
    if (rangeKey === "80-90") return v >= 80 && v < 90;
    if (rangeKey === "90-100") return v >= 90;
    return true;
  }

  root.TNKE_BCCR_DATA = {
    year: 2026,
    months: [1, 2, 3, 4, 5, 6, 7, 8],
    monthLabels: MONTH_LABELS,
    defaultMonth: DEFAULT_MONTH,
    tiers: TIERS,
    raw: RAW_ROWS,
    blocks: BLOCKS_BY_COMPOSITE,
    getSeries: getSeries,
    getBlockBccr: getBlockBccr,
    getTier: getTier,
    matchesFilter: matchesFilter
  };
})(window);
