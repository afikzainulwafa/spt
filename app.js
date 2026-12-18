/**
 * SMART PROBLEM TAGGING - Core Application Controller
 * PT SMART Tbk / Corporate Sinarmas-inspired Agronomy Operations Mockup
 */
(function () {
  'use strict';
  try {
    window.__APP_JS_LOADED__ = true;
  // Configuration Constants
  var CONFIG = {
    BLOCK_ZOOM_THRESHOLD: 15, // Zoom >= 15 & Fullscreen shows micro placemarks
    LABEL_ZOOM_THRESHOLD: 14  // Zoom >= 14 shows block name labels
  };
  // Centralized Problem Categories Mapping (Normalized)
    // Centralized 16 Canonical Problem Categories Mapping (Master tnke_spt_problem_master_16.json)
  window.SPT_PROBLEM_CATEGORIES = {
    'pasar pikul semak': { id: 'SPT-01', code: 'pasar_pikul_semak', name: 'Pasar Pikul Semak', unit: 'Ha', timeframe: 'Short Term', sensitivity: 'Major', icon: '🌿', color: '#2563EB', bgColor: '#DBEAFE', borderColor: '#93C5FD' },
    'underpruning': { id: 'SPT-02', code: 'underpruning', name: 'Underpruning', unit: 'Ha', timeframe: 'Short Term', sensitivity: 'Major', icon: '🪓', color: '#EA580C', bgColor: '#FFEDD5', borderColor: '#FDBA74' },
    'areal banjir / tergenang': { id: 'SPT-03', code: 'areal_banjir_tergenang', name: 'Areal Banjir / Tergenang', unit: 'Ha', timeframe: 'Short Term', sensitivity: 'Major', icon: '💧', color: '#0284C7', bgColor: '#E0F2FE', borderColor: '#7DD3FC' },
    'areal banjir': { id: 'SPT-03', code: 'areal_banjir_tergenang', name: 'Areal Banjir / Tergenang', unit: 'Ha', timeframe: 'Short Term', sensitivity: 'Major', icon: '💧', color: '#0284C7', bgColor: '#E0F2FE', borderColor: '#7DD3FC' },
    'titi panen kurang / rusak': { id: 'SPT-04', code: 'titi_panen_kurang_rusak', name: 'Titi Panen Kurang / Rusak', unit: 'Unit', timeframe: 'Short Term', sensitivity: 'Major', icon: '🪵', color: '#7C3AED', bgColor: '#F3E8FF', borderColor: '#D8B4FE' },
    'piringan semak': { id: 'SPT-05', code: 'piringan_semak', name: 'Piringan Semak', unit: 'Ha', timeframe: 'Short Term', sensitivity: 'Minor', icon: '⭕', color: '#059669', bgColor: '#D1FAE5', borderColor: '#6EE7B7' },
    'tph bermasalah': { id: 'SPT-06', code: 'tph_bermasalah', name: 'TPH Bermasalah', unit: 'Ha', timeframe: 'Short Term', sensitivity: 'Minor', icon: '🧺', color: '#0891B2', bgColor: '#CFFAFE', borderColor: '#67E8F9' },
    'gawangan semak': { id: 'SPT-07', code: 'gawangan_semak', name: 'Gawangan Semak', unit: 'Ha', timeframe: 'Long Term', sensitivity: 'Minor', icon: '🌾', color: '#D97706', bgColor: '#FEF3C7', borderColor: '#FCD34D' },
    'defisiensi hara': { id: 'SPT-08', code: 'defisiensi_hara', name: 'Defisiensi Hara', unit: 'Ha', timeframe: 'Very long term', sensitivity: 'Major', icon: '🍃', color: '#CA8A04', bgColor: '#FEF9C3', borderColor: '#FDE047' },
    'titik kosong': { id: 'SPT-09', code: 'titik_kosong', name: 'Titik Kosong', unit: 'Pkk', timeframe: 'Very long term', sensitivity: 'Major', icon: '⚪', color: '#64748B', bgColor: '#F1F5F9', borderColor: '#CBD5E1' },
    'hpt': { id: 'SPT-10', code: 'hpt', name: 'HPT', unit: 'Ha', timeframe: 'Very long term', sensitivity: 'Major', icon: '🐛', color: '#E11D48', bgColor: '#FFE4E6', borderColor: '#FDA4AF' },
    'konektiviti teras / pasar pikul': { id: 'SPT-11', code: 'konektiviti_teras_pasar_pikul', name: 'Konektiviti Teras / Pasar Pikul', unit: 'Ha', timeframe: 'Short Term', sensitivity: 'Major', icon: '🛤️', color: '#4F46E5', bgColor: '#EEF2FF', borderColor: '#C7D2FE' },
    'pokok abnormal': { id: 'SPT-12', code: 'pokok_abnormal', name: 'Pokok Abnormal', unit: 'Pkk', timeframe: 'Very long term', sensitivity: 'Minor', icon: '🌴', color: '#9333EA', bgColor: '#FAF5FF', borderColor: '#E9D5FF' },
    'semak di gawangan (bambu)': { id: 'SPT-13', code: 'semak_di_gawangan_bambu', name: 'Semak di Gawangan (Bambu)', unit: 'Ha', timeframe: 'Long Term', sensitivity: 'Minor', icon: '🎋', color: '#475569', bgColor: '#F8FAFC', borderColor: '#E2E8F0' },
    'semak di gawangan (pisang)': { id: 'SPT-14', code: 'semak_di_gawangan_pisang', name: 'Semak di Gawangan (Pisang)', unit: 'Ha', timeframe: 'Long Term', sensitivity: 'Minor', icon: '🍌', color: '#D946EF', bgColor: '#FDF4FF', borderColor: '#F5D0FE' },
    'gorong-gorong': { id: 'SPT-15', code: 'gorong_gorong', name: 'Gorong-gorong', unit: 'Unit', timeframe: 'Short Term', sensitivity: 'Major / Minor', icon: '🕳️', color: '#F97316', bgColor: '#FFF7ED', borderColor: '#FED7AA' },
    'jembatan / box culvert': { id: 'SPT-16', code: 'jembatan_box_culvert', name: 'Jembatan / Box culvert', unit: 'Unit', timeframe: 'Short Term', sensitivity: 'Major / Minor', icon: '🌉', color: '#DB2777', bgColor: '#FDF2F8', borderColor: '#FBCFE8' }
  };
  window.getProblemCategoryConfig = function(problemNormalized) {
    var raw = String(problemNormalized || '').toLowerCase().trim().replace(/\s+/g, ' ');
    if (raw === 'uderpruning') raw = 'underpruning';
    if (raw === 'areal banjir') raw = 'areal banjir / tergenang';
    if (window.SPT_PROBLEM_CATEGORIES[raw]) {
      return window.SPT_PROBLEM_CATEGORIES[raw];
    }
    for (var k in window.SPT_PROBLEM_CATEGORIES) {
      var item = window.SPT_PROBLEM_CATEGORIES[k];
      if (item.id && item.id.toLowerCase() === raw) return item;
      if (item.name && item.name.toLowerCase() === raw) return item;
    }
    return {
      id: raw.replace(/\s+/g, '_'),
      name: problemNormalized || 'Problem',
      unit: 'titik',
      icon: '⚠️',
      color: '#64748B',
      bgColor: '#F1F5F9',
      borderColor: '#E2E8F0'
    };
  };
  // Global State
  var state = {
    mapMode: 'coverage',
    problemCategory: 'all',
    problemHeatmapMode: 'problem',
    problemMaster: null,
    actionPlanMockup: null,
    problemAnalytics: null,
    estate: 'TNKE',
    division: 'all',
    block: 'all',
    period: 'September 2026',
    activeLegendFilter: null,
    selectedBlockKey: null,
    isDrawerOpen: false,
    currentView: 'dashboard',
    trendMode: 'monthly',
    trendMetric: 'moving',
    currentDocIndex: 0,
    geoJsonData: null,
    indexedGeoData: null,
    allFindings: [],
    mapsInitialized: false,
    mapAssessment: null,
    mapBccr: null,
    mapProblem: null,
    assessmentGeoJsonLayer: null,
    assessmentLabelsLayer: null,
    featureLayersByKey: {},
    bccrGeoJsonLayer: null,
    problemGeoJsonLayer: null,
    bccrLabelsLayer: null,
    problemLabelsLayer: null,
    mapProblemSummaryLayer: null,
    problemMicroMarkersLayer: null,
    problemTagsLayerGroup: null,
    problemTagsGeoJson: null,
    showProblemTags: true,
    selectedTagId: null,
    selectedHistoryDate: null,
    problemFilterDivision: 'all',
    problemFilterCategory: 'all',
    problemFilterSensitivity: 'all',
    problemFilterStatus: 'all',
    problemFilterTimeframe: 'all',
    problemFilterBlock: 'all',
    bccrFilterRange: 'all',
    focusedBlock: null,
    isFullscreenBccr: false,
    isFullscreenProblem: false,
    addFindingMode: false,
    pendingFinding: null,
    asesmenFilterDivision: 'all',
    asesmenFilterStatus: 'all',
    asesmenFilterVerif: 'all',
    polygonLabelsLayerGroup: null,
    activeActivityFilter: 'all',
    trackingGeoJson: null,
    trackingBufferLayerGroup: null,
    trackingLineLayerGroup: null,
    selectedTrackingKey: null,
    cachedTrackingBuffers: {}
  };
  // =========================================================================
  // UTILITY HELPERS
  // =========================================================================
  function showToast(message, duration) {
    var container = document.getElementById('toastContainer');
    if (!container) return;
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = '<span>ℹ️</span><span>' + message + '</span>';
    container.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 200);
    }, duration || 2600);
  }
  function formatNum(val, decimals) {
    if (val === null || val === undefined || isNaN(val)) return '-';
    return Number(val).toLocaleString('id-ID', {
      minimumFractionDigits: decimals !== undefined ? decimals : 2,
      maximumFractionDigits: decimals !== undefined ? decimals : 2
    });
  }
  // =========================================================================
  // INITIALIZATION & ROUTING
  // =========================================================================
  // =========================================================================
  // PROGRESS ASSESSMENT BLOK HELPERS & DATA CONTROLLER
  // =========================================================================
  function getAssessmentColor(pct) {
    if (pct <= 0) return '#9E9E9E';  // 0%: Abu-abu (Belum di-assess)
    if (pct <= 25) return '#EF5350'; // >0-25%: Merah lembut
    if (pct <= 50) return '#FFA726'; // >25-50%: Oranye
    if (pct <= 75) return '#FFEE58'; // >50-75%: Kuning
    if (pct < 100) return '#9CCC65'; // >75-<100%: Hijau muda
    return '#2E7D32';                // 100%: Hijau tua (Lengkap)
  }
  function matchesLegendFilter(pct, filterRange) {
    if (!filterRange || filterRange === 'all') return true;
    if (filterRange === '0') return pct === 0;
    if (filterRange === '>0-25') return pct > 0 && pct <= 25;
    if (filterRange === '>25-50') return pct > 25 && pct <= 50;
    if (filterRange === '>50-75') return pct > 50 && pct <= 75;
    if (filterRange === '>75-<100') return pct > 75 && pct < 100;
    if (filterRange === '100') return pct === 100;
    return true;
  }
  function pointInPolygon(point, vs) {
    var x = point[0], y = point[1];
    var inside = false;
    for (var i = 0, j = vs.length - 1; i < vs.length; j = i++) {
      var xi = vs[i][0], yi = vs[i][1];
      var xj = vs[j][0], yj = vs[j][1];
      var intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }
  function getFeatureCentroid(feature) {
    var coords = [];
    if (!feature || !feature.geometry) return [0, 0];
    if (feature.geometry.type === 'Polygon') {
      coords = feature.geometry.coordinates[0];
    } else if (feature.geometry.type === 'MultiPolygon') {
      var maxLen = 0, maxIdx = 0;
      feature.geometry.coordinates.forEach(function(poly, idx) {
        if (poly[0] && poly[0].length > maxLen) {
          maxLen = poly[0].length;
          maxIdx = idx;
        }
      });
      coords = feature.geometry.coordinates[maxIdx] ? feature.geometry.coordinates[maxIdx][0] : [];
    }
    if (!coords || coords.length === 0) return [0, 0];
    var sumLng = 0, sumLat = 0;
    for (var i = 0; i < coords.length; i++) {
      sumLng += coords[i][0];
      sumLat += coords[i][1];
    }
    return [sumLat / coords.length, sumLng / coords.length];
  }
  function getFeatureInteriorPoint(feature) {
    var center = getFeatureCentroid(feature);
    var centerPt = [center[1], center[0]]; // [lng, lat]
    var outerRing = [];
    if (!feature || !feature.geometry) return [center[0], center[1]];
    if (feature.geometry.type === 'Polygon') {
      outerRing = feature.geometry.coordinates[0];
    } else if (feature.geometry.type === 'MultiPolygon') {
      var maxLen = 0, maxIdx = 0;
      feature.geometry.coordinates.forEach(function(poly, idx) {
        if (poly[0] && poly[0].length > maxLen) {
          maxLen = poly[0].length;
          maxIdx = idx;
        }
      });
      outerRing = feature.geometry.coordinates[maxIdx] ? feature.geometry.coordinates[maxIdx][0] : [];
    }
    if (outerRing && outerRing.length > 0 && pointInPolygon(centerPt, outerRing)) {
      return [center[0], center[1]]; // [lat, lng]
    }
    if (outerRing && outerRing.length > 0) {
      var minX = outerRing[0][0], maxX = outerRing[0][0];
      var minY = outerRing[0][1], maxY = outerRing[0][1];
      for (var i = 1; i < outerRing.length; i++) {
        if (outerRing[i][0] < minX) minX = outerRing[i][0];
        if (outerRing[i][0] > maxX) maxX = outerRing[i][0];
        if (outerRing[i][1] < minY) minY = outerRing[i][1];
        if (outerRing[i][1] > maxY) maxY = outerRing[i][1];
      }
      var testY = (minY + maxY) / 2;
      var stepX = (maxX - minX) / 20;
      for (var x = minX + stepX; x < maxX; x += stepX) {
        if (pointInPolygon([x, testY], outerRing)) {
          return [testY, x]; // [lat, lng]
        }
      }
    }
    return [center[0], center[1]];
  }
  function updateAssessmentSummaryCards() {
    if (!window.tnkeStore) return;
    var summary = window.tnkeStore.getAggregatedObservation(state.estate, state.division, state.activeActivityFilter);
    if (!summary) return;
    var cardTotalVal = document.getElementById('cardTotalLuasValue');
    var cardTotalSub = document.getElementById('cardTotalLuasSubtext');
    var cardSudahVal = document.getElementById('cardSudahAssessValue');
    var cardSudahSub = document.getElementById('cardSudahAssessSubtext');
    var cardCompleteVal = document.getElementById('cardCompleteValue');
    var cardCompleteSub = document.getElementById('cardCompleteSubtext');
    var cardTemuanVal = document.getElementById('cardTemuanValue');
    var cardTemuanSub = document.getElementById('cardTemuanSubtext');
    if (cardTotalVal) cardTotalVal.textContent = formatNum(summary.totalLuasBlokHa, 1);
    if (cardTotalSub) cardTotalSub.textContent = summary.totalBlokCount + ' blok dalam scope';
    if (cardSudahVal) cardSudahVal.textContent = formatNum(summary.totalUniqueDiassessHa, 1);
    if (cardSudahSub) cardSudahSub.textContent = formatNum(summary.totalCoveragePct, 1) + '% dari total luas';
    if (cardCompleteVal) cardCompleteVal.textContent = summary.assessmentLengkapBlokCount;
    if (cardCompleteSub) cardCompleteSub.textContent = 'dari ' + summary.totalBlokCount + ' blok dalam filter';
    if (cardTemuanVal) cardTemuanVal.textContent = summary.totalKunjunganCount;
    if (cardTemuanSub) cardTemuanSub.textContent = 'Catatan Sesi Kunjungan Lapangan';
  }
  function renderProductionTrendLineChart(mode) {
    state.prodChartMode = mode || state.prodChartMode || 'yield';
    var btnYield = document.getElementById('btnToggleYield');
    var btnBccr = document.getElementById('btnToggleBccr');
    if (btnYield && btnBccr) {
      if (state.prodChartMode === 'yield') {
        btnYield.classList.add('active');
        btnBccr.classList.remove('active');
      } else {
        btnBccr.classList.add('active');
        btnYield.classList.remove('active');
      }
    }
    var wrapper = document.getElementById('prodChartWrapper');
    var svgEl = document.getElementById('prodLineChartSvg');
    if (!wrapper && !svgEl) return;
    var estate = state.estate || 'TNKE';
    var division = state.division || 'all';
    var periodStr = state.period || 'September 2026';
    var captionEl = document.getElementById('chartMovingCaption');
    if (captionEl) {
      var unitTxt = state.prodChartMode === 'yield' ? 'Yield Moving (ton/ha)' : 'Rasio BCCR (%)';
      captionEl.textContent = 'Metrik: ' + unitTxt + ' · Moving 12 Bulan · Cut-off: ' + periodStr;
    }
    var parts = periodStr.split(' ');
    var monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var cutoffMonthIdx = 8;
    var cutoffYear = 2026;
    if (parts.length >= 2) {
      var idx = monthNames.findIndex(function (m) { return m.toLowerCase() === parts[0].toLowerCase(); });
      if (idx !== -1) cutoffMonthIdx = idx;
      var y = parseInt(parts[1], 10);
      if (!isNaN(y)) cutoffYear = y;
    }
    var points = [];
    var startMonth = cutoffMonthIdx - 11;
    var startYear = cutoffYear;
    if (startMonth < 0) {
      startMonth += 12;
      startYear -= 1;
    }
    for (var i = 0; i < 24; i++) {
      var curM = (startMonth + i) % 12;
      var curY = startYear + Math.floor((startMonth + i) / 12);
      var labelShort = shortMonths[curM] + ' ' + (curY % 100);
      var labelFull = monthNames[curM] + ' ' + curY;
      var isCutoff = (i === 11);
      var isProjection = (i > 11);
      points.push({
        idx: i,
        month: curM,
        year: curY,
        labelShort: labelShort,
        labelFull: labelFull,
        isCutoff: isCutoff,
        isProjection: isProjection
      });
    }
    var divScale = (division === 'all') ? 1.0 : (division === 'DIVISI 1' ? 0.98 : division === 'DIVISI 2' ? 1.02 : 0.96);
    var minY, maxY, unit;
    var actualData = [];
    var potensiData = [];
    var projectionData = [];
    if (state.prodChartMode === 'yield') {
      minY = 15.0;
      maxY = 28.0;
      unit = ' ton/ha';
      var baseActual = [18.2, 18.5, 18.9, 19.3, 19.1, 19.8, 20.2, 20.6, 21.0, 21.5, 21.9, 22.4];
      var basePotensi = [25.5, 25.5, 25.6, 25.6, 25.7, 25.7, 25.8, 25.8, 26.0, 26.0, 26.1, 26.1, 26.2, 26.2, 26.3, 26.3, 26.4, 26.4, 26.5, 26.5, 26.5, 26.5, 26.5, 26.5];
      var baseProj = [22.4, 22.7, 23.0, 23.3, 23.6, 23.8, 24.1, 24.3, 24.5, 24.7, 24.8, 24.9, 25.0];
      actualData = baseActual.map(function (v) { return +(v * divScale).toFixed(1); });
      potensiData = basePotensi.map(function (v) { return +(v * divScale).toFixed(1); });
      projectionData = baseProj.map(function (v) { return +(v * divScale).toFixed(1); });
    } else {
      minY = 70.0;
      maxY = 100.0;
      unit = '%';
      var baseActual = [81.2, 82.0, 82.8, 83.5, 84.0, 84.8, 85.5, 86.2, 87.0, 87.6, 88.1, 88.5];
      var basePotensi = [95.0, 95.0, 95.2, 95.2, 95.5, 95.5, 95.5, 95.8, 95.8, 96.0, 96.0, 96.0, 96.0, 96.0, 96.0, 96.0, 96.0, 96.0, 96.0, 96.0, 96.0, 96.0, 96.0, 96.0];
      var baseProj = [88.5, 89.1, 89.6, 90.2, 90.8, 91.3, 91.8, 92.2, 92.6, 92.9, 93.1, 93.3, 93.5];
      actualData = baseActual.map(function (v) { return +(v * Math.min(1.02, divScale)).toFixed(1); });
      potensiData = basePotensi;
      projectionData = baseProj.map(function (v) { return +(v * Math.min(1.02, divScale)).toFixed(1); });
    }
    var width = 940, height = 310;
    var padL = 50, padR = 25, padT = 35, padB = 50;
    var plotW = width - padL - padR;
    var plotH = height - padT - padB;
    function getX(i) {
      return padL + (i / 23) * plotW;
    }
    function getY(v) {
      var norm = (v - minY) / (maxY - minY);
      return padT + plotH - Math.max(0, Math.min(1, norm)) * plotH;
    }
    var svgHtml = '';
    // Shaded area for projection after cut-off
    var xCutoff = getX(11);
    var xEnd = getX(23);
    svgHtml += '<rect x="' + xCutoff + '" y="' + padT + '" width="' + (xEnd - xCutoff) + '" height="' + plotH + '" fill="rgba(249, 115, 22, 0.05)" rx="4"/>';
    // Gridlines & Y-Axis Labels
    var steps = 4;
    for (var k = 0; k <= steps; k++) {
      var valTick = minY + (k / steps) * (maxY - minY);
      var yPos = getY(valTick);
      svgHtml += '<line x1="' + padL + '" y1="' + yPos + '" x2="' + (width - padR) + '" y2="' + yPos + '" stroke="#F1F5F9" stroke-width="1"/>';
      svgHtml += '<text x="' + (padL - 8) + '" y="' + (yPos + 3) + '" text-anchor="end" fill="#94A3B8" font-size="10" font-weight="600">' + valTick.toFixed(1) + (unit === '%' ? '%' : '') + '</text>';
    }
    // Cut-off Vertical Line
    svgHtml += '<line x1="' + xCutoff + '" y1="' + padT + '" x2="' + xCutoff + '" y2="' + (padT + plotH) + '" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="4,4"/>';
    var cutoffLabel = 'Cut-off: ' + points[11].labelShort;
    svgHtml += '<g transform="translate(' + xCutoff + ', ' + (padT - 12) + ')">';
    svgHtml += '<rect x="-45" y="-10" width="90" height="18" rx="4" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1"/>';
    svgHtml += '<text x="0" y="2" text-anchor="middle" fill="#475569" font-size="10" font-weight="700">' + cutoffLabel + '</text>';
    svgHtml += '</g>';
    // X-Axis Labels
    for (var i = 0; i < 24; i++) {
      var pt = points[i];
      var xp = getX(i);
      var yp = padT + plotH + 18;
      var fillClr = pt.isCutoff ? '#0F172A' : (pt.isProjection ? '#EA580C' : '#64748B');
      var fontWeight = pt.isCutoff ? '800' : '600';
      svgHtml += '<text x="' + xp + '" y="' + yp + '" text-anchor="middle" fill="' + fillClr + '" font-size="9.5" font-weight="' + fontWeight + '">' + pt.labelShort + '</text>';
    }
    // Potensi Line (Solid Grey)
    var potPath = '';
    for (var i = 0; i < 24; i++) {
      var xp = getX(i);
      var yp = getY(potensiData[i]);
      potPath += (i === 0 ? 'M' : 'L') + xp + ',' + yp + ' ';
    }
    svgHtml += '<path d="' + potPath + '" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>';
    for (var i = 0; i < 24; i++) {
      var xp = getX(i);
      var yp = getY(potensiData[i]);
      svgHtml += '<circle cx="' + xp + '" cy="' + yp + '" r="2.5" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.5"/>';
    }
    // Aktual Line (Solid Red)
    var actPath = '';
    for (var i = 0; i <= 11; i++) {
      var xp = getX(i);
      var yp = getY(actualData[i]);
      actPath += (i === 0 ? 'M' : 'L') + xp + ',' + yp + ' ';
    }
    svgHtml += '<path d="' + actPath + '" fill="none" stroke="#DC2626" stroke-width="2.5" stroke-linecap="round"/>';
    for (var i = 0; i <= 11; i++) {
      var xp = getX(i);
      var yp = getY(actualData[i]);
      svgHtml += '<circle cx="' + xp + '" cy="' + yp + '" r="3.5" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.5"/>';
    }
    // Proyeksi Skenario Line (Dashed Orange)
    var projPath = '';
    for (var i = 11; i < 24; i++) {
      var projIdx = i - 11;
      var xp = getX(i);
      var yp = getY(projectionData[projIdx]);
      projPath += (i === 11 ? 'M' : 'L') + xp + ',' + yp + ' ';
    }
    svgHtml += '<path d="' + projPath + '" fill="none" stroke="#EA580C" stroke-width="2.5" stroke-dasharray="6,4" stroke-linecap="round"/>';
    for (var i = 11; i < 24; i++) {
      var projIdx = i - 11;
      var xp = getX(i);
      var yp = getY(projectionData[projIdx]);
      svgHtml += '<circle cx="' + xp + '" cy="' + yp + '" r="3.5" fill="#EA580C" stroke="#FFFFFF" stroke-width="1.5"/>';
    }
    // Hover Indicator
    svgHtml += '<line id="hoverGuideLine" x1="0" y1="' + padT + '" x2="0" y2="' + (padT + plotH) + '" stroke="#475569" stroke-width="1" stroke-dasharray="2,2" style="display:none;"/>';
    svgEl.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    var wrapper = document.getElementById('prodChartWrapper');
    if (wrapper) {
      wrapper.innerHTML = '<svg id="prodLineChartSvg" viewBox="0 0 540 210" class="prod-line-svg" preserveAspectRatio="none">' + svgHtml + '</svg>' +
        '<div class="prod-chart-tooltip" id="prodChartTooltip" style="display:none;"></div>';
    } else if (svgEl) {
      svgEl.innerHTML = svgHtml;
    }
    // Tooltip hover interactions
    var tooltipEl = document.getElementById('prodChartTooltip');
    var wrapperEl = document.getElementById('prodChartWrapper');
    if (wrapperEl && tooltipEl) {
      wrapperEl.onmousemove = function (e) {
        var rect = wrapperEl.getBoundingClientRect();
        var mouseX = e.clientX - rect.left;
        var relX = (mouseX / rect.width) * width;
        var closestIdx = 0;
        var minDist = 999999;
        for (var i = 0; i < 24; i++) {
          var dist = Math.abs(getX(i) - relX);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = i;
          }
        }
        var pt = points[closestIdx];
        var pX = getX(closestIdx);
        var guideLine = document.getElementById('hoverGuideLine');
        if (guideLine) {
          guideLine.setAttribute('x1', pX);
          guideLine.setAttribute('x2', pX);
          guideLine.style.display = 'block';
        }
        var valTxt = '';
        var valClr = '#DC2626';
        var tagStatus = pt.isCutoff ? ' (Cut-off)' : (pt.isProjection ? ' (Proyeksi)' : ' (Historis)');
        if (closestIdx <= 11) {
          valTxt = actualData[closestIdx] + unit;
          valClr = '#DC2626';
        } else {
          valTxt = projectionData[closestIdx - 11] + unit;
          valClr = '#EA580C';
        }
        var potTxt = potensiData[closestIdx] + unit;
        tooltipEl.style.display = 'block';
        tooltipEl.style.left = (pX / width * 100) + '%';
        tooltipEl.style.top = Math.max(10, (getY(closestIdx <= 11 ? actualData[closestIdx] : projectionData[closestIdx - 11]) / height * 100) - 5) + '%';
        tooltipEl.innerHTML =
          '<div style="font-weight:700;margin-bottom:3px;color:#F8FAFC;">' + pt.labelFull + tagStatus + '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;">' +
            '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + valClr + ';"></span>' +
            '<span>' + (closestIdx <= 11 ? 'Aktual' : 'Proyeksi Skenario') + ': <strong>' + valTxt + '</strong></span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#94A3B8;"></span>' +
            '<span>Potensi: <strong>' + potTxt + '</strong></span>' +
          '</div>';
      };
      wrapperEl.onmouseleave = function () {
        var guideLine = document.getElementById('hoverGuideLine');
        if (guideLine) guideLine.style.display = 'none';
        if (tooltipEl) tooltipEl.style.display = 'none';
      };
    }
  }
    // =========================================================================
  // OBSERVASI ENHANCEMENTS: SIKLUS, 4 KPIS, 4 TABS, DONUT & DIVISION COMP
  // =========================================================================
  state.selectedDonutActivity = 'all';
  state.divTableUnit = 'pct';
  state.activeObsTab = 'kegiatanDivisi';

  function switchObsTab(tabId) {
    if (tabId === 'petaCakupan') {
      switchView('mapCoverage', true);
      return;
    }
    state.activeObsTab = tabId;
    var tabs = ['kegiatanDivisi', 'targetRealisasi', 'aktivitasHarian'];
    var tabMap = {
      kegiatanDivisi: { btn: 'tabBtnKegiatanDivisi', panel: 'obsTabKegiatanDivisi' },
      targetRealisasi: { btn: 'tabBtnTargetRealisasi', panel: 'obsTabTargetRealisasi' },
      aktivitasHarian: { btn: 'tabBtnAktivitasHarian', panel: 'obsTabAktivitasHarian' }
    };

    tabs.forEach(function (t) {
      var info = tabMap[t];
      var btn = document.getElementById(info.btn);
      var panel = document.getElementById(info.panel);
      if (btn) {
        if (t === tabId) btn.classList.add('active');
        else btn.classList.remove('active');
      }
      if (panel) {
        panel.style.display = (t === tabId) ? 'block' : 'none';
        if (t === tabId) panel.classList.add('active');
        else panel.classList.remove('active');
      }
    });

    if (tabId === 'aktivitasHarian') {
      renderDailyActivityView();
    }
  }

  function getDivisionProblemStats(divName) {
    // Reconciled 1:1 dummy dataset: 42 problems, 38 action plans, 4 without AP, 36 open, 6 closed
    return {
      activeCategories: 36,
      openProblems: 36,
      openCount: 4,
      totalFindings: 42,
      actPct: 15.8,
      closedCount: 6,
      totalPlans: 38,
      overdueCount: 1
    };
  }

  function renderScheduleTable() {
    var tbody = document.getElementById('scheduleTableBody');
    if (!tbody || !window.tnkeStore) return;

    var cycle = window.tnkeStore.getObservasiCycleData(state.division);
    var totalArea = cycle.totalLuasEstateHa || 3303.3;
    var observedActualW4 = cycle.combinedUniqueCoverageHa || 1914.8;

    // Strict 1/7 weekly proportion from total area
    var weeklyPace = +(totalArea / 7).toFixed(1);

    var weeks = [
      { num: 1, name: 'Minggu 1', period: '01 Sep – 07 Sep 2026', type: 'actual', actualRatio: 0.22 },
      { num: 2, name: 'Minggu 2', period: '08 Sep – 14 Sep 2026', type: 'actual', actualRatio: 0.46 },
      { num: 3, name: 'Minggu 3', period: '15 Sep – 21 Sep 2026', type: 'actual', actualRatio: 0.71 },
      { num: 4, name: 'Minggu 4 (Evaluasi)', period: '22 Sep – 30 Sep 2026', type: 'eval', actualRatio: 1.0 },
      { num: 5, name: 'Minggu 5 (Proyeksi)', period: '01 Okt – 07 Okt 2026', type: 'proj', projWeek: 1 },
      { num: 6, name: 'Minggu 6 (Proyeksi)', period: '08 Okt – 14 Okt 2026', type: 'proj', projWeek: 2 },
      { num: 7, name: 'Minggu 7 (Akhir)', period: '15 Okt – 20 Okt 2026', type: 'final' }
    ];

    var remainingArea = Math.max(0, +(totalArea - observedActualW4).toFixed(1));
    var remainingOpDays = cycle.remainingDays || 17;
    var dailyRate = +(remainingArea / remainingOpDays).toFixed(1);

    var html = '';

    weeks.forEach(function (w) {
      var isW7 = (w.num === 7);
      // Weekly target is strictly totalArea / 7
      var targetMingguan = isW7 ? +(totalArea - weeklyPace * 6).toFixed(1) : weeklyPace;
      var targetKumulatif = isW7 ? totalArea : +(weeklyPace * w.num).toFixed(1);
      var targetKumPct = +( (targetKumulatif / totalArea) * 100 ).toFixed(1);

      var realisasiHtml = '';
      var deviasiHtml = '';
      var statusBadge = '';
      var rowStyle = '';

      if (w.type === 'actual') {
        var actKum = +(observedActualW4 * w.actualRatio).toFixed(1);
        var actPct = +( (actKum / totalArea) * 100 ).toFixed(1);
        var devHa = +(actKum - targetKumulatif).toFixed(1);
        var isSesuai = devHa >= 0;

        realisasiHtml = formatNum(actKum, 1) + ' ha (' + formatNum(actPct, 1) + '%)';
        deviasiHtml = '<span style="color:' + (isSesuai ? '#059669' : '#DC2626') + ';font-weight:700;">' +
          (isSesuai ? '+' : '') + formatNum(devHa, 1) + ' ha</span>';
        statusBadge = isSesuai ? '<span class="badge-div-sesuai">Sesuai target</span>' : '<span class="badge-div-tertinggal">Tertinggal</span>';
      } else if (w.type === 'eval') {
        rowStyle = 'background:#FFFBEB;font-weight:600;';
        var actKum = observedActualW4;
        var actPct = cycle.actualPct;
        var devHa = cycle.gapHa;
        var isSesuai = cycle.status === 'Sesuai target';

        realisasiHtml = '<strong style="color:#0D9488;">' + formatNum(actKum, 1) + ' ha (' + formatNum(actPct, 1) + '%)</strong>';
        deviasiHtml = '<span style="color:' + (isSesuai ? '#059669' : '#DC2626') + ';font-weight:700;">' +
          (isSesuai ? '+' : '') + formatNum(devHa, 1) + ' ha</span>';
        statusBadge = isSesuai ? '<span class="badge-div-sesuai">Sesuai target</span>' : '<span class="badge-div-tertinggal">Tertinggal</span>';
      } else if (w.type === 'proj') {
        rowStyle = 'opacity:0.9;';
        var estKum = +(observedActualW4 + (dailyRate * 6 * w.projWeek)).toFixed(1);
        realisasiHtml = 'Est. ' + formatNum(estKum, 1) + ' ha';
        deviasiHtml = 'Laju ' + formatNum(dailyRate, 1) + ' ha/hari';
        statusBadge = '<span class="badge-data-simulasi">Proyeksi</span>';
      } else if (w.type === 'final') {
        rowStyle = 'opacity:0.95;background:#F0FDF4;font-weight:700;';
        realisasiHtml = '<span style="color:#059669;font-weight:800;">Target 100% Selesai</span>';
        deviasiHtml = 'Selesai Siklus';
        statusBadge = '<span class="badge-div-sesuai">Target Akhir</span>';
      }

      html += '<tr style="' + rowStyle + '">' +
        '<td><strong>' + w.name + '</strong></td>' +
        '<td>' + w.period + '</td>' +
        '<td style="text-align:right;font-weight:600;">' + formatNum(targetMingguan, 1) + ' ha</td>' +
        '<td style="text-align:right;">' + formatNum(targetKumulatif, 1) + ' ha (' + formatNum(targetKumPct, 1) + '%)</td>' +
        '<td style="text-align:right;">' + realisasiHtml + '</td>' +
        '<td style="text-align:right;">' + deviasiHtml + '</td>' +
        '<td style="text-align:center;">' + statusBadge + '</td>' +
        '</tr>';
    });

    tbody.innerHTML = html;

    // Update summary boxes above schedule table
    var elSchedTargetVal = document.getElementById('schedSummaryTargetVal');
    var elSchedTargetSub = document.getElementById('schedSummaryTargetSub');
    var targetHa = cycle.targetCoverageHa || +(totalArea * 0.60).toFixed(1);
    var remHa = cycle.remainingAreaHa != null ? cycle.remainingAreaHa : remainingArea;

    if (elSchedTargetVal) {
      elSchedTargetVal.textContent = formatNum(targetHa, 1) + ' ha (' + formatNum(cycle.targetPct, 1) + '%)';
    }
    if (elSchedTargetSub) {
      elSchedTargetSub.textContent = 'Realisasi: ' + formatNum(observedActualW4, 1) + ' ha (' + formatNum(cycle.actualPct, 1) + '%)';
    }

    var elSchedDevVal = document.getElementById('schedSummaryDeviasiVal');
    var elSchedDevSub = document.getElementById('schedSummaryDeviasiSub');
    if (elSchedDevVal) {
      var isSurplus = cycle.gapHa >= 0;
      elSchedDevVal.className = 'sched-val ' + (isSurplus ? 'text-teal' : 'text-red');
      elSchedDevVal.textContent = (isSurplus ? '+' : '') + formatNum(cycle.gapHa, 1) + ' ha';
    }
    if (elSchedDevSub) {
      var isSurplus = cycle.gapHa >= 0;
      var badgeCls = isSurplus ? 'badge-div-sesuai' : 'badge-div-tertinggal';
      var badgeText = isSurplus ? 'Surplus' : 'Tertinggal';
      elSchedDeviasiSub.innerHTML = '<span class="' + badgeCls + '">' + badgeText + '</span> vs target ' + formatNum(cycle.targetPct, 1) + '%';
    }

    var elSchedLajuVal = document.getElementById('schedSummaryLajuVal');
    var elSchedLajuSub = document.getElementById('schedSummaryLajuSub');
    if (elSchedLajuVal) {
      elSchedLajuVal.textContent = formatNum(cycle.requiredDailyRateHa, 1) + ' ha/hari';
    }
    if (elSchedLajuSub) {
      var divSuffix = (state.division && state.division !== 'all') ? ' (' + state.division + ')' : '';
      elSchedLajuSub.textContent = formatNum(remHa, 1) + ' ha tersisa dalam ' + (cycle.remainingDays || 17) + ' hari operasional (tanpa Minggu)' + divSuffix;
    }

    // Dynamic rendering & highlight for Rekap Target vs Realisasi per Divisi
    var rekapTbody = document.getElementById('rekapTargetTableBody');
    if (rekapTbody && cycle.divisionComparison) {
      var rekapHtml = '';
      var allDivs = cycle.divisionComparison;
      var sumArea = 0;
      var sumObs = 0;

      allDivs.forEach(function (d) {
        sumArea += d.totalAreaHa;
        sumObs += d.observedHa;
        var dTarget = +(d.totalAreaHa * 0.60).toFixed(1);
        var dDiff = +(d.observedHa - dTarget).toFixed(1);
        var isSesuai = (d.observedHa >= dTarget);
        var isCurrentDiv = (state.division !== 'all' && d.divisi === state.division);
        var rowStyle = isCurrentDiv ? 'background:#EFF6FF;font-weight:700;' : '';

        rekapHtml += '<tr data-divisi="' + d.divisi + '" style="cursor:pointer;' + rowStyle + '" onclick="window.SPT_APP.selectDivisionFromTable(\'' + d.divisi + '\')">' +
          '<td><strong>' + d.divisi + (isCurrentDiv ? ' ✦' : '') + '</strong></td>' +
          '<td style="text-align:right;">' + formatNum(d.totalAreaHa, 1) + ' ha</td>' +
          '<td style="text-align:right;">' + formatNum(dTarget, 1) + ' ha</td>' +
          '<td style="text-align:right;">' + formatNum(d.observedHa, 1) + ' ha</td>' +
          '<td style="text-align:right;font-weight:700;color:' + (isSesuai ? '#059669' : '#D97706') + ';">' + formatNum(d.coveragePct, 1) + '%</td>' +
          '<td style="text-align:right;color:' + (isSesuai ? '#059669' : '#DC2626') + ';font-weight:700;">' + (dDiff >= 0 ? '+' : '') + formatNum(dDiff, 1) + ' ha</td>' +
          '<td style="text-align:center;">' + (isSesuai ? '<span class="badge-div-sesuai">Sesuai target</span>' : '<span class="badge-div-tertinggal">Tertinggal</span>') + '</td>' +
          '</tr>';
      });

      var totTarget = +(sumArea * 0.60).toFixed(1);
      var totPct = +( (sumObs / sumArea) * 100 ).toFixed(1);
      var totDiff = +(sumObs - totTarget).toFixed(1);
      var totSesuai = totDiff >= 0;

      rekapHtml += '<tr style="background:#F8FAFC;font-weight:800;border-top:1.5px solid #CBD5E1;">' +
        '<td><strong>TNKE ESTATE</strong></td>' +
        '<td style="text-align:right;">' + formatNum(sumArea, 1) + ' ha</td>' +
        '<td style="text-align:right;">' + formatNum(totTarget, 1) + ' ha</td>' +
        '<td style="text-align:right;color:#0D9488;">' + formatNum(sumObs, 1) + ' ha</td>' +
        '<td style="text-align:right;color:#0D9488;">' + formatNum(totPct, 1) + '%</td>' +
        '<td style="text-align:right;color:' + (totSesuai ? '#059669' : '#DC2626') + ';">' + (totDiff >= 0 ? '+' : '') + formatNum(totDiff, 1) + ' ha</td>' +
        '<td style="text-align:center;">' + (totSesuai ? '<span class="badge-div-sesuai">Sesuai target</span>' : '<span class="badge-div-tertinggal">Tertinggal</span>') + '</td>' +
        '</tr>';

      rekapTbody.innerHTML = rekapHtml;
    }
  }

  function getActiveDashboardSelectors() {
    if (!window.SPT_SELECTORS) return null;
    return window.SPT_SELECTORS.getDashboardSelectors({
      estate: state.estate || 'TNKE',
      division: state.division || 'all',
      block: state.block || 'all',
      period: state.period || 'September 2026'
    });
  }

  function renderObsWeeklyChart(cycle) {
    var svg = document.getElementById('obsWeeklyChartSvg');
    if (!svg || !cycle) return;

    var totalArea = cycle.totalLuasEstateHa || 0;
    if (totalArea <= 0) {
      svg.innerHTML = '<text x="265" y="100" text-anchor="middle" fill="#94A3B8" font-size="12">Belum ada data observasi pada scope ini</text>';
      return;
    }

    var targetPcts = [14.3, 28.6, 42.9, 60.0, 74.0, 88.0, 100.0];
    var rawActualHa = cycle.weeklyActualCumulativeHa || [
      +(cycle.combinedUniqueCoverageHa * 0.22).toFixed(1),
      +(cycle.combinedUniqueCoverageHa * 0.46).toFixed(1),
      +(cycle.combinedUniqueCoverageHa * 0.71).toFixed(1),
      cycle.combinedUniqueCoverageHa,
      null, null, null
    ];
    var actualPcts = rawActualHa.slice(0, 4).map(function (v) {
      return v != null ? (v / totalArea) * 100 : 0;
    });
    var w4Pct = actualPcts[3];
    var remPct = Math.max(0, 100 - w4Pct);
    var remDays = cycle.remainingDays || 17;
    var reqPcts = [
      w4Pct,
      Math.min(100, w4Pct + remPct * (6 / remDays)),
      Math.min(100, w4Pct + remPct * (12 / remDays)),
      100.0
    ];

    function xPos(i) { return 42 + i * 52; }
    function yPos(v) { return 218 - v * 1.92; }
    function toPts(arr, startIdx) {
      return arr.map(function (v, idx) {
        return xPos(idx + (startIdx || 0)).toFixed(1) + ',' + yPos(v).toFixed(1);
      }).join(' ');
    }

    var html = '';
    [0, 25, 50, 75, 100].forEach(function (v) {
      var y = yPos(v).toFixed(1);
      html += '<line x1="36" x2="366" y1="' + y + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1"/>';
      html += '<text x="31" y="' + (Number(y) + 3.5) + '" text-anchor="end" fill="#94A3B8" font-size="9.5">' + v + '%</text>';
    });

    // Target line
    html += '<polyline points="' + toPts(targetPcts, 0) + '" fill="none" stroke="#94A3B8" stroke-width="2.2"/>';
    // Actual line (stops at W4 cutoff)
    html += '<polyline points="' + toPts(actualPcts, 0) + '" fill="none" stroke="#0D9488" stroke-width="2.8"/>';
    // Required trajectory (dashed W4 -> W7)
    html += '<polyline points="' + toPts(reqPcts, 3) + '" fill="none" stroke="#0D9488" stroke-width="2" stroke-dasharray="5,4"/>';

    // Cutoff vertical marker at W4
    html += '<line x1="' + xPos(3) + '" x2="' + xPos(3) + '" y1="22" y2="218" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="3,3"/>';

    // Data points with native tooltip
    actualPcts.forEach(function (v, i) {
      var haVal = rawActualHa[i] != null ? rawActualHa[i] : 0;
      html += '<circle cx="' + xPos(i) + '" cy="' + yPos(v).toFixed(1) + '" r="4" fill="#0D9488" stroke="#FFFFFF" stroke-width="1.2">' +
        '<title>W' + (i + 1) + ': ' + formatNum(v, 1) + '% (' + formatNum(haVal, 1) + ' ha) · Target ' + formatNum(targetPcts[i], 1) + '%</title>' +
        '</circle>';
    });

    html += '<text x="' + (xPos(3) + 7) + '" y="' + (yPos(w4Pct) + 15).toFixed(1) + '" fill="#0D9488" font-size="11" font-weight="700">' + formatNum(w4Pct, 1) + '%</text>';

    targetPcts.forEach(function (v, i) {
      html += '<text x="' + xPos(i) + '" y="238" text-anchor="middle" fill="#64748B" font-size="10.5" font-weight="' + (i === 3 ? '700' : '500') + '">W' + (i + 1) + '</text>';
    });

    svg.innerHTML = html;
  }

  function renderSummaryDashboardCards() {
    var cycle = window.tnkeStore ? window.tnkeStore.getObservasiCycleData(state.division) : null;
    if (!cycle) return;
    var sel = getActiveDashboardSelectors();

    // CARD 1: PROGRESS OBSERVASI
    var elObsPct = document.getElementById('kpiObsPct');
    if (elObsPct) elObsPct.textContent = cycle.totalLuasEstateHa > 0 ? formatNum(cycle.combinedUniqueCoverageHa, 1) : '—';

    var elObsFraction = document.getElementById('kpiObsFraction');
    if (elObsFraction) {
      elObsFraction.textContent = '/' + formatNum(cycle.totalLuasEstateHa, 1) + ' Ha';
    }

    var elObsProgressFill = document.getElementById('kpiObsProgressFill');
    if (elObsProgressFill) {
      elObsProgressFill.style.width = Math.min(100, Math.max(0, cycle.actualPct || 0)).toFixed(1) + '%';
    }

    var elObsStatusText = document.getElementById('kpiObsStatusText');
    if (elObsStatusText) {
      var diffHa = Math.abs(cycle.gapHa);
      elObsStatusText.textContent = (cycle.gapHa < 0 ? 'Tertinggal ' : 'Surplus ') + formatNum(diffHa, 1) + ' ha';
      elObsStatusText.style.color = cycle.gapHa < 0 ? '#DC2626' : '#059669';
    }

    // PACING BAR & OVERLAP NOTE OBSERVASI
    var elStripKebutuhanRate = document.getElementById('stripKpiKebutuhanRate');
    var elStripKebutuhanSisa = document.getElementById('stripKpiKebutuhanSisa');
    var elStripKebutuhanSub = document.getElementById('stripKpiKebutuhanSub');
    var remDays = cycle.remainingDays || 0;
    if (elStripKebutuhanRate) {
      elStripKebutuhanRate.textContent = remDays > 0 ? (formatNum(cycle.requiredDailyRateHa, 1) + ' ha/hari') : '—';
    }
    if (elStripKebutuhanSisa) elStripKebutuhanSisa.textContent = 'Sisa ' + formatNum(cycle.remainingAreaHa, 1) + ' ha';
    if (elStripKebutuhanSub) {
      elStripKebutuhanSub.textContent = remDays > 0
        ? ('· ' + remDays + ' hari operasional tersisa (tanpa Minggu)' + (cycle.isFiltered ? ' · ' + cycle.filteredDivision : ''))
        : '· Periode siklus selesai';
    }
    var elOverlapNote = document.getElementById('obsOverlapNote');
    if (elOverlapNote) {
      elOverlapNote.textContent = 'Cakupan observasi (area overlap dihitung sekali): ' + formatNum(cycle.combinedUniqueCoverageHa, 1) + ' ha.';
    }

    // CARD 2: PROBLEM TERIDENTIFIKASI (SHARED SELECTORS)
    var elProbCount = document.getElementById('kpiProbCount');
    var elProbSubtext = document.getElementById('kpiProbSubtext');
    var elProbFill = document.getElementById('kpiProbProgressFill');
    var elProbPointer = document.getElementById('kpiProbPointer');
    var elProbCaption = document.getElementById('kpiProbCaption');
    if (sel) {
      var compPct = sel.problems.total > 0 ? +((sel.problems.completedAp / sel.problems.total) * 100).toFixed(1) : null;
      if (elProbCount) elProbCount.textContent = String(sel.problems.total);
      if (elProbSubtext) elProbSubtext.textContent = sel.problems.completedAp + '/' + sel.problems.total + ' Selesai';
      if (elProbFill) elProbFill.style.width = (compPct || 0).toFixed(1) + '%';
      if (elProbPointer) elProbPointer.style.left = (compPct || 0).toFixed(1) + '%';
      if (elProbCaption) elProbCaption.innerHTML = 'Progress: <strong>' + (compPct != null ? (formatNum(compPct, 1) + '%') : 'N/A') + '</strong>';
    }

    // CARD 3: ACTION PLAN (BLOCK-ORIENTED SUMMARY)
    var elActPct = document.getElementById('kpiActPct');
    var elActLabel = document.getElementById('kpiActLabel');
    var elActFill = document.getElementById('kpiActProgressFill');
    var elActPointer = document.getElementById('kpiActPointer');
    var elActCaption = document.getElementById('kpiActCaption');
    var elActOverdueCount = document.getElementById('kpiActOverdueCount');
    if (sel) {
      var blkSum = sel.actionPlans.blockSummary || {
        totalBlocks: 0, completedBlocks: 0, completionPct: sel.actionPlans.completionPct
      };
      var actPctNum = blkSum.completionPct != null ? blkSum.completionPct : 0;
      if (elActPct) elActPct.textContent = blkSum.completedBlocks + '/' + blkSum.totalBlocks;
      if (elActLabel) elActLabel.textContent = 'Blok selesai (100%)';
      if (elActFill) elActFill.style.width = actPctNum.toFixed(1) + '%';
      if (elActPointer) elActPointer.style.left = actPctNum.toFixed(1) + '%';
      if (elActCaption) elActCaption.innerHTML = 'Progress: <strong>' + (blkSum.completionPct != null ? (formatNum(blkSum.completionPct, 1) + '%') : '—') + '</strong> (' + sel.actionPlans.completed + '/' + sel.actionPlans.total + ' Tindak Lanjut)';
      if (elActOverdueCount) elActOverdueCount.textContent = String(sel.deadlines.overdue);
    }

    // CARD 4: PRODUKSI (DYNAMIC BASED ON DIVISION & MONTH)
    var prodSel = (window.SPT_SELECTORS && window.SPT_SELECTORS.getProductionSelectors)
      ? window.SPT_SELECTORS.getProductionSelectors(state.division || 'all', state.period || 'September 2026')
      : null;
    var elProdBccr = document.getElementById('kpiProdBccr');
    var elProdFrac = document.getElementById('kpiProdFraction');
    var elProdFill = document.getElementById('kpiProdProgressFill');
    var elProdPtr = document.getElementById('kpiProdPointer');
    var elProdCap = document.getElementById('kpiProdCaption');
    var elProdSubtext = document.getElementById('kpiProdSubtext');
    if (prodSel && prodSel.summary) {
      var ps = prodSel.summary;
      var actYph = ps.rolling12mYph != null ? ps.rolling12mYph : null;
      var potYph = ps.rolling12mPotYph != null ? ps.rolling12mPotYph : null;
      var projYph = ps.rolling12mProjYph != null ? ps.rolling12mProjYph : null;
      var projPctYph = ps.rolling12mProjPct != null ? ps.rolling12mProjPct : 0;
      if (elProdBccr) elProdBccr.textContent = projYph != null ? formatNum(projYph, 1) : '—';
      if (elProdFrac) elProdFrac.innerHTML = '/' + (potYph != null ? formatNum(potYph, 1) : '—') + ' <small style="font-weight:500;color:#64748B;">ton/Ha</small>';
      if (elProdFill) elProdFill.style.width = Math.min(100, projPctYph).toFixed(1) + '%';
      if (elProdPtr) elProdPtr.style.left = Math.min(100, projPctYph).toFixed(1) + '%';
      if (elProdCap) elProdCap.innerHTML = 'YPH Proyeksi <strong>' + formatNum(projPctYph, 1) + '%</strong>';
      if (elProdSubtext) elProdSubtext.textContent = 'Aktual: ' + (actYph != null ? formatNum(actYph, 1) : '—') + ' · Potensi: ' + (potYph != null ? formatNum(potYph, 1) : '—');
    }

    // RENDER CONTEXTUAL CONTENT
    renderActivityDonut();
    renderObsWeeklyChart(cycle);
    renderObservationFlipPanels();
    if (state.activeDashCard === 'problem') renderProblemDashboardDetail();
    if (state.activeDashCard === 'action') renderActionPlanDashboardDetail();
    if (state.activeDashCard === 'production') renderProductionDashboardDetail();
  }

  function renderActivityDonut() {
    var svg = document.getElementById('activityDonutSvg');
    var legendTbody = document.getElementById('donutLegendTableBody');
    if (!svg || !window.tnkeStore) return;

    var cycle = window.tnkeStore.getObservasiCycleData(state.division);
    var obsSel = (window.SPT_SELECTORS && window.SPT_SELECTORS.getObservationDashboardSelectors)
      ? window.SPT_SELECTORS.getObservationDashboardSelectors({ division: state.division || 'all', block: state.block || 'all' })
      : null;
    var acts = (obsSel && obsSel.activityDonut) ? obsSel.activityDonut.activities : (cycle.activityCoverage || []);
    var totalHa = (obsSel && obsSel.activityDonut) ? obsSel.activityDonut.uniqueCoverageHa : (cycle.combinedUniqueCoverageHa || 1914.8);

    // Center metrics
    var elCenterHa = document.getElementById('donutCenterHa');
    if (elCenterHa) elCenterHa.textContent = formatNum(totalHa, 1) + ' ha';
    var elCenterLbl = document.getElementById('donutCenterLbl');
    if (elCenterLbl) {
      elCenterLbl.textContent = cycle.isFiltered ? ('Terobservasi ' + cycle.filteredDivision) : 'Luas terobservasi';
    }

    // Build SVG Arcs for 160x160 viewBox (Compact 145-155px)
    var cx = 80;
    var cy = 80;
    var R = 70;
    var r = 44;
    var rMid = 57;
    var curAngle = -Math.PI / 2; // Start at 12 o'clock

    var svgHtml = '';
    acts.forEach(function (act) {
      var pct = act.sharePct / 100.0;
      var angle = pct * 2 * Math.PI;
      var startA = curAngle;
      var endA = curAngle + angle;
      curAngle = endA;

      var x1 = cx + R * Math.cos(startA);
      var y1 = cy + R * Math.sin(startA);
      var x2 = cx + R * Math.cos(endA);
      var y2 = cy + R * Math.sin(endA);

      var x3 = cx + r * Math.cos(endA);
      var y3 = cy + r * Math.sin(endA);
      var x4 = cx + r * Math.cos(startA);
      var y4 = cy + r * Math.sin(startA);

      var largeArc = angle > Math.PI ? 1 : 0;
      var d = 'M ' + x1.toFixed(2) + ' ' + y1.toFixed(2) +
        ' A ' + R + ' ' + R + ' 0 ' + largeArc + ' 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2) +
        ' L ' + x3.toFixed(2) + ' ' + y3.toFixed(2) +
        ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 0 ' + x4.toFixed(2) + ' ' + y4.toFixed(2) + ' Z';

      var midA = startA + angle / 2;
      var tx = cx + rMid * Math.cos(midA);
      var ty = cy + rMid * Math.sin(midA) + 3;

      var isSelected = (state.selectedDonutActivity === act.id);
      var isAnySelected = (state.selectedDonutActivity !== 'all');
      var opacity = (!isAnySelected || isSelected) ? '1' : '0.35';
      var stroke = isSelected ? '#FFFFFF' : 'none';
      var strokeWidth = isSelected ? '2' : '1';

      svgHtml += '<g class="donut-slice-group" data-activity="' + act.id + '" style="cursor:pointer;"' +
        ' onmouseover="window.SPT_APP.showDonutTooltip(event, \'' + act.id + '\')"' +
        ' onmousemove="window.SPT_APP.moveDonutTooltip(event)"' +
        ' onmouseout="window.SPT_APP.hideDonutTooltip()"' +
        ' onclick="window.SPT_APP.selectDonutActivity(\'' + act.id + '\')">' +
        '<path d="' + d + '" fill="' + act.color + '" opacity="' + opacity + '" stroke="' + stroke + '" stroke-width="' + strokeWidth + '" class="donut-slice ' + (isSelected ? 'active-slice' : '') + '"/>' +
        '<text x="' + tx.toFixed(2) + '" y="' + ty.toFixed(2) + '" fill="#FFFFFF" font-size="9" font-weight="700" text-anchor="middle" pointer-events="none" opacity="' + opacity + '">' + formatNum(act.sharePct, 1) + '%</text>' +
        '</g>';
    });

    svg.innerHTML = svgHtml;

    // Build Legend Table
    if (legendTbody) {
      var lHtml = '';
      acts.forEach(function (act) {
        var isSelected = (state.selectedDonutActivity === act.id);
        var rowClass = isSelected ? 'selected-legend-row' : '';
        lHtml += '<tr class="' + rowClass + '" style="cursor:pointer;" onclick="window.SPT_APP.selectDonutActivity(\'' + act.id + '\')">' +
          '<td style="text-align:left;">' +
            '<span class="legend-dot" style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' + act.color + ';margin-right:6px;vertical-align:middle;"></span>' +
            '<strong style="vertical-align:middle;color:#1E293B;font-size:11px;">' + act.name + '</strong>' +
          '</td>' +
          '<td style="text-align:right;font-weight:600;color:#0F172A;font-size:11px;">' + formatNum(act.coverageHa, 1) + ' ha</td>' +
          '<td style="text-align:right;font-weight:700;color:#2563EB;font-size:11px;">' + formatNum(act.sharePct, 1) + '%</td>' +
          '</tr>';
      });
      legendTbody.innerHTML = lHtml;
    }
  }

  function showDonutTooltip(evt, actId) {
    var tooltip = document.getElementById('donutTooltip');
    if (!tooltip || !window.tnkeStore) return;
    var cycle = window.tnkeStore.getObservasiCycleData(state.division);
    var act = (cycle.activityCoverage || []).find(function (a) { return a.id === actId; });
    if (!act) return;

    tooltip.innerHTML = '<div style="font-weight:700;margin-bottom:3px;color:' + act.color + ';">' + act.name + '</div>' +
      '<div>Luas cakupan: <strong>' + formatNum(act.coverageHa, 1) + ' ha</strong></div>' +
      '<div>Proporsi: <strong>' + formatNum(act.sharePct, 1) + '%</strong></div>';
    tooltip.style.display = 'block';
    moveDonutTooltip(evt);
  }

  function moveDonutTooltip(evt) {
    var tooltip = document.getElementById('donutTooltip');
    if (!tooltip) return;
    var parent = tooltip.parentElement;
    if (!parent) return;
    var rect = parent.getBoundingClientRect();
    var x = evt.clientX - rect.left + 10;
    var y = evt.clientY - rect.top + 10;
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
  }

  function hideDonutTooltip() {
    var tooltip = document.getElementById('donutTooltip');
    if (tooltip) tooltip.style.display = 'none';
  }

  function selectDonutActivity(actId) {
    if (state.selectedDonutActivity === actId) {
      state.selectedDonutActivity = 'all';
    } else {
      state.selectedDonutActivity = actId;
    }

    var sel = document.getElementById('divCompActivityFilter');
    if (sel) sel.value = state.selectedDonutActivity;

    var globAct = document.getElementById('activityFilter');
    if (globAct) {
      globAct.value = state.selectedDonutActivity;
      state.activeActivityFilter = state.selectedDonutActivity;
    }

    renderActivityDonut();
    renderDivisionComparisonTable();
  }

  function onDivCompActivityChange(actVal) {
    state.selectedDonutActivity = actVal;
    var globAct = document.getElementById('activityFilter');
    if (globAct) {
      globAct.value = actVal;
      state.activeActivityFilter = actVal;
    }
    renderActivityDonut();
    renderDivisionComparisonTable();
  }

  function setDivTableUnit(unit) {
    state.divTableUnit = unit;
    var btnPct = document.getElementById('btnUnitPct');
    var btnHa = document.getElementById('btnUnitHa');
    if (btnPct && btnHa) {
      if (unit === 'pct') {
        btnPct.classList.add('active');
        btnHa.classList.remove('active');
      } else {
        btnHa.classList.add('active');
        btnPct.classList.remove('active');
      }
    }
    renderDivisionComparisonTable();
  }

  function renderDivisionComparisonTable() {
    var tbody = document.getElementById('divCompTableBody');
    if (!tbody || !window.tnkeStore) return;

    var cycle = window.tnkeStore.getObservasiCycleData(state.division);
    var isAll = (state.selectedDonutActivity === 'all');
    var actKey = state.selectedDonutActivity;
    var unit = state.divTableUnit || 'pct';

    var rows = cycle.divisionComparison || [];
    var actBreakdown = cycle.activityDivisionBreakdown ? cycle.activityDivisionBreakdown[actKey] : null;

    // Sync divCompDivisionSelect
    var dTableSel = document.getElementById('divCompDivisionSelect');
    if (dTableSel && dTableSel.value !== state.division) {
      dTableSel.value = state.division;
    }

    var html = '';
    var totalObsHa = 0;
    var totalAreaHa = cycle.totalLuasEstateHa || 3303.3;

    rows.forEach(function (d) {
      var dObsHa = d.observedHa;
      var dPct = d.coveragePct;
      var dStatus = d.status;

      if (!isAll && actBreakdown && actBreakdown[d.divisi]) {
        dObsHa = actBreakdown[d.divisi].observedHa;
        dPct = actBreakdown[d.divisi].coveragePct;
        dStatus = '-';
      }

      totalObsHa += dObsHa;

      var barWidth = Math.min(100, Math.max(0, dPct));
      var statusBadgeHtml = '';
      if (isAll) {
        if (dStatus === 'Sesuai target') {
          statusBadgeHtml = '<span class="badge-div-sesuai">Sesuai target</span>';
        } else {
          statusBadgeHtml = '<span class="badge-div-tertinggal">Tertinggal</span>';
        }
      } else {
        statusBadgeHtml = '<span style="color:#64748B;">-</span>';
      }

      var progLabel = formatNum(dPct, 1) + '%';
      var targetTickHtml = isAll ? '<div class="div-target-tick" style="left: 60.5%;" title="Target Evaluasi 60,5%"></div>' : '';

      var isCurrentDiv = (state.division !== 'all' && d.divisi === state.division);
      var rowHighlightStyle = isCurrentDiv ? 'background:#EFF6FF;font-weight:700;' : '';

      html += '<tr data-divisi="' + d.divisi + '" title="' + (isCurrentDiv ? 'Klik ulang untuk lepas filter divisi' : 'Klik untuk filter ' + d.divisi) + '" style="cursor:pointer;' + rowHighlightStyle + '" onclick="window.SPT_APP.selectDivisionFromTable(\'' + d.divisi + '\')">' +
        '<td style="text-align:left;"><strong>' + d.divisi + (isCurrentDiv ? ' ✦' : '') + '</strong></td>' +
        '<td style="text-align:right;color:#475569;">' + formatNum(d.totalAreaHa, 1) + ' ha</td>' +
        '<td style="text-align:right;font-weight:600;color:#0F172A;">' + formatNum(dObsHa, 1) + ' ha</td>' +
        '<td style="text-align:left;">' +
          '<div class="div-progress-wrapper">' +
            '<div class="div-progress-track">' +
              '<div class="div-progress-fill" style="width:' + barWidth.toFixed(1) + '%;"></div>' +
              targetTickHtml +
            '</div>' +
            '<span class="div-progress-val">' + progLabel + '</span>' +
          '</div>' +
        '</td>' +
        '<td style="text-align:center;">' + statusBadgeHtml + '</td>' +
        '</tr>';
    });

    // FOOTER ROW: TOTAL (TALLIES DYNAMICALLY)
    var footerAreaHa = cycle.totalLuasEstateHa;
    var footerObsHa = isAll ? cycle.combinedUniqueCoverageHa : totalObsHa;
    var footerPct = isAll ? cycle.actualPct : (totalObsHa / footerAreaHa * 100);
    var footerLabel = cycle.isFiltered ? ('Total ' + cycle.filteredDivision) : 'Total Estate TNKE';
    var footerProgLabel = formatNum(footerPct, 1) + '%';
    var footerTargetTick = isAll ? '<div class="div-target-tick" style="left: 60.5%;" title="Target Evaluasi 60,5%"></div>' : '';
    var footerStatusHtml = isAll ?
      ((cycle.gapHa >= 0) ? '<span class="badge-div-sesuai">Sesuai target</span>' : '<span class="badge-div-tertinggal">Tertinggal</span>') :
      '<span style="color:#64748B;">-</span>';

    html += '<tr class="div-table-tnke-row div-row-total" style="background:#F8FAFC;font-weight:700;border-top:1.5px solid #CBD5E1;">' +
      '<td style="text-align:left;"><strong>' + footerLabel + '</strong></td>' +
      '<td style="text-align:right;"><strong>' + formatNum(footerAreaHa, 1) + ' ha</strong></td>' +
      '<td style="text-align:right;color:#0D9488;"><strong>' + formatNum(footerObsHa, 1) + ' ha</strong></td>' +
      '<td style="text-align:left;">' +
        '<div class="div-progress-wrapper">' +
          '<div class="div-progress-track">' +
            '<div class="div-progress-fill bg-teal" style="width:' + Math.min(100, footerPct).toFixed(1) + '%;"></div>' +
            footerTargetTick +
          '</div>' +
          '<span class="div-progress-val" style="font-weight:800;color:#0D9488;">' + footerProgLabel + '</span>' +
        '</div>' +
      '</td>' +
      '<td style="text-align:center;">' + footerStatusHtml + '</td>' +
      '</tr>';

    tbody.innerHTML = html;

    // Update footer labels
    var elUnitDesc = document.getElementById('divFooterUnitDesc');
    if (elUnitDesc) {
      elUnitDesc.textContent = '% dari luas masing-masing divisi · Klik baris untuk filter / lepas filter';
    }
  }

  function selectDivisionFromTable(divName) {
    var nextDiv = (state.division === divName) ? 'all' : divName;
    state.division = nextDiv;
    var dSelect = document.getElementById('divisionFilter');
    if (dSelect) dSelect.value = nextDiv;
    onFilterChanged();
  }

  function onDivCompDivisionSelect(divVal) {
    state.division = divVal;
    var dSelect = document.getElementById('divisionFilter');
    if (dSelect) dSelect.value = divVal;
    onFilterChanged();
  }

  function handleOpsSummaryClick(action) {
    if (action === 'sisaArea') {
      switchObsTab('petaCakupan');
    } else if (action === 'kebutuhan') {
      switchObsTab('targetRealisasi');
    } else if (action === 'perhatian') {
      var rows = document.querySelectorAll('.div-comp-table tbody tr');
      rows.forEach(function (r) {
        var dName = r.getAttribute('data-divisi');
        if (dName === 'DIVISI 2' || dName === 'DIVISI 3' || dName === 'DIVISI 6') {
          r.classList.add('row-attention-highlight');
        } else {
          r.classList.remove('row-attention-highlight');
        }
      });
      setTimeout(function () {
        rows.forEach(function (r) { r.classList.remove('row-attention-highlight'); });
      }, 4000);
    }
  }

  function openCycleModal() {
    var modal = document.getElementById('modalCycleSetup');
    if (modal) modal.style.display = 'flex';
  }

  function closeCycleModal() {
    var modal = document.getElementById('modalCycleSetup');
    if (modal) modal.style.display = 'none';
  }

  function saveCycleSetup(e) {
    if (e && e.preventDefault) e.preventDefault();
    closeCycleModal();
    showToast('Pengaturan siklus observasi berhasil diperbarui');
  }

  /* ==========================================================================
     PROBLEM DASHBOARD DETAIL CONTROLLER (SPT MULTI-UNIT & EXPOSURE ENGINE)
     ========================================================================== */

  state.activeDashCard = 'observasi';
  state.problemMeasurementBasis = 'luas';
  state.problemDistributionTab = 'tagging';
  state.activeProbTab = 'kategoriDivisi';

  var SPT_PROBLEM_DENOMINATORS = {
    'total_agronomic_area': {
      label: 'Total luas agronomi',
      unit: 'ha',
      'DIVISI 1': 799.5,
      'DIVISI 2': 854.04,
      'DIVISI 3': 797.9,
      'DIVISI 5': 478.3,
      'DIVISI 6': 373.6,
      'all': 3303.3
    },
    'total_pasar_pikul_length': {
      label: 'Total panjang pasar pikul',
      unit: 'meter',
      'DIVISI 1': 14200,
      'DIVISI 2': 12000,
      'DIVISI 3': 13500,
      'DIVISI 5': 8400,
      'DIVISI 6': 6800,
      'all': 54900
    },
    'total_productive_trees': {
      label: 'Total populasi pokok',
      unit: 'pokok',
      'DIVISI 1': 108700,
      'DIVISI 2': 116100,
      'DIVISI 3': 108500,
      'DIVISI 5': 65000,
      'DIVISI 6': 50800,
      'all': 449100
    },
    'total_bridge_assets': {
      label: 'Total aset jembatan sejenis',
      unit: 'unit',
      'DIVISI 1': 2,
      'DIVISI 2': 3,
      'DIVISI 3': 2,
      'DIVISI 5': 1,
      'DIVISI 6': 0,
      'all': 8
    },
    'total_culvert_assets': {
      label: 'Total aset gorong-gorong',
      unit: 'unit',
      'DIVISI 1': 10,
      'DIVISI 2': 12,
      'DIVISI 3': 11,
      'DIVISI 5': 5,
      'DIVISI 6': 4,
      'all': 42
    },
    'total_titi_panen_assets': {
      label: 'Total aset titi panen',
      unit: 'unit',
      'DIVISI 1': 110,
      'DIVISI 2': 130,
      'DIVISI 3': 115,
      'DIVISI 5': 70,
      'DIVISI 6': 55,
      'all': 480
    },
    'total_tph_assets': {
      label: 'Total aset TPH',
      unit: 'unit',
      'DIVISI 1': 80,
      'DIVISI 2': 90,
      'DIVISI 3': 75,
      'DIVISI 5': 45,
      'DIVISI 6': 30,
      'all': 320
    }
  };

  var SPT_PROBLEM_MASTER_CONFIG = {
    // --- LUAS (Ha): 8 Categories ---
    'pasar_pikul_semak': {
      id: 'pasar_pikul_semak',
      problemCategory: 'Pasar Pikul Semak',
      basis: 'luas',
      measurementUnit: 'Ha',
      timeframe: 'Short Term',
      sensitivity: 'Major',
      totalEstate: { uniqueVol: '64,2 Ha', exposurePct: 2.0, taggingCount: 9 }
    },
    'areal_banjir': {
      id: 'areal_banjir',
      problemCategory: 'Areal Banjir / Tergenang',
      basis: 'luas',
      measurementUnit: 'Ha',
      timeframe: 'Short Term',
      sensitivity: 'Major',
      totalEstate: { uniqueVol: '51,6 Ha', exposurePct: 1.6, taggingCount: 5 }
    },
    'tph_bermasalah': {
      id: 'tph_bermasalah',
      problemCategory: 'TPH Bermasalah',
      basis: 'luas',
      measurementUnit: 'Ha',
      timeframe: 'Short Term',
      sensitivity: 'Minor',
      totalEstate: { uniqueVol: '14,2 Ha', exposurePct: 0.4, taggingCount: 1 }
    },
    'defisiensi_hara': {
      id: 'defisiensi_hara',
      problemCategory: 'Defisiensi Hara',
      basis: 'luas',
      measurementUnit: 'Ha',
      timeframe: 'Very long term',
      sensitivity: 'Major',
      totalEstate: { uniqueVol: '38,5 Ha', exposurePct: 1.2, taggingCount: 2 }
    },
    'hpt': {
      id: 'hpt',
      problemCategory: 'HPT',
      basis: 'luas',
      measurementUnit: 'Ha',
      timeframe: 'Very long term',
      sensitivity: 'Major',
      totalEstate: { uniqueVol: '28,4 Ha', exposurePct: 0.9, taggingCount: 2 }
    },
    'konektiviti_teras_pasar_pikul': {
      id: 'konektiviti_teras_pasar_pikul',
      problemCategory: 'Konektiviti Teras / Pasar Pikul',
      basis: 'luas',
      measurementUnit: 'Ha',
      timeframe: 'Short Term',
      sensitivity: 'Major',
      totalEstate: { uniqueVol: '19,8 Ha', exposurePct: 0.6, taggingCount: 1 }
    },
    'semak_gawangan_bambu': {
      id: 'semak_gawangan_bambu',
      problemCategory: 'Semak di Gawangan (Bambu)',
      basis: 'luas',
      measurementUnit: 'Ha',
      timeframe: 'Long Term',
      sensitivity: 'Minor',
      totalEstate: { uniqueVol: '32,0 Ha', exposurePct: 1.0, taggingCount: 1 }
    },
    'semak_gawangan_pisang': {
      id: 'semak_gawangan_pisang',
      problemCategory: 'Semak di Gawangan (Pisang)',
      basis: 'luas',
      measurementUnit: 'Ha',
      timeframe: 'Long Term',
      sensitivity: 'Minor',
      totalEstate: { uniqueVol: '25,9 Ha', exposurePct: 0.8, taggingCount: 1 }
    },
    // --- POKOK (Pkk): 5 Categories ---
    'underpruning': {
      id: 'underpruning',
      problemCategory: 'Underpruning',
      basis: 'pokok',
      measurementUnit: 'Pkk',
      timeframe: 'Short Term',
      sensitivity: 'Major',
      totalEstate: { uniqueVol: '846 Pkk', exposurePct: 1.8, taggingCount: 8 }
    },
    'piringan_semak': {
      id: 'piringan_semak',
      problemCategory: 'Piringan Semak',
      basis: 'pokok',
      measurementUnit: 'Pkk',
      timeframe: 'Short Term',
      sensitivity: 'Minor',
      totalEstate: { uniqueVol: '516 Pkk', exposurePct: 1.1, taggingCount: 2 }
    },
    'gawangan_semak': {
      id: 'gawangan_semak',
      problemCategory: 'Gawangan Semak',
      basis: 'pokok',
      measurementUnit: 'Pkk',
      timeframe: 'Long Term',
      sensitivity: 'Minor',
      totalEstate: { uniqueVol: '340 Pkk', exposurePct: 0.7, taggingCount: 2 }
    },
    'titik_kosong': {
      id: 'titik_kosong',
      problemCategory: 'Titik Kosong',
      basis: 'pokok',
      measurementUnit: 'Pkk',
      timeframe: 'Very long term',
      sensitivity: 'Major',
      totalEstate: { uniqueVol: '185 Pkk', exposurePct: 0.4, taggingCount: 1 }
    },
    'pokok_abnormal': {
      id: 'pokok_abnormal',
      problemCategory: 'Pokok Abnormal',
      basis: 'pokok',
      measurementUnit: 'Pkk',
      timeframe: 'Very long term',
      sensitivity: 'Minor',
      totalEstate: { uniqueVol: '104 Pkk', exposurePct: 0.2, taggingCount: 1 }
    },
    // --- INFRASTRUKTUR (Unit): 3 Categories ---
    'titi_panen': {
      id: 'titi_panen',
      problemCategory: 'Titi Panen Kurang / Rusak',
      basis: 'infrastruktur',
      measurementUnit: 'Unit',
      timeframe: 'Short Term',
      sensitivity: 'Major',
      totalEstate: { uniqueVol: '14 Unit', exposurePct: 1.4, taggingCount: 4 }
    },
    'gorong_gorong': {
      id: 'gorong_gorong',
      problemCategory: 'Gorong-gorong',
      basis: 'infrastruktur',
      measurementUnit: 'Unit',
      timeframe: 'Short Term',
      sensitivity: 'Major / Minor',
      totalEstate: { uniqueVol: '7 Unit', exposurePct: 0.7, taggingCount: 1 }
    },
    'jembatan': {
      id: 'jembatan',
      problemCategory: 'Jembatan / Box culvert',
      basis: 'infrastruktur',
      measurementUnit: 'Unit',
      timeframe: 'Short Term',
      sensitivity: 'Major / Minor',
      totalEstate: { uniqueVol: '6 Unit', exposurePct: 0.6, taggingCount: 1 }
    }
  };

  window.SPT_PROBLEM_MASTER_CONFIG = SPT_PROBLEM_MASTER_CONFIG;
  window.SPT_PROBLEM_DENOMINATORS = SPT_PROBLEM_DENOMINATORS;

  /* ==========================================================================
     ACTION PLAN MASTER DATA & LOGIC (DESKTOP DASHBOARD ENHANCEMENT)
     ========================================================================== */

  var SPT_ACTION_PLAN_CONFIG = {
    overview: {
      totalProblems: 42,
      totalActionPlans: 38,
      problemsWithoutActionPlan: 4,
      openProblems: 36,
      resolvedProblems: 6,
      completedPlans: 6,
      overduePlans: 1,
      inProgressPlans: 20,
      scheduledPlans: 8,
      assignedPlans: 4,
      dueIn7Days: 5
    },
    pipeline: [
      { key: 'dijadwalkan', label: 'Dijadwalkan', count: 8, pct: 21.1, color: '#BFDBFE' },
      { key: 'ditugaskan', label: 'Ditugaskan', count: 4, pct: 10.5, color: '#60A5FA' },
      { key: 'dikerjakan', label: 'Dikerjakan', count: 20, pct: 52.6, color: '#2563EB' },
      { key: 'selesai', label: 'Selesai', count: 6, pct: 15.8, color: '#0D9488' }
    ],
    deadlineByDivision: {
      'DIVISI 1': { aman: 60, due7d: 30, overdue: 10 },
      'DIVISI 2': { aman: 50, due7d: 30, overdue: 20 },
      'DIVISI 3': { aman: 45, due7d: 35, overdue: 20 },
      'DIVISI 5': { aman: 55, due7d: 30, overdue: 15 },
      'DIVISI 6': { aman: 70, due7d: 20, overdue: 10 }
    },
    priorityPlans: [
      { priority: 'P1', problem: 'Jembatan / Box Culvert', action: 'Pemasangan Jembatan', division: 'Divisi 2 · F-60', pic: 'Hendra Budiono (Asisten Divisi 2)', target: '25 Okt', statusText: 'Lewat tenggat 2 hari', statusType: 'overdue' },
      { priority: 'P1', problem: 'Areal Banjir / Tergenang', action: 'Pembuatan / Cuci Parit', division: 'Divisi 3 · H-49', pic: 'Budi Santoso (Asisten Divisi 3)', target: '30 Okt', statusText: 'Dikerjakan', statusType: 'inprog' },
      { priority: 'P2', problem: 'HPT', action: 'Pengendalian HPT', division: 'Divisi 1 · C-14', pic: 'Ahmad Yani (Asisten Divisi 1)', target: '01 Nov', statusText: 'Due 5 hari', statusType: 'due7d' }
    ],
    progressTindakan: [
      { action: 'Semprot pasar pikul', basis: 'panjang', unit: 'm', target: 8400, actual: 5200, pct: 61.9, completedPlans: 3, totalPlans: 7 },
      { action: 'Pembuatan / Cuci Parit', basis: 'panjang', unit: 'm', target: 4200, actual: 2650, pct: 63.1, completedPlans: 1, totalPlans: 4 },
      { action: 'Semprot Gawangan', basis: 'luas', unit: 'ha', target: 24.5, actual: 16.8, pct: 68.6, completedPlans: 2, totalPlans: 5 },
      { action: 'Penyisipan', basis: 'pokok', unit: 'pokok', target: 340, actual: 185, pct: 54.4, completedPlans: 1, totalPlans: 4 },
      { action: 'Pemasangan Titi Panen', basis: 'infrastruktur', unit: 'unit', target: 18, actual: 12, pct: 66.7, completedPlans: 4, totalPlans: 6 }
    ],
    progressDivision: {
      'DIVISI 1': { name: 'Divisi 1', apDone: 2, apTotal: 10, apPct: 20.0 },
      'DIVISI 2': { name: 'Divisi 2', apDone: 1, apTotal: 10, apPct: 10.0 },
      'DIVISI 3': { name: 'Divisi 3', apDone: 2, apTotal: 11, apPct: 18.2 },
      'DIVISI 5': { name: 'Divisi 5', apDone: 1, apTotal: 6, apPct: 16.7 },
      'DIVISI 6': { name: 'Divisi 6', apDone: 0, apTotal: 1, apPct: 0.0 }
    },
    laggingPlans: [
      { priority: 'P1', action: 'Pemasangan Jembatan', division: 'Divisi 2 · F-60', progress: 0, statusText: 'Lewat tenggat 2 hari', statusType: 'overdue' },
      { priority: 'P1', action: 'Pembuatan / Cuci Parit', division: 'Divisi 3 · H-49', progress: 45, statusText: 'Due 3 hari', statusType: 'due7d' },
      { priority: 'P2', action: 'Pengendalian HPT', division: 'Divisi 1 · C-14', progress: 30, statusText: 'Due 5 hari', statusType: 'due7d' }
    ],
    qualitySampling: {
      problemChecked: 12,
      problemTotal: 42,
      problemPct: 28.6,
      apChecked: 8,
      apTotal: 38,
      apPct: 21.1,
      sesuaiCount: 17,
      koreksiCount: 3,
      totalChecks: 20,
      passRatePct: 85.0,
      correctionRatePct: 15.0,
      byDivision: {
        'DIVISI 1': { name: 'Divisi 1', probChecked: 3, probTotal: 9, probPct: 33.3, apChecked: 2, apTotal: 8, apPct: 25.0 },
        'DIVISI 2': { name: 'Divisi 2', probChecked: 4, probTotal: 11, probPct: 36.4, apChecked: 2, apTotal: 9, apPct: 22.2 },
        'DIVISI 3': { name: 'Divisi 3', probChecked: 3, probTotal: 10, probPct: 30.0, apChecked: 2, apTotal: 9, apPct: 22.2 },
        'DIVISI 5': { name: 'Divisi 5', probChecked: 1, probTotal: 7, probPct: 14.3, apChecked: 1, apTotal: 7, apPct: 14.3 },
        'DIVISI 6': { name: 'Divisi 6', probChecked: 1, probTotal: 5, probPct: 20.0, apChecked: 1, apTotal: 5, apPct: 20.0 }
      },
      methods: {
        random: 9,
        riskBased: 7,
        operational: 4
      },
      recentRecords: [
        { entityType: 'problem', entityName: 'Titik Problem', object: 'Areal Banjir / Tergenang', location: 'Divisi 3 · H-49', reason: 'Risk-based', result: 'sesuai', resultText: 'Sesuai', date: '29 Sep' },
        { entityType: 'action_plan', entityName: 'Action Plan', object: 'Pemasangan Jembatan', location: 'Divisi 2 · F-60', reason: 'Operasional', result: 'perlu_koreksi', resultText: 'Perlu Koreksi', date: '28 Sep' },
        { entityType: 'problem', entityName: 'Titik Problem', object: 'HPT', location: 'Divisi 1 · C-14', reason: 'Random', result: 'sesuai', resultText: 'Sesuai', date: '27 Sep' }
      ]
    }
  };

  function getActionPlanStats(activeDiv) {
    return {
      pctText: '15,8%',
      labelText: '6 dari 38 selesai',
      overdueCount: 1,
      subtext: '4 problem belum dibuatkan action plan'
    };
  }

  function getNavSnapshotLabel(snap) {
    var viewLabels = {
      dashboard: 'Dashboard',
      mapCoverage: 'Map',
      tagging: 'Problem Tagging',
      action: 'Action Plan',
      production: 'Production',
      reports: 'Reports',
      admin: 'Administration'
    };
    var cardLabels = {
      observation: 'Observasi',
      problems: 'Problem Teridentifikasi',
      action: 'Tindak Lanjut',
      production: 'Produksi'
    };
    var base = viewLabels[snap.view] || snap.view || 'Dashboard';
    if (snap.view === 'dashboard' && snap.dashCard && cardLabels[snap.dashCard]) {
      return base + ' (' + cardLabels[snap.dashCard] + ')';
    }
    return base;
  }

  function updateBackButtonState() {
    var btn = document.getElementById('btnHeaderBack');
    if (!btn) return;
    var hist = state.navHistory || [];
    if (hist.length === 0) {
      btn.disabled = true;
      btn.title = 'Belum ada riwayat halaman sebelumnya';
    } else {
      btn.disabled = false;
      var prev = hist[hist.length - 1];
      btn.title = 'Kembali ke ' + getNavSnapshotLabel(prev);
    }
  }

  function pushNavHistory(prevView, prevDashCard) {
    if (state.isNavigatingBack) return;
    if (!state.navHistory) state.navHistory = [];
    var snap = { view: prevView || 'dashboard', dashCard: prevDashCard || 'observation' };
    var last = state.navHistory[state.navHistory.length - 1];
    if (last && last.view === snap.view && last.dashCard === snap.dashCard) return;
    state.navHistory.push(snap);
    if (state.navHistory.length > 30) state.navHistory.shift();
    updateBackButtonState();
  }

  function goBack() {
    var hist = state.navHistory || [];
    if (hist.length === 0) return;
    var prev = hist.pop();
    state.isNavigatingBack = true;
    try {
      if (prev.view && prev.view !== state.currentView) {
        switchView(prev.view, true);
      }
      if (prev.view === 'dashboard' && prev.dashCard && prev.dashCard !== state.activeDashCard) {
        switchDashCard(prev.dashCard);
      }
    } finally {
      state.isNavigatingBack = false;
      updateBackButtonState();
    }
  }

  function switchDashCard(cardKey) {
    var prevCard = state.activeDashCard || 'observation';
    if (state.currentView === 'dashboard' && prevCard && cardKey !== prevCard) {
      pushNavHistory('dashboard', prevCard);
    }
    state.activeDashCard = cardKey;
    var cardObs = document.getElementById('cardSummaryObs');
    var cardProb = document.getElementById('cardSummaryProb');
    var cardAct = document.getElementById('cardSummaryAct');
    var cardProd = document.getElementById('cardSummaryProd');
    var contObs = document.getElementById('obsMainContainer');
    var contProb = document.getElementById('probMainContainer');
    var contAct = document.getElementById('actMainContainer');
    var contProd = document.getElementById('prodMainContainer');

    // Remove active styles from all cards
    if (cardObs) cardObs.classList.remove('active-card');
    if (cardProb) cardProb.classList.remove('active-card', 'active-prob-card');
    if (cardAct) cardAct.classList.remove('active-card', 'active-act-card');
    if (cardProd) cardProd.classList.remove('active-card', 'active-prod-card');

    // Hide all detail containers
    if (contObs) contObs.style.display = 'none';
    if (contProb) contProb.style.display = 'none';
    if (contAct) contAct.style.display = 'none';
    if (contProd) contProd.style.display = 'none';

    if (cardKey === 'production') {
      if (cardProd) cardProd.classList.add('active-card', 'active-prod-card');
      if (contProd) contProd.style.display = 'block';
      renderProductionDashboardDetail();
    } else if (cardKey === 'action') {
      if (cardAct) cardAct.classList.add('active-card', 'active-act-card');
      if (contAct) contAct.style.display = 'block';
      renderActionPlanDashboardDetail();
    } else if (cardKey === 'problem') {
      if (cardProb) cardProb.classList.add('active-card', 'active-prob-card');
      if (contProb) contProb.style.display = 'block';
      renderProblemDashboardDetail();
    } else {
      // observasi
      if (cardObs) cardObs.classList.add('active-card');
      if (contObs) contObs.style.display = 'block';
    }
  }

  function switchActTab(tabName) {
    state.activeActTab = tabName;
    var tabs = ['statusDeadline', 'tindakanDivisi', 'qualitySampling'];
    var tabMap = {
      statusDeadline: { btn: 'tabActStatusDeadline', panel: 'actTabStatusDeadline' },
      tindakanDivisi: { btn: 'tabActTindakanDivisi', panel: 'actTabTindakanDivisi' },
      qualitySampling: { btn: 'tabActQualitySampling', panel: 'actTabQualitySampling' }
    };

    tabs.forEach(function (t) {
      var btn = document.getElementById(tabMap[t].btn);
      var panel = document.getElementById(tabMap[t].panel);
      if (btn) {
        if (t === tabName) {
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');
        } else {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
        }
      }
      if (panel) {
        panel.style.display = (t === tabName) ? 'block' : 'none';
      }
    });

    // Toggle Top KPI Strips between Standard (Tab 1 & 2) and Sampling (Tab 3)
    var standardStrip = document.getElementById('actKpiStandard');
    var samplingStrip = document.getElementById('actKpiSampling');
    var samplingNote = document.getElementById('actSamplingNoteRow');
    if (tabName === 'qualitySampling') {
      if (standardStrip) standardStrip.style.display = 'none';
      if (samplingStrip) samplingStrip.style.display = 'grid';
      if (samplingNote) samplingNote.style.display = 'block';
    } else {
      if (standardStrip) standardStrip.style.display = 'grid';
      if (samplingStrip) samplingStrip.style.display = 'none';
      if (samplingNote) samplingNote.style.display = 'none';
    }

    renderActionPlanDashboardDetail();
  }

  function setActTindakanBasis(basis) {
    state.actTindakanBasis = basis;
    var group = document.getElementById('tindakanBasisGroup');
    if (group) {
      var btns = group.querySelectorAll('.btn-basis-pill');
      btns.forEach(function (b) {
        if (b.getAttribute('data-basis') === basis) b.classList.add('active');
        else b.classList.remove('active');
      });
    }
    renderActTindakanTable();
  }

  function setActDivisiMode(mode) {
    state.actDivisiMode = mode;
    var btnPenyelesaian = document.getElementById('btnDivModePenyelesaian');
    var btnCovered = document.getElementById('btnDivModeCovered');
    if (btnPenyelesaian && btnCovered) {
      if (mode === 'covered') {
        btnCovered.classList.add('active');
        btnPenyelesaian.classList.remove('active');
      } else {
        btnPenyelesaian.classList.add('active');
        btnCovered.classList.remove('active');
      }
    }
    renderActDivisionTable();
  }

  function renderActTindakanTable() {
    var tbody = document.getElementById('actTindakanTableBody');
    if (!tbody) return;

    var basis = state.actTindakanBasis || 'all';
    var items = SPT_ACTION_PLAN_CONFIG.progressTindakan;
    if (basis !== 'all') {
      items = items.filter(function (it) { return it.basis === basis; });
    }

    var html = '';
    items.forEach(function (row) {
      var progressFill = Math.min(100, row.pct);
      var barColorClass = row.pct >= 65 ? 'bg-blue' : 'bg-amber';

      html += '<tr>';
      html += '  <td><strong>' + row.action + '</strong></td>';
      html += '  <td style="text-align:center;"><span style="color:#64748B;">' + row.unit + '</span></td>';
      html += '  <td style="text-align:right;">' + (row.unit === 'ha' ? formatNum(row.target, 1) : row.target.toLocaleString('id-ID')) + '</td>';
      html += '  <td style="text-align:right;font-weight:600;">' + (row.unit === 'ha' ? formatNum(row.actual, 1) : row.actual.toLocaleString('id-ID')) + '</td>';
      html += '  <td>';
      html += '    <div class="tbl-progress-cell">';
      html += '      <div class="tbl-prog-track"><div class="tbl-prog-fill ' + barColorClass + '" style="width:' + progressFill + '%;"></div></div>';
      html += '      <span style="font-weight:700;font-size:10.5px;">' + formatNum(row.pct, 1) + '%</span>';
      html += '    </div>';
      html += '  </td>';
      html += '  <td style="text-align:center;"><strong style="color:#0F172A;">' + row.completedPlans + '</strong> / ' + row.totalPlans + '</td>';
      html += '</tr>';
    });

    tbody.innerHTML = html;
  }

  function renderActDivisionTable() {
    var tbody = document.getElementById('actDivisionTableBody');
    if (!tbody) return;

    var divKeys = ['DIVISI 1', 'DIVISI 2', 'DIVISI 3', 'DIVISI 5', 'DIVISI 6'];
    var html = '';

    divKeys.forEach(function (k) {
      var d = SPT_ACTION_PLAN_CONFIG.progressDivision[k];
      var fillW = Math.min(100, d.apPct);
      var barClass = 'bg-blue';
      if (k === 'DIVISI 1') barClass = 'bg-blue';
      else if (k === 'DIVISI 2') barClass = 'bg-amber';
      else if (k === 'DIVISI 3' || k === 'DIVISI 5') barClass = 'bg-teal';
      else barClass = 'bg-gray';

      html += '<tr>';
      html += '  <td><strong>' + d.name + '</strong></td>';
      html += '  <td>';
      html += '    <div class="tbl-prog-track" style="margin:0;"><div class="tbl-prog-fill ' + barClass + '" style="width:' + fillW + '%;"></div></div>';
      html += '  </td>';
      html += '  <td style="text-align:right;font-weight:700;font-size:10.5px;">' + (d.apTotal === 0 ? '—' : formatNum(d.apPct, 1) + '%') + '</td>';
      html += '  <td style="text-align:right;font-weight:600;">' + d.apDone + ' / ' + d.apTotal + '</td>';
      html += '</tr>';
    });

    tbody.innerHTML = html;
  }

  function setActBlockAttentionFilter(mode) {
    state.actBlockFilter = mode || 'all';
    var btns = document.querySelectorAll('#actBlockFilterGroup [data-act-filter]');
    btns.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-act-filter') === state.actBlockFilter);
    });
    renderActionPlanDashboardDetail();
  }

  function renderActionPlanDashboardDetail() {
    var sel = getActiveDashboardSelectors();
    if (!sel) return;
    var ap = sel.actionPlans;
    var pr = sel.problems;
    var grpSum = ap.groupSummary || { totalGroups: 0, belumDirencanakan: 0, scheduled: 0, inProgress: 0, completed: 0, mergedGroups: 0, unplannedBlocks: [] };
    var blkSumDet = ap.blockSummary || { totalBlocks: 0, completedBlocks: 0, inProgressBlocks: 0, withoutApBlocks: 0 };
    var safeJs = function (s) { return String(s || '').split('\\').join('\\\\').split("'").join("\\'"); };

    // PANEL 1: Status Kelompok Masalah (4 status resmi + blok belum direncanakan)
    var probTotalNote = document.getElementById('actProblemTotalNote');
    if (probTotalNote) probTotalNote.textContent = grpSum.totalGroups + ' kelompok · ' + (pr ? pr.total : 0) + ' temuan';

    var probStrip = document.getElementById('actProblemStatusStrip');
    if (probStrip) {
      var gTot = grpSum.totalGroups || 0;
      var pctOfG = function (n) { return gTot > 0 ? formatNum((n / gTot) * 100, 1) + '%' : '0%'; };
      var mkRow = function (lbl, cnt, col) {
        return '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;padding:4px 8px;font-size:10.5px;">' +
          '<span style="display:inline-flex;align-items:center;gap:5px;color:#334155;font-weight:600;min-width:0;"><i style="width:7px;height:7px;border-radius:50%;background:' + col + ';flex:none;"></i><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + lbl + '</span></span>' +
          '<span style="white-space:nowrap;flex-shrink:0;"><strong style="color:' + col + ';">' + cnt + '</strong> <small style="color:#64748B;">(' + pctOfG(cnt) + ')</small></span>' +
        '</div>';
      };
      var unplannedChips = (grpSum.unplannedBlocks || []).length > 0
        ? '<div style="margin-top:3px;display:flex;align-items:center;gap:4px;flex-wrap:wrap;font-size:10px;color:#991B1B;">' +
            '<span>Perlu rencana:</span>' +
            grpSum.unplannedBlocks.slice(0, 4).map(function (ub) {
              return '<button type="button" class="dash-block-chip tier-13-plus" style="padding:1px 6px;font-size:10px;" onclick="window.SPT_APP.openBlockActionPlanDrawer(\'' + safeJs(ub.blockKey) + '\')" title="' + ub.block + ' · ' + ub.categoryName + '">' + ub.block + '</button>';
            }).join('') +
          '</div>'
        : '<div style="margin-top:3px;font-size:10px;color:#059669;font-weight:600;">✓ Seluruh kelompok masalah sudah memiliki rencana tindak lanjut (' + grpSum.mergedGroups + ' kelompok gabungan).</div>';

      probStrip.innerHTML =
        mkRow('Belum Direncanakan', grpSum.belumDirencanakan, '#DC2626') +
        mkRow('Sudah Direncanakan', grpSum.scheduled, '#64748B') +
        mkRow('Sedang Dikerjakan', grpSum.inProgress, '#2563EB') +
        mkRow('Selesai', grpSum.completed, '#059669') +
        unplannedChips;
    }

    // PANEL 2: Progress Penyelesaian Blok per Divisi (Heatmap 5 rentang + Drill-down Blok)
    var elTotalNote = document.getElementById('actPipelineTotalNote');
    if (elTotalNote) elTotalNote.textContent = blkSumDet.completedBlocks + '/' + blkSumDet.totalBlocks + ' blok selesai 100%';

    var pipeWrap = document.getElementById('actPipelineWrap');
    var isActDivFiltered = (state.division && state.division !== 'all' && state.division !== 'Semua Divisi');
    if (pipeWrap) {
      var actDivs = ap.blockDivisions || [];
      if (isActDivFiltered) {
        var divBlkList = ap.blockRecords || [];
        var divHdrHtml = '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">' +
          '<strong style="font-size:11.5px;color:#0F172A;">' + state.division + ' · ' + divBlkList.length + ' blok</strong>' +
          '<button type="button" class="dash-block-chip" onclick="window.SPT_APP.selectDivisionFromDashboard(\'all\')">&larr; Semua Divisi</button>' +
        '</div>';
        if (!divBlkList.length) {
          pipeWrap.innerHTML = divHdrHtml + '<div style="padding:14px;text-align:center;color:#94A3B8;font-size:11.5px;">Tidak ada blok terdampak di divisi ini.</div>';
        } else {
          var actBuckets = [
            { key: 'rng-80-100', label: 'Selesai 100%', dot: '#16A34A', txt: '#14532D', test: function (p) { return p >= 100; } },
            { key: 'rng-60-80',  label: '60–99%', dot: '#84CC16', txt: '#365314', test: function (p) { return p >= 60 && p < 100; } },
            { key: 'rng-40-60',  label: '30–59%', dot: '#EAB308', txt: '#713F12', test: function (p) { return p >= 30 && p < 60; } },
            { key: 'rng-20-40',  label: '1–29%',  dot: '#F97316', txt: '#9A3412', test: function (p) { return p > 0 && p < 30; } },
            { key: 'rng-0-20',   label: '0%',     dot: '#EF4444', txt: '#991B1B', test: function (p) { return p <= 0; } }
          ];
          var bListHtml = divHdrHtml;
          actBuckets.forEach(function (bk) {
            var matched = divBlkList.filter(function (b) { return bk.test(b.progressPct); })
              .sort(function (a, b) { return b.progressPct - a.progressPct || a.block.localeCompare(b.block); });
            if (!matched.length) return;
            bListHtml += '<div class="dash-range-section">' +
              '<div style="display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:700;color:' + bk.txt + ';margin-bottom:3px;">' +
                '<i style="width:8px;height:8px;border-radius:2px;background:' + bk.dot + ';display:inline-block;"></i>' +
                '<span>' + bk.label + ' (' + matched.length + ' blok)</span>' +
              '</div>' +
              '<div class="dash-block-chips">' +
                matched.map(function (b) {
                  return '<button type="button" class="dash-block-chip ' + bk.key + '" onclick="window.SPT_APP.openBlockActionPlanDrawer(\'' + safeJs(b.blockKey) + '\')" title="' + b.block + ' · ' + b.completedProblems + '/' + b.totalProblems + ' temuan (' + b.progressPct + '%)">' +
                    '<span>' + b.block + '</span><span class="prio-chip-score">' + b.progressPct + '%</span>' +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>';
          });
          pipeWrap.innerHTML = bListHtml;
        }
      } else if (!actDivs.length) {
        pipeWrap.innerHTML = '<div style="padding:18px;text-align:center;color:#94A3B8;font-size:12px;">Belum ada blok terdampak pada scope ini.</div>';
      } else {
        var bCols = ['#EF4444', '#F97316', '#EAB308', '#84CC16', '#16A34A']; // 0%, 1-29%, 30-59%, 60-99%, 100%
        var bTxtCols = ['#FFFFFF', '#FFFFFF', '#713F12', '#365314', '#FFFFFF'];
        var bOrder = [4, 3, 2, 1, 0];
        var rowsHtml = actDivs.map(function (dv) {
          var pctDone = dv.totalBlocks > 0 ? formatNum((dv.completedBlocks / dv.totalBlocks) * 100, 1) + '%' : '0%';
          var segs = bOrder.map(function (idx) {
            var cnt = dv.buckets[idx] || 0;
            if (cnt <= 0 || dv.totalBlocks <= 0) return '';
            var w = (cnt / dv.totalBlocks) * 100;
            return '<span style="width:' + w.toFixed(1) + '%;background:' + bCols[idx] + ';color:' + bTxtCols[idx] + ';">' + (w >= 10 ? cnt : '') + '</span>';
          }).join('');
          return '<button type="button" class="dash-div-row-btn" onclick="window.SPT_APP.selectDivisionFromDashboard(\'' + safeJs(dv.division) + '\')" title="Klik untuk melihat detail blok di ' + dv.division + '">' +
            '<div class="dash-div-row-hdr"><span>' + dv.division + '</span><strong>' + dv.completedBlocks + '/' + dv.totalBlocks + ' (' + pctDone + ') &rsaquo;</strong></div>' +
            '<div class="dash-stack-bar" style="height:12px;" title="100%: ' + dv.buckets[4] + ' | 60–99%: ' + dv.buckets[3] + ' | 30–59%: ' + dv.buckets[2] + ' | 1–29%: ' + dv.buckets[1] + ' | 0%: ' + dv.buckets[0] + '">' + segs + '</div>' +
          '</button>';
        }).join('');
        rowsHtml += '<div class="dash-trend-legend" style="margin-top:4px;gap:4px 8px;font-size:10px;">' +
          '<span><i style="background:#16A34A"></i>100%</span>' +
          '<span><i style="background:#84CC16"></i>60–99%</span>' +
          '<span><i style="background:#EAB308"></i>30–59%</span>' +
          '<span><i style="background:#F97316"></i>1–29%</span>' +
          '<span><i style="background:#EF4444"></i>0%</span>' +
        '</div>';
        pipeWrap.innerHTML = rowsHtml;
      }
    }

    // PANEL 3: Risiko Tenggat per Blok (Angka berpasangan: blok + tindak lanjut)
    var bDl = ap.blockDeadlineSummary || { activeBlocks: 0, activeAps: 0, overdueBlocks: 0, overdueAps: 0, dueSoonBlocks: 0, dueSoonAps: 0, safeBlocks: 0, safeAps: 0 };
    var elActiveNote = document.getElementById('actDeadlineActiveNote');
    if (elActiveNote) elActiveNote.textContent = bDl.activeBlocks + ' blok aktif (' + bDl.activeAps + ' tindak lanjut)';

    var dlWrap = document.getElementById('actDeadlineBarsWrap');
    if (dlWrap) {
      if (bDl.activeBlocks === 0) {
        dlWrap.innerHTML = '<div style="padding:18px;text-align:center;color:#94A3B8;font-size:12px;">Seluruh blok telah selesai 100%.</div>';
      } else {
        var dlRows = [
          { filter: 'overdue', label: 'Lewat tenggat', blkCnt: bDl.overdueBlocks, apCnt: bDl.overdueAps, color: '#DC2626' },
          { filter: 'all', label: 'Mendekati tenggat (≤7 hari)', blkCnt: bDl.dueSoonBlocks, apCnt: bDl.dueSoonAps, color: '#E9A11B' },
          { filter: 'all', label: 'Aman (>7 hari)', blkCnt: bDl.safeBlocks, apCnt: bDl.safeAps, color: '#059669' }
        ];
        dlWrap.innerHTML = dlRows.map(function (r) {
          var w = bDl.activeBlocks > 0 ? (r.blkCnt / bDl.activeBlocks) * 100 : 0;
          return '<div style="cursor:pointer;" onclick="window.SPT_APP.setActBlockAttentionFilter(\'' + r.filter + '\')" title="Klik untuk memfilter tabel blok di bawah">' +
            '<div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:3px;gap:6px;">' +
              '<span style="color:#334155;font-weight:600;">' + r.label + '</span>' +
              '<strong style="color:' + r.color + ';white-space:nowrap;">' + r.blkCnt + ' blok <small style="font-weight:500;color:#64748B;">(' + r.apCnt + ' tindak lanjut)</small></strong>' +
            '</div>' +
            '<div style="height:7px;background:#E2E8F0;border-radius:5px;overflow:hidden;">' +
              '<div style="width:' + w.toFixed(1) + '%;height:100%;background:' + r.color + ';"></div>' +
            '</div>' +
          '</div>';
        }).join('') +
        '<div style="margin-top:4px;font-size:10px;color:#64748B;">Mengacu pada tenggat paling mendesak di setiap blok aktif. Klik baris untuk filter.</div>';
      }
    }

    // BOTTOM ROW: Blok Prioritas (Top 5 berdasarkan Matriks Prioritas)
    var attTbody = document.getElementById('actAttentionTableBody');
    if (attTbody) {
      var activeFilter = (state.actBlockFilter === 'overdue' || state.actBlockFilter === 'unplanned') ? state.actBlockFilter : 'all';
      var btns = document.querySelectorAll('#actBlockFilterGroup [data-act-filter]');
      btns.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-act-filter') === activeFilter);
      });

      var blkList = (ap.blockRecords || []).filter(function (b) {
        if (b.blockStage === 'completed') return false;
        if (activeFilter === 'overdue') return b.overdueCount > 0;
        if (activeFilter === 'unplanned') return b.belumDirencanakanGroups > 0;
        return true;
      }).slice(0, 5);

      if (blkList.length === 0) {
        attTbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#94A3B8;padding:12px;">Tidak ada blok prioritas pada filter aktif.</td></tr>';
      } else {
        attTbody.innerHTML = blkList.map(function (b) {
          var dlBadge = b.worstDeadlineBucket === 'overdue'
            ? '<span class="badge-status-overdue">' + b.overdueCount + ' lewat tenggat</span>'
            : (b.worstDeadlineBucket === 'due_soon'
              ? '<span class="badge-status-due">' + b.dueSoonCount + ' &le;7 hari</span>'
              : '<span class="badge-data-simulasi">' + (b.targetDate || 'Aman') + '</span>');

          var planBadge = b.belumDirencanakanGroups > 0
            ? '<span class="badge-status status-belum">' + b.belumDirencanakanGroups + ' belum direncanakan</span>'
            : '<span class="badge-status status-pengerjaan">' + b.actionPlanCount + ' rencana aktif</span>';

          var pNum = b.matrixPriority || 4;
          var pStyle = pNum === 1
            ? 'background:#FEE2E2;color:#DC2626;border:1px solid #FCA5A5;'
            : (pNum === 2 || pNum === 3
              ? 'background:#FFEDD5;color:#C2410C;border:1px solid #FDBA74;'
              : 'background:#DCFCE7;color:#15803D;border:1px solid #86EFAC;');

          var extraBadges = '';
          if (b.hasMergedGroup) extraBadges += ' <span style="font-size:9.5px;background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;border-radius:4px;padding:1px 4px;font-weight:600;">Digabung</span>';
          if (b.hasDeadlineUpdate) extraBadges += ' <span style="font-size:9.5px;background:#FEF3C7;color:#92400E;border:1px solid #FDE68A;border-radius:4px;padding:1px 4px;font-weight:600;">Deadline diperbarui</span>';

          return '<tr style="cursor:pointer;" onclick="window.SPT_APP.openBlockActionPlanDrawer(\'' + safeJs(b.blockKey) + '\')">' +
            '<td><strong>' + b.block + '</strong> <small style="color:#64748B;">· ' + b.division + '</small></td>' +
            '<td><strong>' + b.totalGroups + ' kelompok</strong> <small style="color:#64748B;">(' + b.totalProblems + ' temuan)</small>' + extraBadges + '</td>' +
            '<td>' + planBadge + '</td>' +
            '<td><div class="tbl-progress-cell"><div class="tbl-prog-track"><div class="tbl-prog-fill bg-blue" style="width:' + b.progressPct + '%;"></div></div><span>' + b.completedProblems + '/' + b.totalProblems + ' (' + b.progressPct + '%)</span></div></td>' +
            '<td style="text-align:center;"><span style="display:inline-block;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;' + pStyle + '" title="Skor Matriks Prioritas: ' + (b.priorityScore || 0) + ' (Due Date + % Volume + Timeframe)">P' + pNum + ' (' + (b.priorityScore || 0) + ')</span></td>' +
            '<td>' + dlBadge + '</td>' +
            '<td style="text-align:right;"><button type="button" class="btn-secondary" style="padding:2px 8px;font-size:10.5px;">Drill-Down &rarr;</button></td>' +
          '</tr>';
        }).join('');
      }
    }
  }

  function toggleActPrioInfo(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    var pop = document.getElementById('actPrioInfoPopover');
    if (!pop) return;
    pop.style.display = (pop.style.display === 'none' || !pop.style.display) ? 'block' : 'none';
  }

  function toggleProdPrioInfo(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    var pop = document.getElementById('prodPrioInfoPopover');
    if (!pop) return;
    pop.style.display = (pop.style.display === 'none' || !pop.style.display) ? 'block' : 'none';
  }

  // =========================================================================
  // PRODUKSI DASHBOARD DETAIL CONFIG & LOGIC (MONTHLY GRAIN)
  // =========================================================================
  var SPT_PRODUCTION_CONFIG = {
    months: [
      { month: 1, name: 'Jan', fullName: 'Januari', year: 2026, periodKey: '2026-01', actualTon: 1980, projectedTon: 2020, potentialTon: 2220, isActualFinal: true },
      { month: 2, name: 'Feb', fullName: 'Februari', year: 2026, periodKey: '2026-02', actualTon: 1950, projectedTon: 2018, potentialTon: 2230, isActualFinal: true },
      { month: 3, name: 'Mar', fullName: 'Maret', year: 2026, periodKey: '2026-03', actualTon: 2010, projectedTon: 2050, potentialTon: 2230, isActualFinal: true },
      { month: 4, name: 'Apr', fullName: 'April', year: 2026, periodKey: '2026-04', actualTon: 1970, projectedTon: 2040, potentialTon: 2230, isActualFinal: true },
      { month: 5, name: 'Mei', fullName: 'Mei', year: 2026, periodKey: '2026-05', actualTon: 1940, projectedTon: 1990, potentialTon: 2235, isActualFinal: true },
      { month: 6, name: 'Jun', fullName: 'Juni', year: 2026, periodKey: '2026-06', actualTon: 1910, projectedTon: 1980, potentialTon: 2240, isActualFinal: true },
      { month: 7, name: 'Jul', fullName: 'Juli', year: 2026, periodKey: '2026-07', actualTon: 1968, projectedTon: 2035, potentialTon: 2236, isActualFinal: true },
      { month: 8, name: 'Agu', fullName: 'Agustus', year: 2026, periodKey: '2026-08', actualTon: 1923, projectedTon: 2012, potentialTon: 2236, isActualFinal: true },
      { month: 9, name: 'Sep', fullName: 'September', year: 2026, periodKey: '2026-09', actualTon: 1842, projectedTon: 2057, potentialTon: 2236, isActualFinal: true },
      { month: 10, name: 'Okt', fullName: 'Oktober', year: 2026, periodKey: '2026-10', actualTon: null, projectedTon: 2080, potentialTon: 2236, isActualFinal: false },
      { month: 11, name: 'Nov', fullName: 'November', year: 2026, periodKey: '2026-11', actualTon: null, projectedTon: 2102, potentialTon: 2236, isActualFinal: false },
      { month: 12, name: 'Des', fullName: 'Desember', year: 2026, periodKey: '2026-12', actualTon: null, projectedTon: 2124, potentialTon: 2236, isActualFinal: false }
    ],
    divisionsMonthly: {
      'September 2026': [
        { id: 'DIVISI 1', name: 'Divisi 1', actualTon: 428, potentialTon: 490, projectedTon: 466, bccrPct: 87.3, projPct: 95.0, gapPct: 5.0, color: 'green' },
        { id: 'DIVISI 2', name: 'Divisi 2', actualTon: 465, potentialTon: 585, projectedTon: 521, bccrPct: 79.5, projPct: 89.0, gapPct: 11.0, color: 'amber' },
        { id: 'DIVISI 3', name: 'Divisi 3', actualTon: 451, potentialTon: 530, projectedTon: 493, bccrPct: 85.1, projPct: 93.0, gapPct: 7.0, color: 'green' },
        { id: 'DIVISI 5', name: 'Divisi 5', actualTon: 286, potentialTon: 350, projectedTon: 319, bccrPct: 81.7, projPct: 91.0, gapPct: 9.0, color: 'amber' },
        { id: 'DIVISI 6', name: 'Divisi 6', actualTon: 212, potentialTon: 281, projectedTon: 242, bccrPct: 75.7, projPct: 86.0, gapPct: 14.0, color: 'red' }
      ],
      'Agustus 2026': [
        { id: 'DIVISI 1', name: 'Divisi 1', actualTon: 435, potentialTon: 490, projectedTon: 450, bccrPct: 88.8, projPct: 91.8, gapPct: 8.2, color: 'green' },
        { id: 'DIVISI 2', name: 'Divisi 2', actualTon: 492, potentialTon: 585, projectedTon: 526, bccrPct: 84.1, projPct: 89.9, gapPct: 10.1, color: 'amber' },
        { id: 'DIVISI 3', name: 'Divisi 3', actualTon: 466, potentialTon: 530, projectedTon: 482, bccrPct: 87.9, projPct: 90.9, gapPct: 9.1, color: 'green' },
        { id: 'DIVISI 5', name: 'Divisi 5', actualTon: 301, potentialTon: 350, projectedTon: 318, bccrPct: 86.0, projPct: 90.9, gapPct: 9.1, color: 'green' },
        { id: 'DIVISI 6', name: 'Divisi 6', actualTon: 229, potentialTon: 281, projectedTon: 248, bccrPct: 81.5, projPct: 88.3, gapPct: 11.7, color: 'amber' }
      ],
      'default': [
        { id: 'DIVISI 1', name: 'Divisi 1', actualTon: 428, potentialTon: 490, projectedTon: 466, bccrPct: 87.3, projPct: 95.0, gapPct: 5.0, color: 'green' },
        { id: 'DIVISI 2', name: 'Divisi 2', actualTon: 465, potentialTon: 585, projectedTon: 521, bccrPct: 79.5, projPct: 89.0, gapPct: 11.0, color: 'amber' },
        { id: 'DIVISI 3', name: 'Divisi 3', actualTon: 451, potentialTon: 530, projectedTon: 493, bccrPct: 85.1, projPct: 93.0, gapPct: 7.0, color: 'green' },
        { id: 'DIVISI 5', name: 'Divisi 5', actualTon: 286, potentialTon: 350, projectedTon: 319, bccrPct: 81.7, projPct: 91.0, gapPct: 9.0, color: 'amber' },
        { id: 'DIVISI 6', name: 'Divisi 6', actualTon: 212, potentialTon: 281, projectedTon: 242, bccrPct: 75.7, projPct: 86.0, gapPct: 14.0, color: 'red' }
      ]
    },
    attentionBlocks: [
      { block: 'F-60', division: 'Divisi 2', divId: 'DIVISI 2', actualPct: 72.4, projPct: 81.0, gapPct: 19.0, activeProblems: 3, apStatus: '🕒 Overdue 1 hari', statusType: 'overdue' },
      { block: 'H-49', division: 'Divisi 3', divId: 'DIVISI 3', actualPct: 78.6, projPct: 87.0, gapPct: 13.0, activeProblems: 2, apStatus: '⚙️ Dikerjakan', statusType: 'inprog' },
      { block: 'C-14', division: 'Divisi 1', divId: 'DIVISI 1', actualPct: 83.2, projPct: 91.0, gapPct: 9.0, activeProblems: 1, apStatus: '⚙️ Dikerjakan', statusType: 'inprog' }
    ],
    gapOperationalBlocks: [
      { block: 'F-60', division: 'Divisi 2', divId: 'DIVISI 2', actualPct: 72.4, projPct: 81.0, gapPct: 19.0, problemsCount: 3, dominantCat: 'Jembatan / Box Culvert', apStatus: '🕒 Overdue 1 hari', statusType: 'overdue', deadline: '25 Okt' },
      { block: 'H-49', division: 'Divisi 3', divId: 'DIVISI 3', actualPct: 78.6, projPct: 87.0, gapPct: 13.0, problemsCount: 2, dominantCat: 'Areal Banjir / Tergenang', apStatus: '⚙️ Dikerjakan', statusType: 'inprog', deadline: '30 Okt' },
      { block: 'C-14', division: 'Divisi 1', divId: 'DIVISI 1', actualPct: 83.2, projPct: 91.0, gapPct: 9.0, problemsCount: 1, dominantCat: 'HPT', apStatus: '⚙️ Dikerjakan', statusType: 'inprog', deadline: '01 Nov' },
      { block: 'B-12', division: 'Divisi 1', divId: 'DIVISI 1', actualPct: 84.5, projPct: 92.0, gapPct: 8.0, problemsCount: 2, dominantCat: 'Jalan Rusak', apStatus: '⚙️ Dikerjakan', statusType: 'inprog', deadline: '05 Nov' },
      { block: 'E-33', division: 'Divisi 5', divId: 'DIVISI 5', actualPct: 80.0, projPct: 89.5, gapPct: 10.5, problemsCount: 1, dominantCat: 'Pusingan Panen', apStatus: '🕒 Dijadwalkan', statusType: 'due', deadline: '08 Nov' }
    ]
  };

  function getSelectedProductionMonth(periodStr) {
    periodStr = periodStr || state.period || 'September 2026';
    var lower = periodStr.toLowerCase();
    var match = SPT_PRODUCTION_CONFIG.months.find(function (m) {
      return lower.indexOf(m.name.toLowerCase()) !== -1 || lower.indexOf(m.fullName.toLowerCase()) !== -1;
    });
    return match || SPT_PRODUCTION_CONFIG.months[8]; // default September
  }

  function getProductionStats(division, periodStr) {
    var m = getSelectedProductionMonth(periodStr);
    var monthLabel = m.fullName + ' ' + m.year;
    var shortLabel = m.name;

    function safePct(val) {
      if (val === null || val === undefined || isNaN(val)) return '—';
      return formatNum(val, 1) + '%';
    }

    var divs = SPT_PRODUCTION_CONFIG.divisionsMonthly[monthLabel] || SPT_PRODUCTION_CONFIG.divisionsMonthly['default'];

    if (division && division !== 'all') {
      var divNorm = division.toUpperCase();
      var matchDiv = divs.find(function (d) { return d.id === divNorm; });
      if (matchDiv) {
        var divActTon = m.isActualFinal ? matchDiv.actualTon : null;
        var divPotTon = matchDiv.potentialTon;
        var divProjTon = matchDiv.projectedTon;
        var divBccr = (m.isActualFinal && divPotTon > 0) ? (divActTon / divPotTon * 100) : null;
        var divProjPct = (divPotTon > 0) ? (divProjTon / divPotTon * 100) : null;
        var divGapPct = (divProjPct !== null) ? Math.max(0, 100 - divProjPct) : null;

        return {
          monthObj: m,
          monthLabel: monthLabel,
          shortLabel: shortLabel,
          actualTon: divActTon,
          potentialTon: divPotTon,
          projectedTon: divProjTon,
          actualTonText: m.isActualFinal ? formatNum(divActTon, 0) + ' ton' : '—',
          actualSubText: m.isActualFinal ? monthLabel : 'Belum Final',
          bccrText: safePct(divBccr),
          bccrSubText: 'Aktual ' + shortLabel + ' ÷ Potensi ' + shortLabel,
          proyeksiText: safePct(divProjPct),
          proyeksiSubText: monthLabel,
          gapText: safePct(divGapPct),
          gapSubText: divProjPct > 100 ? 'Overachievement +' + formatNum(divProjPct - 100, 1) + '%' : 'Proyeksi ' + shortLabel + ' vs Potensi ' + shortLabel,
          isFinal: m.isActualFinal,
          divName: matchDiv.name
        };
      }
    }

    // Estate Total (Weighted Aggregation)
    var totAct = 0, totPot = 0, totProj = 0;
    divs.forEach(function (d) {
      totAct += (d.actualTon || 0);
      totPot += (d.potentialTon || 0);
      totProj += (d.projectedTon || 0);
    });
    if (m.month === 9) {
      totAct = m.actualTon;
      totPot = m.potentialTon;
      totProj = m.projectedTon;
    }

    var bccrPct = m.isActualFinal && totPot > 0 ? (totAct / totPot * 100) : null;
    var projPct = totPot > 0 ? (totProj / totPot * 100) : null;
    var gapPct = projPct !== null ? Math.max(0, 100 - projPct) : null;
    var gapTon = Math.max(0, totPot - totProj);

    return {
      monthObj: m,
      monthLabel: monthLabel,
      shortLabel: shortLabel,
      actualTon: m.isActualFinal ? totAct : null,
      potentialTon: totPot,
      projectedTon: totProj,
      gapTon: gapTon,
      actualTonText: m.isActualFinal ? formatNum(totAct, 0) + ' ton' : '—',
      actualSubText: m.isActualFinal ? monthLabel : 'Belum Final',
      bccrText: safePct(bccrPct),
      bccrSubText: 'Aktual ' + shortLabel + ' ÷ Potensi ' + shortLabel,
      proyeksiText: safePct(projPct),
      proyeksiSubText: monthLabel,
      gapText: safePct(gapPct),
      gapSubText: projPct > 100 ? 'Overachievement +' + formatNum(projPct - 100, 1) + '%' : 'Proyeksi ' + shortLabel + ' vs Potensi ' + shortLabel,
      isFinal: m.isActualFinal,
      divName: 'Estate TNKE'
    };
  }

  function selectProductionMonthByIndex(idx) {
    var m = SPT_PRODUCTION_CONFIG.months[idx];
    if (m) {
      selectProductionMonth(m.fullName + ' ' + m.year);
    }
  }

  function selectProductionMonth(periodStr) {
    state.period = periodStr;
    var periodFilter = document.getElementById('periodFilter');
    if (periodFilter) {
      periodFilter.value = periodStr;
    }
    onFilterChanged();
  }

  function updateProdChartTooltip(monthIdx) {
    var m = SPT_PRODUCTION_CONFIG.months[monthIdx];
    if (!m) return;
    var elName = document.getElementById('ttMonthName');
    var elBadge = document.getElementById('ttBadge');
    var elAktual = document.getElementById('ttAktual');
    var elProyeksi = document.getElementById('ttProyeksi');
    var elPotensi = document.getElementById('ttPotensi');
    var elGap = document.getElementById('ttGap');

    var curSelMonth = getSelectedProductionMonth(state.period);
    var isSelected = (m.month === curSelMonth.month);

    if (elName) elName.textContent = m.fullName + ' ' + m.year + ' (YPH 12 Bln)';
    if (elBadge) {
      elBadge.textContent = isSelected ? 'Bulan dipilih' : 'Preview';
      elBadge.style.background = isSelected ? '#EFF6FF' : '#F1F5F9';
      elBadge.style.color = isSelected ? '#2563EB' : '#64748B';
    }

    var pSel = (window.SPT_SELECTORS && m.isActualFinal)
      ? window.SPT_SELECTORS.getProductionSelectors(state.division, m.fullName + ' ' + m.year)
      : (window.SPT_SELECTORS ? window.SPT_SELECTORS.getProductionSelectors(state.division, 'September 2026') : null);
    var sum = pSel && pSel.summary ? pSel.summary : null;

    if (sum && sum.rolling12mPotYph != null) {
      var rPot = sum.rolling12mPotYph;
      var rProj = m.isActualFinal ? sum.rolling12mProjYph : +((m.projectedTon / m.potentialTon) * rPot).toFixed(1);
      var rAct = m.isActualFinal ? sum.rolling12mYph : null;
      var rGap = (rAct != null) ? +(Math.max(0, rPot - rAct)).toFixed(1) : +(Math.max(0, rPot - rProj)).toFixed(1);

      var actPctStr = rAct != null && rPot > 0 ? formatNum((rAct / rPot) * 100, 1) + '%' : '—';
      var projPctStr = rPot > 0 ? formatNum((rProj / rPot) * 100, 1) + '%' : '—';
      var gapPctStr = rPot > 0 ? formatNum((rGap / rPot) * 100, 1) + '%' : '—';

      if (elAktual) elAktual.textContent = (m.isActualFinal && rAct != null) ? (formatNum(rAct, 1) + ' ton/ha · ' + actPctStr) : '— (Belum Final)';
      if (elProyeksi) elProyeksi.textContent = formatNum(rProj, 1) + ' ton/ha · ' + projPctStr;
      if (elPotensi) elPotensi.textContent = formatNum(rPot, 1) + ' ton/ha · 100,0%';
      if (elGap) elGap.textContent = formatNum(rGap, 1) + ' ton/ha · ' + gapPctStr;
      return;
    }

    var actPct = m.isActualFinal ? formatNum(m.actualTon / m.potentialTon * 100, 1) + '%' : '—';
    var projPct = formatNum(m.projectedTon / m.potentialTon * 100, 1) + '%';
    var gapPct = formatNum(Math.max(0, 100 - (m.projectedTon / m.potentialTon * 100)), 1) + '%';
    var gapTon = Math.max(0, m.potentialTon - m.projectedTon);

    if (elAktual) elAktual.textContent = m.isActualFinal ? (formatNum(m.actualTon, 0) + ' ton · ' + actPct) : '— (Belum Final)';
    if (elProyeksi) elProyeksi.textContent = formatNum(m.projectedTon, 0) + ' ton · ' + projPct;
    if (elPotensi) elPotensi.textContent = formatNum(m.potentialTon, 0) + ' ton · 100,0%';
    if (elGap) elGap.textContent = gapTon + ' ton · ' + gapPct;
  }

  function showProdChartTooltip(monthIdx) {
    var tooltip = document.getElementById('prodChartTooltip');
    if (!tooltip) return;
    updateProdChartTooltip(monthIdx);
    tooltip.style.display = 'block';
  }

  function hideProdChartTooltip() {
    var tooltip = document.getElementById('prodChartTooltip');
    if (tooltip) {
      tooltip.style.display = 'none';
    }
  }

  function resetProdChartTooltip() {
    hideProdChartTooltip();
  }

  function renderMonthlyProductionChart(periodStr, division) {
    var gMonths = document.getElementById('prodChartMonthsGroup');
    if (!gMonths) return;

    var curMonth = getSelectedProductionMonth(periodStr);
    var months = SPT_PRODUCTION_CONFIG.months;
    var html = '';

    var startX = 36;
    var slotW = 39.5;
    var baselineY = 126;

    months.forEach(function (m, i) {
      var slotLeft = startX + i * slotW;
      var slotCenter = slotLeft + slotW / 2;
      var isSelected = (m.month === curMonth.month);

      // Selected vertical background band
      if (isSelected) {
        html += '<rect x="' + (slotLeft + 2) + '" y="12" width="' + (slotW - 4) + '" height="114" fill="rgba(37, 99, 235, 0.06)" stroke="#3B82F6" stroke-width="1.2" stroke-dasharray="2,2" rx="3" />';
        html += '<rect x="' + (slotCenter - 22) + '" y="1" width="44" height="11" rx="2.5" fill="#2563EB" />';
        html += '<text x="' + slotCenter + '" y="9" fill="#FFFFFF" font-size="6.5" font-weight="700" text-anchor="middle">Bulan dipilih</text>';
      }

      // Actual bar
      var barW = 9.5;
      var actX = slotCenter - 10.5;
      if (m.isActualFinal && m.actualTon !== null) {
        var actPct = (m.actualTon / m.potentialTon) * 100;
        var actH = Math.min(108, actPct * 0.9);
        var actY = baselineY - actH;
        html += '<rect x="' + actX + '" y="' + actY + '" width="' + barW + '" height="' + actH + '" rx="2" fill="#2563EB" />';
      } else {
        html += '<text x="' + (actX + barW / 2) + '" y="124" fill="#94A3B8" font-size="8" text-anchor="middle" font-weight="600">—</text>';
      }

      // Proyeksi bar
      var projX = slotCenter + 1;
      var projPct = (m.projectedTon / m.potentialTon) * 100;
      var projH = Math.min(108, projPct * 0.9);
      var projY = baselineY - projH;
      html += '<rect x="' + projX + '" y="' + projY + '" width="' + barW + '" height="' + projH + '" rx="2" fill="rgba(245, 158, 11, 0.22)" stroke="#F59E0B" stroke-width="1.2" stroke-dasharray="3,2" />';

      // X-axis label
      var fillCol = isSelected ? '#1E293B' : '#64748B';
      var fontW = isSelected ? '700' : '500';
      html += '<text x="' + slotCenter + '" y="138" text-anchor="middle" font-size="8" fill="' + fillCol + '" font-weight="' + fontW + '">' + m.name + '</text>';

      // Transparent clickable & hoverable overlay hit-target
      html += '<rect x="' + slotLeft + '" y="12" width="' + slotW + '" height="126" fill="transparent" style="cursor:pointer;" onclick="window.SPT_APP.selectProductionMonthByIndex(' + i + ')" onmouseenter="window.SPT_APP.showProdChartTooltip(' + i + ')" onmouseleave="window.SPT_APP.hideProdChartTooltip()" />';
    });

    gMonths.innerHTML = html;
    hideProdChartTooltip();
  }

  function switchProdTab(tabName) {
    state.activeProdTab = tabName;
    var tabs = ['aktualProyeksi', 'perDivisi', 'gapOperasional'];
    var tabMap = {
      aktualProyeksi: { btn: 'tabProdAktualProyeksi', panel: 'prodTabAktualProyeksi' },
      perDivisi: { btn: 'tabProdPerDivisi', panel: 'prodTabPerDivisi' },
      gapOperasional: { btn: 'tabProdGapOperasional', panel: 'prodTabGapOperasional' }
    };

    tabs.forEach(function (t) {
      var btn = document.getElementById(tabMap[t].btn);
      var panel = document.getElementById(tabMap[t].panel);
      if (btn) {
        if (t === tabName) {
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');
        } else {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
        }
      }
      if (panel) {
        panel.style.display = (t === tabName) ? 'block' : 'none';
      }
    });

    if (tabName === 'perDivisi') {
      renderProdDivisionTable();
    }
  }

  function setProdDivSort(sortKey) {
    state.prodDivSort = sortKey;
    var btnBccr = document.getElementById('btnSortBccr');
    var btnProj = document.getElementById('btnSortProyeksi');
    var btnGap = document.getElementById('btnSortGap');

    if (btnBccr) btnBccr.classList.toggle('active', sortKey === 'bccr');
    if (btnProj) btnProj.classList.toggle('active', sortKey === 'proyeksi');
    if (btnGap) btnGap.classList.toggle('active', sortKey === 'gap');

    renderProdDivisionTable();
  }

  function renderProdDivisionTable() {
    var tbody = document.getElementById('prodDivisionTableBody');
    if (!tbody) return;

    var curMonth = getSelectedProductionMonth(state.period);
    var monthKey = curMonth.fullName + ' ' + curMonth.year;
    var divs = (SPT_PRODUCTION_CONFIG.divisionsMonthly[monthKey] || SPT_PRODUCTION_CONFIG.divisionsMonthly['default']).slice();

    var sortKey = state.prodDivSort || 'bccr';
    if (sortKey === 'proyeksi') {
      divs.sort(function (a, b) { return b.projPct - a.projPct; });
    } else if (sortKey === 'gap') {
      divs.sort(function (a, b) { return b.gapPct - a.gapPct; });
    } else {
      divs.sort(function (a, b) { return b.bccrPct - a.bccrPct; });
    }

    var html = '';
    divs.forEach(function (d) {
      var bccrClass = d.bccrPct >= 85 ? 'bg-green' : (d.bccrPct >= 80 ? 'bg-amber' : 'bg-red');
      var bccrColor = d.bccrPct >= 85 ? '#059669' : (d.bccrPct >= 80 ? '#D97706' : '#DC2626');
      var projColor = d.projPct >= 90 ? '#059669' : '#D97706';
      var gapColor = d.gapPct > 10 ? '#DC2626' : (d.gapPct > 5 ? '#D97706' : '#059669');

      html += '<tr style="cursor:pointer;" onclick="window.SPT_APP.selectDivisionFromTable(&quot;' + d.id + '&quot;)">';
      html += '  <td><strong>' + d.name + '</strong></td>';
      html += '  <td style="text-align:right;">' + (curMonth.isActualFinal ? d.actualTon + ' ton' : '—') + '</td>';
      html += '  <td style="text-align:right;">' + d.potentialTon + ' ton</td>';
      html += '  <td>';
      html += '    <div class="tbl-progress-cell">';
      html += '      <div class="tbl-prog-track"><div class="tbl-prog-fill ' + bccrClass + '" style="width:' + d.bccrPct + '%;"></div></div>';
      html += '      <span style="font-weight:700;color:' + bccrColor + ';">' + (curMonth.isActualFinal ? formatNum(d.bccrPct, 1) + '%' : '—') + '</span>';
      html += '    </div>';
      html += '  </td>';
      html += '  <td>';
      html += '    <div class="tbl-progress-cell">';
      html += '      <div class="tbl-prog-track"><div class="tbl-prog-fill bg-teal" style="width:' + d.projPct + '%;"></div></div>';
      html += '      <span style="font-weight:700;color:' + projColor + ';">' + formatNum(d.projPct, 1) + '%</span>';
      html += '    </div>';
      html += '  </td>';
      html += '  <td style="text-align:right;font-weight:700;color:' + gapColor + ';">' + formatNum(d.gapPct, 1) + '%</td>';
      html += '</tr>';
    });

    tbody.innerHTML = html;

    // Update Tab 2 Footers
    var footAktual = document.getElementById('prodDivFootAktual');
    var footPotensi = document.getElementById('prodDivFootPotensi');
    var footBccrVal = document.getElementById('prodDivFootBccrVal');
    var footBccrBar = document.getElementById('prodDivFootBccrBar');
    var footProjVal = document.getElementById('prodDivFootProjVal');
    var footProjBar = document.getElementById('prodDivFootProjBar');
    var footGapVal = document.getElementById('prodDivFootGapVal');

    var stats = getProductionStats('all', state.period);
    if (footAktual) footAktual.textContent = stats.actualTonText;
    if (footPotensi) footPotensi.textContent = stats.potentialTon + ' ton';
    if (footBccrVal) footBccrVal.textContent = stats.bccrText;
    if (footBccrBar) footBccrBar.style.width = (stats.isFinal ? (stats.actualTon / stats.potentialTon * 100) : 0) + '%';
    if (footProjVal) footProjVal.textContent = stats.proyeksiText;
    if (footProjBar) footProjBar.style.width = stats.proyeksiText;
    if (footGapVal) footGapVal.textContent = stats.gapText;
  }

  function openProdBlock(blockCode, divName) {
    divName = divName || 'DIVISI 2';
    if (typeof selectBlock === 'function') {
      selectBlock('TNKE', divName, blockCode);
    }
  }

  function populateProjConfigInputs(c) {
    if (!c) return;
    var setV = function (id, val) { var el = document.getElementById(id); if (el) el.value = String(val); };
    setV('cfgMajW', c.majorWeight);
    setV('cfgMinW', c.minorWeight);
    setV('cfgSevL', c.sevLight);
    setV('cfgSevM', c.sevModerate);
    setV('cfgSevH', c.sevHeavy);
    setV('cfgLagShort', c.lagShortTerm);
    setV('cfgLagLong', c.lagLongTerm);
    setV('cfgLagVLong', c.lagVeryLongTerm);
    setV('cfgRampM', c.rampUpMonths);
    setV('cfgMaxRec', c.maxGapRecoveryPct);
  }

  function openProjConfigModal() {
    var m = document.getElementById('prodProjConfigModal');
    if (!m) return;
    if (window.SPT_SELECTORS && window.SPT_SELECTORS.getProjectionConfig) {
      populateProjConfigInputs(window.SPT_SELECTORS.getProjectionConfig());
    }
    m.style.display = 'flex';
  }

  function closeProjConfigModal() {
    var m = document.getElementById('prodProjConfigModal');
    if (m) m.style.display = 'none';
  }

  function toggleProjConfigPanel() {
    var m = document.getElementById('prodProjConfigModal');
    if (!m) return;
    if (m.style.display === 'flex') closeProjConfigModal();
    else openProjConfigModal();
  }

  function openProjInfoModal() {
    var m = document.getElementById('prodProjInfoModal');
    var box = document.getElementById('prodProjInfoContent');
    if (!m || !box) return;
    var c = (window.SPT_SELECTORS && window.SPT_SELECTORS.getProjectionConfig)
      ? window.SPT_SELECTORS.getProjectionConfig()
      : { majorWeight: 4.5, minorWeight: 0, sevLight: 1, sevModerate: 1.5, sevHeavy: 2, lagShortTerm: 1, lagLongTerm: 6, lagVeryLongTerm: 24, rampUpMonths: 12, maxGapRecoveryPct: 100 };
    box.innerHTML =
      '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px 12px;">' +
        '<strong>1. Basis Aktual &amp; Gap Blok</strong><br>' +
        'YPH Aktual tetap murni (tidak diubah oleh Tindak Lanjut). Gap per blok dihitung dari:<br>' +
        '<code style="background:#E2E8F0;padding:1px 5px;border-radius:4px;font-size:11px;">Gap Blok = max(0, Potensi - Aktual) &times; (' + c.maxGapRecoveryPct + '% batas recovery)</code>' +
      '</div>' +
      '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px 12px;">' +
        '<strong>2. Skor Problem (mengikuti sheet Problem_Input)</strong><br>' +
        'Setiap problem diberi bobot <em>Severity</em> + <em>Sensitivity Score</em>:<br>' +
        '&bull; Ringan (L): <strong>' + formatNum(c.sevLight, 1) + '</strong> &middot; Sedang (M): <strong>' + formatNum(c.sevModerate, 1) + '</strong> &middot; Berat (H): <strong>' + formatNum(c.sevHeavy, 1) + '</strong><br>' +
        '&bull; Sensitivity Major: <strong>+' + formatNum(c.majorWeight, 1) + '</strong> &middot; Minor: <strong>+' + formatNum(c.minorWeight, 1) + '</strong><br>' +
        '<code style="background:#E2E8F0;padding:1px 5px;border-radius:4px;font-size:11px;">Skor Problem = (V&times;L + W&times;M + X&times;H) + Sensitivity</code>' +
      '</div>' +
      '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px 12px;">' +
        '<strong>3. Distribusi Kontribusi Gap &amp; Progress Tindak Lanjut</strong><br>' +
        '<code style="background:#E2E8F0;padding:1px 5px;border-radius:4px;font-size:11px;">Achieved = (Skor Problem / Total Skor Blok) &times; Gap Blok &times; Progress AP%</code>' +
      '</div>' +
      '<div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:8px;padding:10px 12px;color:#065F46;">' +
        '<strong>4. Jeda Timeframe + Ramp-Up Linear (&divide; ' + c.rampUpMonths + ' bulan)</strong><br>' +
        '&bull; <strong>Short Term</strong>: jeda <strong>' + c.lagShortTerm + ' bulan</strong> (dampak cepat, mis. akses/panen/pruning)<br>' +
        '&bull; <strong>Long Term</strong>: jeda <strong>' + c.lagLongTerm + ' bulan</strong> (pemulihan menengah, mis. gulma gawangan)<br>' +
        '&bull; <strong>Very Long Term</strong>: jeda <strong>' + c.lagVeryLongTerm + ' bulan</strong> (pemulihan biologis/jangka panjang, mis. hara, HPT, sisipan)<br>' +
        'Setelah melewati jeda, dampak tidak langsung 100%, melainkan naik bertahap linear selama <strong>' + c.rampUpMonths + ' bulan</strong>:<br>' +
        '<code style="background:#D1FAE5;padding:1px 5px;border-radius:4px;font-size:11px;">ramp(m) = (m &le; lag) ? 0 : min(1, (m - lag) / ' + c.rampUpMonths + ')</code>' +
      '</div>' +
      (function () {
        var cats = (window.SPT_SELECTORS && window.SPT_SELECTORS.getMasterCategories) ? window.SPT_SELECTORS.getMasterCategories() : [];
        if (!cats.length) return '';
        var rows = cats.map(function (cat, idx) {
          var isMaj = String(cat.sensitivity || '').toLowerCase() === 'major';
          var tfStr = String(cat.timeframe || '');
          var tfBadge = tfStr.toLowerCase().indexOf('short') >= 0
            ? 'background:#ECFDF5;color:#047857;'
            : (tfStr.toLowerCase().indexOf('very') >= 0 ? 'background:#FEF2F2;color:#B91C1C;' : 'background:#FEF3C7;color:#B45309;');
          var sensBadge = isMaj ? 'background:#FEE2E2;color:#991B1B;' : 'background:#F1F5F9;color:#475569;';
          return '<tr style="border-bottom:1px solid #F1F5F9;">' +
            '<td style="padding:5px 6px;color:#64748B;text-align:center;">' + (idx + 1) + '</td>' +
            '<td style="padding:5px 6px;font-weight:600;color:#0F172A;">' + cat.name + '</td>' +
            '<td style="padding:5px 6px;"><span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;white-space:nowrap;' + tfBadge + '">' + tfStr + '</span></td>' +
            '<td style="padding:5px 6px;"><span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;white-space:nowrap;' + sensBadge + '">' + cat.sensitivity + '</span></td>' +
            '<td style="padding:5px 6px;color:#334155;text-align:center;">' + cat.unit + '</td>' +
          '</tr>';
        }).join('');
        return '<div style="border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">' +
          '<div style="background:#F8FAFC;padding:7px 10px;border-bottom:1px solid #E2E8F0;font-weight:700;color:#0F172A;font-size:11.5px;">5. Klasifikasi 16 Kategori Problem Resmi (Master)</div>' +
          '<div style="max-height:240px;overflow-y:auto;">' +
            '<table style="width:100%;border-collapse:collapse;font-size:11px;">' +
              '<thead style="position:sticky;top:0;background:#F1F5F9;color:#475569;font-size:10px;text-transform:uppercase;">' +
                '<tr><th style="padding:5px 6px;text-align:center;width:30px;">No</th><th style="padding:5px 6px;text-align:left;">Problem Category</th><th style="padding:5px 6px;text-align:left;">Timeframe</th><th style="padding:5px 6px;text-align:left;">Sensitivity</th><th style="padding:5px 6px;text-align:center;">Unit</th></tr>' +
              '</thead>' +
              '<tbody>' + rows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>';
      })() +
      '<div style="font-size:10.5px;color:#64748B;"><em>Catatan: Angka ini merupakan simulasi/mockup interaktif. Semua bobot &amp; jeda dapat disesuaikan lewat tombol <strong>&#9881; Parameter</strong>.</em></div>';
    m.style.display = 'flex';
  }

  function closeProjInfoModal() {
    var m = document.getElementById('prodProjInfoModal');
    if (m) m.style.display = 'none';
  }

  function applyProjConfig() {
    if (!window.SPT_SELECTORS || !window.SPT_SELECTORS.saveProjectionConfig) return;
    var getV = function (id) { var el = document.getElementById(id); return el ? Number(el.value) : null; };
    window.SPT_SELECTORS.saveProjectionConfig({
      majorWeight: getV('cfgMajW'),
      minorWeight: getV('cfgMinW'),
      sevLight: getV('cfgSevL'),
      sevModerate: getV('cfgSevM'),
      sevHeavy: getV('cfgSevH'),
      lagShortTerm: getV('cfgLagShort'),
      lagLongTerm: getV('cfgLagLong'),
      lagVeryLongTerm: getV('cfgLagVLong'),
      rampUpMonths: getV('cfgRampM'),
      maxGapRecoveryPct: getV('cfgMaxRec')
    });
    renderActionPlanProjectionBridge();
    closeProjConfigModal();
  }

  function resetProjConfig() {
    if (!window.SPT_SELECTORS || !window.SPT_SELECTORS.resetProjectionConfig) return;
    var c = window.SPT_SELECTORS.resetProjectionConfig();
    populateProjConfigInputs(c);
    renderActionPlanProjectionBridge();
  }

  function renderActionPlanProjectionBridge() {
    var body = document.getElementById('prodProjBridgeBody');
    if (!body || !window.SPT_SELECTORS || !window.SPT_SELECTORS.getActionPlanProjectionSelectors) return;
    var proj = window.SPT_SELECTORS.getActionPlanProjectionSelectors(state.division || 'all', state.period || 'September 2026');
    if (!proj) return;

    var minY = Math.max(0, Math.floor(proj.baselineActualYph - 1));
    var maxY = Math.ceil(Math.max(proj.potentialYph + 0.5, proj.proj36mYph + 0.5));
    var X = function (m) { return 42 + (m / 36) * 440; };
    var Y = function (v) { return 148 - ((v - minY) / Math.max(1, maxY - minY)) * 124; };
    var pts = proj.curve.map(function (c) { return X(c.monthOffset).toFixed(1) + ',' + Y(c.projYph).toFixed(1); }).join(' ');
    var xTicks = [0, 6, 12, 18, 24, 30, 36];

    var svg = '<svg viewBox="0 0 500 172" style="width:100%;height:172px;display:block;">' +
      [0, 0.25, 0.5, 0.75, 1].map(function (q) {
        var val = minY + (maxY - minY) * q;
        var y = Y(val).toFixed(1);
        return '<line x1="38" x2="486" y1="' + y + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1"/>' +
               '<text x="33" y="' + (Number(y) + 3) + '" text-anchor="end" fill="#64748B" font-size="9">' + formatNum(val, 1) + '</text>';
      }).join('') +
      '<line x1="38" x2="486" y1="' + Y(proj.potentialYph).toFixed(1) + '" y2="' + Y(proj.potentialYph).toFixed(1) + '" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="4,4"/>' +
      '<line x1="38" x2="486" y1="' + Y(proj.baselineActualYph).toFixed(1) + '" y2="' + Y(proj.baselineActualYph).toFixed(1) + '" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="3,3"/>' +
      '<polyline points="' + pts + '" fill="none" stroke="#059669" stroke-width="2.6" stroke-linejoin="round"/>' +
      xTicks.map(function (m) {
        var c = proj.curve[m];
        return '<circle cx="' + X(m).toFixed(1) + '" cy="' + Y(c.projYph).toFixed(1) + '" r="3.5" fill="#059669" stroke="#FFFFFF" stroke-width="1.2">' +
          '<title>' + c.label + ': ' + formatNum(c.projYph, 2) + ' ton/Ha (+' + formatNum(c.recoveryYph, 2) + ' dari Tindak Lanjut)</title></circle>' +
          '<text x="' + X(m).toFixed(1) + '" y="164" text-anchor="middle" fill="#64748B" font-size="9.5">' + (m === 0 ? 'Bln 0' : '+' + m) + '</text>';
      }).join('') +
      '<text x="484" y="' + (Y(proj.potentialYph) - 4).toFixed(1) + '" text-anchor="end" fill="#64748B" font-size="8.5" font-weight="600">Potensi ' + formatNum(proj.potentialYph, 2) + '</text>' +
    '</svg>';

    var topHtml = (proj.topCategories || []).map(function (c) {
      return '<div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;padding:3px 0;border-bottom:1px solid #F1F5F9;">' +
        '<span style="min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><strong>' + c.name + '</strong> <small style="color:#64748B;">(' + c.sensitivity + ' · ' + c.lagMonths + ' bln · ' + formatNum(c.avgProgressPct, 0) + '%)</small></span>' +
        '<strong style="color:#059669;white-space:nowrap;margin-left:6px;">+' + formatNum(c.fullRecoveryYph, 2) + ' t/ha</strong>' +
      '</div>';
    }).join('');

    body.innerHTML =
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:8px;">' +
        '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;padding:6px 8px;"><small style="color:#64748B;font-size:10px;">Aktual Baseline (Tetap)</small><div style="font-size:15px;font-weight:800;color:#0F172A;">' + formatNum(proj.baselineActualYph, 2) + ' <small style="font-weight:500;">t/ha</small></div></div>' +
        '<div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:6px;padding:6px 8px;"><small style="color:#047857;font-size:10px;">Proyeksi +12 Bln</small><div style="font-size:15px;font-weight:800;color:#059669;">' + formatNum(proj.proj12mYph, 2) + ' <small style="font-weight:600;">(+' + formatNum(proj.recovery12mYph, 2) + ')</small></div></div>' +
        '<div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:6px;padding:6px 8px;"><small style="color:#1D4ED8;font-size:10px;">Proyeksi +36 Bln (Penuh)</small><div style="font-size:15px;font-weight:800;color:#1E40AF;">' + formatNum(proj.proj36mYph, 2) + ' <small style="font-weight:600;">(+' + formatNum(proj.recovery36mYph, 2) + ')</small></div></div>' +
        '<div style="background:#FEF3C7;border:1px solid #FDE68A;border-radius:6px;padding:6px 8px;"><small style="color:#92400E;font-size:10px;">Kontribusi Major / Minor</small><div style="font-size:13px;font-weight:800;color:#B45309;">+' + formatNum(proj.breakdownBySensitivity.majorYph, 2) + ' / +' + formatNum(proj.breakdownBySensitivity.minorYph, 2) + '</div></div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:minmax(0,60fr) minmax(0,40fr);gap:12px;align-items:start;">' +
        '<div>' + svg + '<div style="font-size:10px;color:#64748B;margin-top:2px;">Horizon Short Term (+' + proj.config.lagShortTerm + ' bln): <strong>+' + formatNum(proj.breakdownByTimeframe.shortTermYph, 2) + '</strong> · Long (+' + proj.config.lagLongTerm + ' bln): <strong>+' + formatNum(proj.breakdownByTimeframe.longTermYph, 2) + '</strong> · Very Long (+' + proj.config.lagVeryLongTerm + ' bln): <strong>+' + formatNum(proj.breakdownByTimeframe.veryLongTermYph, 2) + ' t/ha</strong></div></div>' +
        '<div><div style="font-size:11px;font-weight:700;color:#334155;margin-bottom:4px;">Top 5 Kontributor Recovery (Tindak Lanjut)</div>' + topHtml + '</div>' +
      '</div>';
  }

  function renderProductionDashboardDetail() {
    var periodStr = state.period || 'September 2026';
    renderActionPlanProjectionBridge();
    var stats = getProductionStats(state.division, periodStr);
    var sel = getActiveDashboardSelectors();
    var prodSel = window.SPT_SELECTORS
      ? window.SPT_SELECTORS.getProductionSelectors(state.division, periodStr, sel ? sel.activeProblemsByBlock : {})
      : null;

    var elHdrDate = document.getElementById('prodHeaderDateNote');
    if (elHdrDate) {
      var r12Yph = (prodSel && prodSel.summary) ? prodSel.summary.rolling12mYph : null;
      var yph12Note = r12Yph != null
        ? (' · YPH 12 Bln: ' + formatNum(r12Yph, 1) + ' ton/ha')
        : '';
      elHdrDate.textContent = stats.monthLabel + yph12Note + ' · Proxy areaHa';
    }

    renderMonthlyProductionChart(periodStr, state.division);

    var elDivSumHdr = document.getElementById('prodDivSummaryTitle');
    if (elDivSumHdr && prodSel) {
      elDivSumHdr.innerHTML = prodSel.comparisonMode === 'block'
        ? ('Perbandingan Produksi per Blok &middot; ' + state.division.toUpperCase())
        : ('Perbandingan Produksi per Divisi &middot; ' + stats.monthLabel);
    }

    var bulletList = document.getElementById('prodBulletList');
    if (bulletList && prodSel) {
      var items = prodSel.comparisonItems || [];
      if (items.length === 0) {
        bulletList.innerHTML = '<div style="padding:18px;text-align:center;color:#94A3B8;font-size:12px;">Data produksi tidak tersedia untuk scope ini.</div>';
      } else {
        bulletList.innerHTML = items.map(function (item) {
          var actVal = item.actualPct != null ? item.actualPct : 0;
          var actTxt = item.actualPct != null ? (formatNum(item.actualPct, 1) + '%') : '—';
          var projVal = item.projPct != null ? item.projPct : 0;
          var projTxt = item.projPct != null ? (formatNum(item.projPct, 1) + '%') : '—';
          var barClass = actVal >= 85 ? 'bg-green' : (actVal >= 80 ? 'bg-amber' : 'bg-red');
          var textClass = actVal >= 85 ? 'text-green' : (actVal >= 80 ? 'text-amber' : 'text-red');
          return '<div class="prod-bullet-row">' +
            '<span class="prod-bullet-name">' + item.label + '</span>' +
            '<div class="prod-bullet-track-wrap">' +
              '<div class="prod-bullet-fill ' + barClass + '" style="width:' + Math.min(100, actVal) + '%;"></div>' +
              '<div class="prod-bullet-marker" style="left:' + Math.min(100, projVal) + '%;" title="Proyeksi: ' + projTxt + '"></div>' +
            '</div>' +
            '<div class="prod-bullet-vals">' +
              '<span class="val-act font-semibold ' + textClass + '">' + actTxt + '</span>' +
              '<span class="val-proj text-amber">' + projTxt + '</span>' +
              '<span class="val-pot text-muted">100%</span>' +
            '</div>' +
          '</div>';
        }).join('');
      }
    }

    var attTbody = document.getElementById('prodAttentionTableBody');
    if (attTbody && prodSel) {
      var attBlocks = prodSel.attentionBlocks || [];
      if (attBlocks.length === 0) {
        attTbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#94A3B8;padding:12px;">Tidak ada blok membutuhkan perhatian.</td></tr>';
      } else {
        attTbody.innerHTML = attBlocks.map(function (b) {
          var actYphTxt = b.rollingActualYph != null ? (formatNum(b.rollingActualYph, 1) + ' ton/ha') : '—';
          var projYphTxt = b.rollingProjYph != null ? (formatNum(b.rollingProjYph, 1) + ' ton/ha') : '—';
          var potYphTxt = b.rollingPotYph != null ? (formatNum(b.rollingPotYph, 1) + ' ton/ha') : '—';
          var gapYphTxt = b.rollingGapYph != null ? ('-' + formatNum(b.rollingGapYph, 1) + ' ton/ha') : '—';
          var actPctSub = b.rollingActualPct != null ? (' <span class="prod-sub-pct">(' + formatNum(b.rollingActualPct, 0) + '%)</span>') : '';
          var gapPctSub = b.rollingGapPct != null ? (' <span class="prod-sub-pct">(' + formatNum(b.rollingGapPct, 1) + '%)</span>') : '';
          var probCnt = b.activeProblems || 0;
          var probBadge = probCnt > 0
            ? ('<button type="button" class="prod-prob-pill" onclick="event.stopPropagation();window.SPT_APP.goToProblemTaggingWithFilters({ search: \'' + b.key + '\' })" title="Lihat temuan aktif pada blok ' + b.label + '">' + probCnt + ' temuan</button>')
            : '<span class="prod-prob-pill-zero">0 temuan</span>';
          var prioCls = b.priorityTier === 'P1' ? 'prod-prio-p1' : (b.priorityTier === 'P2' ? 'prod-prio-p2' : 'prod-div-pill');
          var prioBadge = b.priorityLabel ? ('<span class="' + prioCls + '">' + b.priorityLabel + '</span>') : '';
          var actPctNum = b.rollingActualPct;
          var actColor = (actPctNum == null) ? '#1E293B'
            : (actPctNum < 60 ? '#B91C1C'
              : (actPctNum < 70 ? '#C2410C'
                : (actPctNum < 80 ? '#B45309'
                  : (actPctNum < 90 ? '#3F6212'
                    : (actPctNum < 100 ? '#047857' : '#14532D')))));
          return '<tr style="cursor:pointer;" onclick="window.SPT_APP.selectBlock(&quot;TNKE&quot;, &quot;' + b.division.toUpperCase() + '&quot;, &quot;' + b.key + '&quot;)">' +
            '<td><div class="prod-blk-cell"><strong>' + b.label + '</strong><span class="prod-div-pill">' + b.division + '</span>' + prioBadge + '</div></td>' +
            '<td class="prod-num-cell" style="font-weight:700;color:' + actColor + ';">' + actYphTxt + actPctSub + '</td>' +
            '<td class="prod-num-cell" style="color:#D97706;font-weight:600;">' + projYphTxt + '</td>' +
            '<td class="prod-num-cell" style="color:#475569;">' + potYphTxt + '</td>' +
            '<td class="prod-num-cell" style="color:#DC2626;font-weight:700;">' + gapYphTxt + gapPctSub + '</td>' +
            '<td style="text-align:center;">' + probBadge + '</td>' +
          '</tr>';
        }).join('');
      }
    }
  }

  function switchProbTab(tabName) {
    if (tabName === 'prioritas') tabName = 'kategoriDivisi';
    state.activeProbTab = tabName;
    var tabs = ['kategoriDivisi', 'trenTemuan'];
    var tabMap = {
      kategoriDivisi: { btn: 'tabProbKategoriDivisi', panel: 'probTabKategoriDivisi' },
      trenTemuan: { btn: 'tabProbTrenTemuan', panel: 'probTabTrenTemuan' }
    };
    tabs.forEach(function (t) {
      var btn = document.getElementById(tabMap[t].btn);
      var panel = document.getElementById(tabMap[t].panel);
      if (btn) {
        if (t === tabName) btn.classList.add('active');
        else btn.classList.remove('active');
      }
      if (panel) {
        panel.style.display = (t === tabName) ? 'block' : 'none';
      }
    });

    if (tabName === 'trenTemuan') {
      renderProblemTrendView();
    } else {
      renderProblemDashboardDetail();
    }
  }

  function normalizeProblemCatKey(name) {
    var s = String(name || '').toLowerCase().trim();
    if (s === 'areal banjir' || s === 'areal banjir / tergenang') return 'areal banjir / tergenang';
    if (s === 'semak di gawangan (bambu)' || s === 'semak gawangan bambu') return 'semak gawangan bambu';
    if (s === 'semak di gawangan (pisang)' || s === 'semak gawangan pisang') return 'semak gawangan pisang';
    return s;
  }

  function getGeoJsonSeverityByCategory() {
    var result = {};
    var geo = window.TNKE_PROBLEM_TAGS_GEOJSON;
    if (!geo || !Array.isArray(geo.features)) return result;

    var filters = (typeof getActiveDashboardFilters === 'function') ? getActiveDashboardFilters() : {};
    var activeDiv = filters && filters.divisi && filters.divisi !== 'ALL' ? String(filters.divisi).toUpperCase().trim() : null;
    var blockDivMap = {};
    if (activeDiv && window.TNKEMaster && Array.isArray(window.TNKEMaster.ATTACHMENT_DATA)) {
      window.TNKEMaster.ATTACHMENT_DATA.forEach(function (b) {
        if (b && b.blok) blockDivMap[String(b.blok).toUpperCase().trim()] = String(b.divisi || '').toUpperCase().trim();
      });
    }

    geo.features.forEach(function (f) {
      var p = f && f.properties ? f.properties : {};
      if (activeDiv && p.blok) {
        var bDiv = blockDivMap[String(p.blok).toUpperCase().trim()];
        if (bDiv && bDiv !== activeDiv) return;
      }
      var key = normalizeProblemCatKey(p.problem_normalized || p.problem);
      if (!key) return;
      if (!result[key]) result[key] = { count: 0, ringan: 0, sedang: 0, berat: 0 };
      result[key].count += 1;
      result[key].ringan += Number(p.ringan) || 0;
      result[key].sedang += Number(p.sedang) || 0;
      result[key].berat += Number(p.berat) || 0;
    });
    return result;
  }

  function setProblemMeasurementBasis(basisKey) {
    state.problemDistributionTab = basisKey || 'tagging';
    if (basisKey && basisKey !== 'tagging') {
      state.problemMeasurementBasis = basisKey;
    }
    var btnMap = {
      tagging: 'btnBasisTagging',
      luas: 'btnBasisLuas',
      pokok: 'btnBasisPokok',
      infrastruktur: 'btnBasisInfrastruktur'
    };
    Object.keys(btnMap).forEach(function (b) {
      var btn = document.getElementById(btnMap[b]);
      if (btn) {
        if (b === state.problemDistributionTab) btn.classList.add('active');
        else btn.classList.remove('active');
      }
    });

    renderProblemRankingBars();
    if (basisKey !== 'tagging') {
      renderProblemHeatmapTable();
    }
  }

  function getProblemCategoriesByBasis(basis) {
    var result = [];
    for (var k in SPT_PROBLEM_MASTER_CONFIG) {
      if (SPT_PROBLEM_MASTER_CONFIG[k].basis === basis) {
        result.push(SPT_PROBLEM_MASTER_CONFIG[k]);
      }
    }
    return result;
  }

  function parseVolNum(volStr) {
    if (!volStr || typeof volStr !== 'string') return 0;
    var cleaned = volStr.replace(/\./g, '').replace(',', '.').replace(/[^0-9.]/g, '');
    var val = parseFloat(cleaned);
    return isNaN(val) ? 0 : val;
  }

  function renderProblemRankingBars() {
    var container = document.getElementById('probBarsContainer');
    var titleEl = document.getElementById('probRankingTitle');
    var scaleEl = document.getElementById('probScaleNote');
    var noteEl = document.getElementById('probRankingNote');
    var sevLegEl = document.getElementById('probSeverityLegend');
    if (!container) return;

    var activeTab = state.problemDistributionTab || 'tagging';
    var geoSev = getGeoJsonSeverityByCategory();

    if (activeTab === 'tagging') {
      if (sevLegEl) sevLegEl.style.display = 'none';
      container.classList.add('prob-bars-two-col');

      var sel = getActiveDashboardSelectors();
      var totalProblems = sel && sel.problems ? sel.problems.total : 0;
      var activeCats = (sel && sel.categories && Array.isArray(sel.categories.all)) ? sel.categories.all : [];
      var masterCats = (window.TNKE_SPT_PROBLEM_MASTER_16 && Array.isArray(window.TNKE_SPT_PROBLEM_MASTER_16.categories))
        ? window.TNKE_SPT_PROBLEM_MASTER_16.categories
        : [];

      var countMap = {};
      activeCats.forEach(function (c) {
        countMap[normalizeProblemCatKey(c.name)] = c;
      });

      var all16 = [];
      if (masterCats.length > 0) {
        masterCats.forEach(function (mc) {
          var cname = mc.problemCategory || mc.name;
          var key = normalizeProblemCatKey(cname);
          var matched = countMap[key];
          all16.push({
            name: cname,
            unit: mc.unit || '',
            count: matched ? matched.count : 0,
            pct: matched ? matched.pct : 0,
            color: matched ? matched.color : '#CBD5E1'
          });
        });
      } else {
        all16 = activeCats.slice();
      }
      all16.sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name); });

      var maxCount = all16.reduce(function (m, c) { return Math.max(m, c.count || 0); }, 0);

      if (titleEl) titleEl.textContent = '16 Kategori Resmi SPT (berdasarkan jumlah tagging)';
      if (scaleEl) scaleEl.textContent = 'Total: ' + totalProblems + ' tagging';
      if (noteEl) {
        noteEl.textContent = 'Menampilkan seluruh 16 kategori resmi SPT. Klik kategori untuk melihat daftar temuan di Problem Tagging.';
      }

      var tagHtml = '';
      all16.forEach(function (cat) {
        var sharePct = totalProblems > 0 ? +((cat.count / totalProblems) * 100).toFixed(1) : 0;
        var fillW = maxCount > 0 && cat.count > 0 ? Math.max(10, (cat.count / maxCount) * 100) : 0;
        var g = geoSev[normalizeProblemCatKey(cat.name)];
        var tt = cat.name + ': ' + cat.count + ' temuan (' + formatNum(sharePct, 1) + '%)';
        if (g) {
          tt += '\nMap GeoJSON (' + g.count + ' titik): Ringan ' + formatNum(g.ringan, 1) + ' ' + cat.unit +
            ' · Sedang ' + formatNum(g.sedang, 1) + ' ' + cat.unit +
            ' · Berat ' + formatNum(g.berat, 1) + ' ' + cat.unit;
        }
        var barBg = cat.count > 0 ? '#DC2626' : '#E2E8F0';
        var catEsc = cat.name.replace(/'/g, "\\'");

        tagHtml += '<div class="prob-bar-row" onclick="window.SPT_APP.goToProblemTaggingWithFilters({ category: \'' + catEsc + '\' })" title="' + tt.replace(/"/g, '&quot;') + '">';
        tagHtml += '  <span class="prob-bar-cat-name">' + cat.name + '</span>';
        tagHtml += '  <div class="prob-bar-track">';
        if (fillW > 0) {
          tagHtml += '    <div class="prob-bar-fill" style="width:' + fillW.toFixed(1) + '%;background:' + barBg + ';padding-right:4px;"></div>';
        }
        tagHtml += '    <span class="prob-bar-track-pct">' + formatNum(sharePct, 1) + '%</span>';
        tagHtml += '  </div>';
        tagHtml += '  <span class="prob-bar-vol-lbl">' + cat.count + ' tag</span>';
        tagHtml += '</div>';
      });
      container.innerHTML = tagHtml;
      return;
    }

    container.classList.remove('prob-bars-two-col');
    if (sevLegEl) sevLegEl.style.display = 'inline-flex';

    var basis = activeTab;
    var cats = getProblemCategoriesByBasis(basis);

    var titles = {
      luas: 'Proporsi masalah berbasis luas (% dari total Ha)',
      pokok: 'Proporsi masalah berbasis populasi pokok (% dari total Pkk)',
      infrastruktur: 'Proporsi masalah berbasis infrastruktur (% dari total Unit)'
    };
    var unitLabels = {
      luas: 'Ha',
      pokok: 'Pkk',
      infrastruktur: 'Unit'
    };

    var totalBasisVol = 0;
    cats.forEach(function (c) {
      totalBasisVol += parseVolNum(c.totalEstate.uniqueVol);
    });
    totalBasisVol = +totalBasisVol.toFixed(1);

    if (titleEl) titleEl.textContent = titles[basis] || titles.luas;
    if (scaleEl) scaleEl.textContent = 'Total: ' + formatNum(totalBasisVol, 1) + ' ' + (unitLabels[basis] || '') + ' (100%)';
    if (noteEl) {
      noteEl.textContent = 'Batang terbagi menurut proporsi volume Ringan, Sedang, dan Berat dari data tagging peta pada kategori yang sama.';
    }

    var html = '';
    cats.forEach(function (cat) {
      var catVol = parseVolNum(cat.totalEstate.uniqueVol);
      var sharePct = totalBasisVol > 0 ? +((catVol / totalBasisVol) * 100).toFixed(1) : 0;
      var fillW = Math.min(82, Math.max(8, sharePct));

      var g = geoSev[normalizeProblemCatKey(cat.problemCategory)];
      var sevTotal = g ? (g.ringan + g.sedang + g.berat) : 0;
      var rPct = sevTotal > 0 ? (g.ringan / sevTotal) * 100 : 0;
      var sPct = sevTotal > 0 ? (g.sedang / sevTotal) * 100 : 0;
      var bPct = sevTotal > 0 ? (g.berat / sevTotal) * 100 : 100;

      var unitTxt = cat.measurementUnit || unitLabels[basis] || '';
      var tt = cat.problemCategory + ' — Total: ' + cat.totalEstate.uniqueVol + ' (' + formatNum(sharePct, 1) + '%)';
      if (g && sevTotal > 0) {
        tt += '\nTagging Map (' + g.count + ' titik):' +
          ' Ringan ' + formatNum(g.ringan, 1) + ' ' + unitTxt + ' (' + formatNum(rPct, 0) + '%)' +
          ' · Sedang ' + formatNum(g.sedang, 1) + ' ' + unitTxt + ' (' + formatNum(sPct, 0) + '%)' +
          ' · Berat ' + formatNum(g.berat, 1) + ' ' + unitTxt + ' (' + formatNum(bPct, 0) + '%)';
      }

      var catEsc = cat.problemCategory.replace(/'/g, "\\'");
      html += '<div class="prob-bar-row" onclick="window.SPT_APP.goToProblemTaggingWithFilters({ category: \'' + catEsc + '\' })" title="' + tt.replace(/"/g, '&quot;') + '">';
      html += '  <span class="prob-bar-cat-name">' + cat.problemCategory + '</span>';
      html += '  <div class="prob-bar-track">';
      html += '    <div class="prob-bar-stacked-group" style="width:' + fillW.toFixed(1) + '%;">';
      if (sevTotal > 0) {
        if (rPct > 0) html += '<div class="prob-bar-seg" style="width:' + rPct.toFixed(1) + '%;background:#FBBF24;"></div>';
        if (sPct > 0) html += '<div class="prob-bar-seg" style="width:' + sPct.toFixed(1) + '%;background:#F97316;"></div>';
        if (bPct > 0) html += '<div class="prob-bar-seg" style="width:' + bPct.toFixed(1) + '%;background:#DC2626;"></div>';
      } else {
        html += '<div class="prob-bar-seg" style="width:100%;background:#DC2626;"></div>';
      }
      html += '    </div>';
      html += '    <span class="prob-bar-track-pct">' + formatNum(sharePct, 1) + '%</span>';
      html += '  </div>';
      html += '  <span class="prob-bar-vol-lbl">' + cat.totalEstate.uniqueVol + '</span>';
      html += '</div>';
    });

    container.innerHTML = html;
  }

  function calculateProblemMode(cellVolume, categoryTotal) {
    if (categoryTotal === null || categoryTotal === undefined || categoryTotal <= 0) {
      return null;
    }
    return (cellVolume / categoryTotal) * 100;
  }

  function calculateDivisionMode(cellVolume, divisionTotal) {
    if (divisionTotal === null || divisionTotal === undefined || divisionTotal <= 0) {
      return null;
    }
    return (cellVolume / divisionTotal) * 100;
  }

  function getHeatmapColor(pct, maxInGroup) {
    if (pct === null || pct === undefined || isNaN(pct) || pct <= 0) {
      return { bg: '#F8FAFC', text: '#64748B' };
    }
    // Nilai terbesar dalam arah perbandingan: merah paling kuat
    if (maxInGroup > 0 && pct >= maxInGroup - 0.05) {
      return { bg: '#DC2626', text: '#FFFFFF', isMax: true };
    }

    var ratio = maxInGroup > 0 ? (pct / maxInGroup) : 0;
    // Kontribusi tinggi: merah
    if (ratio >= 0.70 || pct >= 35.0) {
      return { bg: '#EF4444', text: '#FFFFFF' };
    }
    // Kontribusi sedang: pink
    if (ratio >= 0.45 || pct >= 20.0) {
      return { bg: '#FCA5A5', text: '#0F172A' };
    }
    // Kontribusi rendah - medium: pink muda
    if (ratio >= 0.25 || pct >= 12.0) {
      return { bg: '#FECACA', text: '#0F172A' };
    }
    // Kontribusi rendah: pink sangat muda
    return { bg: '#FEF2F2', text: '#0F172A' };
  }

  function setProblemHeatmapMode(mode) {
    if (mode !== 'problem' && mode !== 'division') mode = 'problem';
    state.problemHeatmapMode = mode;
    renderProblemHeatmapTable();
  }

  function renderProblemHeatmapTable() {
    var table = document.getElementById('probHeatmapTable');
    var thead = document.getElementById('probHeatmapTableHead');
    var tbody = document.getElementById('probHeatmapTableBody');
    var unitNote = document.getElementById('probHeatmapUnitNote');
    var bottomNote = document.getElementById('probHeatmapNote');
    var btnProblem = document.getElementById('btnModeProblem');
    var btnDivision = document.getElementById('btnModeDivision');
    if (!tbody) return;

    var basis = state.problemMeasurementBasis || 'luas';
    var cats = getProblemCategoriesByBasis(basis);
    var allEstateDivisions = ['DIVISI 1', 'DIVISI 2', 'DIVISI 3', 'DIVISI 5', 'DIVISI 6'];
    var divisions = allEstateDivisions;

    // Check availability of modes
    var numDivisions = divisions.length;
    var numCategories = cats.length;
    var canProblemMode = numDivisions >= 2;
    var canDivisionMode = numCategories >= 2;

    // Mode fallback if active mode is disabled
    var activeMode = state.problemHeatmapMode || 'problem';
    if (!canProblemMode && activeMode === 'problem' && canDivisionMode) {
      activeMode = 'division';
    } else if (!canDivisionMode && activeMode === 'division' && canProblemMode) {
      activeMode = 'problem';
    }

    // Update toggle buttons accessibility & state
    if (btnProblem) {
      if (!canProblemMode) {
        btnProblem.disabled = true;
        btnProblem.setAttribute('aria-pressed', 'false');
        btnProblem.classList.remove('active');
        btnProblem.title = 'Mode Per Permasalahan membutuhkan minimal dua divisi untuk dibandingkan.';
      } else {
        btnProblem.disabled = false;
        btnProblem.title = 'Mode Per Permasalahan: persentase dihitung dari total volume kategori se-estate (horizontal per baris)';
        if (activeMode === 'problem') {
          btnProblem.classList.add('active');
          btnProblem.setAttribute('aria-pressed', 'true');
        } else {
          btnProblem.classList.remove('active');
          btnProblem.setAttribute('aria-pressed', 'false');
        }
      }
    }

    if (btnDivision) {
      if (!canDivisionMode) {
        btnDivision.disabled = true;
        btnDivision.setAttribute('aria-pressed', 'false');
        btnDivision.classList.remove('active');
        btnDivision.title = 'Mode Per Divisi membutuhkan minimal dua kategori dengan satuan yang sama.';
      } else {
        btnDivision.disabled = false;
        btnDivision.title = 'Mode Per Divisi: persentase dihitung dari total volume seluruh kategori pada masing-masing divisi (vertikal per kolom)';
        if (activeMode === 'division') {
          btnDivision.classList.add('active');
          btnDivision.setAttribute('aria-pressed', 'true');
        } else {
          btnDivision.classList.remove('active');
          btnDivision.setAttribute('aria-pressed', 'false');
        }
      }
    }

    // If only 1 division and 1 category: both modes disabled
    var bothDisabled = (!canProblemMode && !canDivisionMode);

    // Apply orientation class on table
    if (table) {
      table.className = 'prob-heatmap-table ' + (activeMode === 'division' ? 'mode-division' : 'mode-problem');
    }

    // Helper text & bottom note updates
    if (unitNote) {
      if (activeMode === 'division') {
        unitNote.textContent = '% komposisi masalah dalam masing-masing divisi.';
      } else {
        unitNote.textContent = '% kontribusi masing-masing divisi terhadap total volume kategori se-estate.';
      }
    }
    if (bottomNote) {
      if (activeMode === 'division') {
        bottomNote.textContent = 'Mode Per Divisi: persentase dihitung dari total volume seluruh kategori masalah pada masing-masing divisi. Setiap kolom = 100%.';
      } else {
        bottomNote.textContent = 'Mode Per Permasalahan: persentase dihitung dari total volume kategori yang sama pada seluruh divisi. Setiap baris = 100%.';
      }
    }

    // Aggregations: build matrix
    var categoryTotals = {};
    var divisionTotals = {};
    var matrix = {};

    divisions.forEach(function (d) { divisionTotals[d] = 0; });

    cats.forEach(function (cat) {
      categoryTotals[cat.id] = 0;
      matrix[cat.id] = {};

      divisions.forEach(function (divName) {
        var dInfo = (cat.divisions && cat.divisions[divName]) || { uniqueVol: '0', exposurePct: 0.0, taggingCount: 0, open: 0, inProgress: 0, closed: 0 };
        var rawVol = dInfo.uniqueVol || '0';
        var numVol = parseVolNum(rawVol);

        if (cat.basis === 'panjang') {
          if (rawVol.indexOf('km') >= 0) {
            numVol = numVol;
          } else if (rawVol.indexOf('m') >= 0) {
            numVol = +(numVol / 1000).toFixed(3);
          }
        }

        matrix[cat.id][divName] = {
          rawVol: rawVol,
          numVol: numVol,
          dInfo: dInfo
        };

        categoryTotals[cat.id] += numVol;
        divisionTotals[divName] += numVol;
      });

      categoryTotals[cat.id] = +categoryTotals[cat.id].toFixed(3);
    });

    divisions.forEach(function (d) {
      divisionTotals[d] = +divisionTotals[d].toFixed(3);
    });

    function formatUnitVol(num, b) {
      if (b === 'luas') return formatNum(num, 1) + ' ha';
      if (b === 'panjang') return formatNum(num, 2) + ' km';
      if (b === 'pokok') return Math.round(num).toLocaleString('id-ID') + ' pkk';
      return Math.round(num) + ' unit';
    }

    // Render THEAD
    if (thead) {
      var thHtml = '<tr>';
      thHtml += '  <th style="text-align:left;width:130px;">Kategori</th>';
      divisions.forEach(function (divName) {
        var shortName = divName.replace('DIVISI ', 'Div ');
        thHtml += '  <th style="text-align:center;">';
        thHtml += '    <span class="hm-div-name">' + shortName + '</span>';
        if (activeMode === 'division') {
          var divTotalFormatted = formatUnitVol(divisionTotals[divName], basis);
          thHtml += '    <span class="hm-div-total">' + divTotalFormatted + '</span>';
        }
        thHtml += '  </th>';
      });
      thHtml += '</tr>';
      thead.innerHTML = thHtml;
    }

    // Calculate percentages & find max for heatmap color
    var rowMaxPct = {};
    var colMaxPct = {};
    divisions.forEach(function (d) { colMaxPct[d] = 0; });

    cats.forEach(function (cat) {
      rowMaxPct[cat.id] = 0;
      var catTot = categoryTotals[cat.id];

      divisions.forEach(function (divName) {
        var cell = matrix[cat.id][divName];
        var divTot = divisionTotals[divName];

        if (bothDisabled) {
          cell.pct = null;
        } else if (activeMode === 'division') {
          cell.pct = calculateDivisionMode(cell.numVol, divTot);
          if (cell.pct !== null) {
            colMaxPct[divName] = Math.max(colMaxPct[divName], cell.pct);
          }
        } else {
          // problem mode
          cell.pct = calculateProblemMode(cell.numVol, catTot);
          if (cell.pct !== null) {
            rowMaxPct[cat.id] = Math.max(rowMaxPct[cat.id], cell.pct);
          }
        }
      });
    });

    // Render TBODY
    var tbodyHtml = '';
    cats.forEach(function (cat) {
      tbodyHtml += '<tr>';
      var catTotalDisplay = cat.totalEstate && cat.totalEstate.uniqueVol ? cat.totalEstate.uniqueVol : formatUnitVol(categoryTotals[cat.id], basis);
      tbodyHtml += '  <td class="cell-cat-name" onclick="window.SPT_APP.goToProblemTaggingWithFilters({ category: \'' + cat.problemCategory + '\' })" title="Filter seluruh ' + cat.problemCategory + ' (Total se-estate: ' + catTotalDisplay + ')">' + cat.problemCategory + '</td>';

      divisions.forEach(function (divName) {
        var cell = matrix[cat.id][divName];
        var pct = cell.pct;
        var maxInGroup = (activeMode === 'division') ? colMaxPct[divName] : rowMaxPct[cat.id];
        var colorInfo = getHeatmapColor(pct, maxInGroup);

        var pctStr = '—';
        if (pct !== null) {
          pctStr = formatNum(pct, 1) + '%';
        }

        var denomVal = (activeMode === 'division') ? divisionTotals[divName] : categoryTotals[cat.id];

        tbodyHtml += '  <td style="background:' + colorInfo.bg + ';color:' + colorInfo.text + ';" ' +
          'onmouseenter="window.SPT_APP.showProblemHeatmapTooltip(event, \'' + cat.id + '\', \'' + divName + '\', \'' + cell.rawVol + '\', ' + (pct !== null ? pct : 'null') + ', \'' + activeMode + '\', ' + denomVal + ')" ' +
          'onmousemove="window.SPT_APP.moveProblemHeatmapTooltip(event)" ' +
          'onmouseleave="window.SPT_APP.hideProblemHeatmapTooltip()" ' +
          'onclick="window.SPT_APP.goToProblemTaggingWithFilters({ category: \'' + cat.problemCategory + '\', division: \'' + divName + '\' })" ' +
          'title="Klik untuk lihat temuan ' + cat.problemCategory + ' di ' + divName + '">';
        tbodyHtml += '    <strong class="hm-vol">' + cell.rawVol + '</strong>';
        tbodyHtml += '    <span class="hm-pct">' + pctStr + '</span>';
        tbodyHtml += '  </td>';
      });

      tbodyHtml += '</tr>';
    });

    tbody.innerHTML = tbodyHtml;
  }

  function showProblemHeatmapTooltip(e, catId, divName, rawVol, pct, mode, denomVal) {
    var tt = document.getElementById('probHeatmapTooltip');
    var cat = SPT_PROBLEM_MASTER_CONFIG[catId];
    if (!tt || !cat) return;

    mode = mode || state.problemHeatmapMode || 'problem';
    var dInfo = (cat.divisions && cat.divisions[divName]) || { uniqueVol: rawVol || '0', exposurePct: 0.0, taggingCount: 0, open: 0, inProgress: 0, closed: 0 };
    if (!rawVol) rawVol = dInfo.uniqueVol;

    var basisNames = {
      luas: 'Luas',
      panjang: 'Panjang',
      pokok: 'Pokok',
      infrastruktur: 'Infrastruktur'
    };
    var basisLabel = basisNames[cat.basis] || 'Luas';

    function formatDenom(val, b) {
      if (val === null || val === undefined || isNaN(val)) return '—';
      if (b === 'luas') return formatNum(val, 1) + ' ha';
      if (b === 'panjang') return formatNum(val, 2) + ' km';
      if (b === 'pokok') return Math.round(val).toLocaleString('id-ID') + ' pkk';
      return Math.round(val) + ' unit';
    }

    var html = '<div class="tt-title">' + cat.problemCategory + '</div>';
    html += '<div class="tt-div">' + divName + '</div>';
    html += '<div class="tt-row"><span class="tt-lbl">Volume unik:</span><span class="tt-val" style="font-weight:700;">' + rawVol + '</span></div>';
    html += '<div class="tt-row"><span class="tt-lbl">Basis:</span><span class="tt-val">' + basisLabel + '</span></div>';
    html += '<div class="tt-row" style="margin-bottom:6px;padding-bottom:5px;border-bottom:1px solid rgba(255,255,255,0.12);"><span class="tt-lbl">Jumlah tagging:</span><span class="tt-val">' + dInfo.taggingCount + '</span></div>';

    if (mode === 'division') {
      html += '<div class="tt-section-lbl" style="font-size:9.5px;text-transform:uppercase;letter-spacing:0.4px;color:#93C5FD;font-weight:700;margin-bottom:3px;">Mode Per Divisi</div>';
      var denomFormatted = formatDenom(denomVal, cat.basis);
      html += '<div class="tt-row"><span class="tt-lbl">Total masalah ' + divName + ':</span><span class="tt-val">' + denomFormatted + '</span></div>';
      if (pct === null || denomVal <= 0) {
        html += '<div class="tt-row"><span class="tt-lbl">Keterangan:</span><span class="tt-val" style="color:#CBD5E1;">Belum ada volume masalah pada scope ini.</span></div>';
      } else {
        html += '<div class="tt-row"><span class="tt-lbl">Kontribusi:</span><span class="tt-val" style="color:#FCA5A5;font-weight:700;">' + formatNum(pct, 1) + '%</span></div>';
      }
    } else {
      html += '<div class="tt-section-lbl" style="font-size:9.5px;text-transform:uppercase;letter-spacing:0.4px;color:#FCA5A5;font-weight:700;margin-bottom:3px;">Mode Per Permasalahan</div>';
      var catTotalDisplay = cat.totalEstate && cat.totalEstate.uniqueVol ? cat.totalEstate.uniqueVol : formatDenom(denomVal, cat.basis);
      html += '<div class="tt-row"><span class="tt-lbl">Total ' + cat.problemCategory + ' se-estate:</span><span class="tt-val">' + catTotalDisplay + '</span></div>';
      if (pct === null || denomVal <= 0) {
        html += '<div class="tt-row"><span class="tt-lbl">Keterangan:</span><span class="tt-val" style="color:#CBD5E1;">Belum ada volume masalah pada scope ini.</span></div>';
      } else {
        html += '<div class="tt-row"><span class="tt-lbl">Kontribusi ' + divName + ':</span><span class="tt-val" style="color:#FCA5A5;font-weight:700;">' + formatNum(pct, 1) + '%</span></div>';
      }
    }

    tt.innerHTML = html;
    tt.style.display = 'block';
    moveProblemHeatmapTooltip(e);
  }

  function moveProblemHeatmapTooltip(e) {
    var tt = document.getElementById('probHeatmapTooltip');
    if (!tt || tt.style.display === 'none') return;
    var x = e.clientX + 14;
    var y = e.clientY + 14;
    if (x + 270 > window.innerWidth) x = e.clientX - 280;
    if (y + 175 > window.innerHeight) y = e.clientY - 185;
    tt.style.left = x + 'px';
    tt.style.top = y + 'px';
  }

  function hideProblemHeatmapTooltip() {
    var tt = document.getElementById('probHeatmapTooltip');
    if (tt) tt.style.display = 'none';
  }

  function renderProblemTrendView() {
    var box = document.getElementById('probTrendChartBox');
    if (!box) return;

    // SVG Weekly Trend Line Chart
    var w = 820;
    var h = 260;
    var padL = 40;
    var padR = 20;
    var padT = 30;
    var padB = 40;

    var weeks = [
      { name: 'Minggu 1', date: '01–07 Sep', open: 3, prog: 2, done: 1 },
      { name: 'Minggu 2', date: '08–14 Sep', open: 2, prog: 3, done: 2 },
      { name: 'Minggu 3', date: '15–21 Sep', open: 4, prog: 2, done: 3 },
      { name: 'Minggu 4', date: '22–30 Sep', open: 2, prog: 2, done: 3 }
    ];

    var chartW = w - padL - padR;
    var chartH = h - padT - padB;
    var maxVal = 6;

    var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:100%;font-family:Inter,sans-serif;">';

    // Grid lines
    for (var g = 0; g <= maxVal; g += 2) {
      var gy = padT + chartH - (g / maxVal) * chartH;
      svg += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (w - padR) + '" y2="' + gy + '" stroke="#F1F5F9" stroke-width="1"/>';
      svg += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" fill="#94A3B8" font-size="10" text-anchor="end">' + g + '</text>';
    }

    // Stacked Bars or Grouped Bars
    var stepW = chartW / weeks.length;
    var barW = 20;

    weeks.forEach(function (wk, idx) {
      var cx = padL + idx * stepW + stepW / 2;

      // Open (Red)
      var hOpen = (wk.open / maxVal) * chartH;
      var yOpen = padT + chartH - hOpen;
      svg += '<rect x="' + (cx - barW * 1.6) + '" y="' + yOpen + '" width="' + barW + '" height="' + hOpen + '" rx="3" fill="#DC2626"/>';
      svg += '<text x="' + (cx - barW * 1.6 + barW / 2) + '" y="' + (yOpen - 4) + '" font-size="10" font-weight="700" fill="#DC2626" text-anchor="middle">' + wk.open + '</text>';

      // In Progress (Orange)
      var hProg = (wk.prog / maxVal) * chartH;
      var yProg = padT + chartH - hProg;
      svg += '<rect x="' + (cx - barW * 0.5) + '" y="' + yProg + '" width="' + barW + '" height="' + hProg + '" rx="3" fill="#F59E0B"/>';
      svg += '<text x="' + (cx - barW * 0.5 + barW / 2) + '" y="' + (yProg - 4) + '" font-size="10" font-weight="700" fill="#F59E0B" text-anchor="middle">' + wk.prog + '</text>';

      // Selesai (Green)
      var hDone = (wk.done / maxVal) * chartH;
      var yDone = padT + chartH - hDone;
      svg += '<rect x="' + (cx + barW * 0.6) + '" y="' + yDone + '" width="' + barW + '" height="' + hDone + '" rx="3" fill="#16A34A"/>';
      svg += '<text x="' + (cx + barW * 0.6 + barW / 2) + '" y="' + (yDone - 4) + '" font-size="10" font-weight="700" fill="#16A34A" text-anchor="middle">' + wk.done + '</text>';

      // X Label
      svg += '<text x="' + cx + '" y="' + (h - padB + 16) + '" font-size="11" font-weight="700" fill="#1E293B" text-anchor="middle">' + wk.name + '</text>';
      svg += '<text x="' + cx + '" y="' + (h - padB + 30) + '" font-size="9.5" fill="#64748B" text-anchor="middle">' + wk.date + '</text>';
    });

    svg += '</svg>';
    box.innerHTML = svg;
  }

  function renderProblemPriorityFullTable() {
    var tbody = document.getElementById('probPriorityFullTableBody');
    if (!tbody) return;

    var priorities = [
      {
        tier: 'P1',
        badgeClass: 'p1-badge',
        name: 'Jembatan / Box Culvert',
        criteria: 'Akses transportasi panen terputus total; risiko keselamatan & evakuasi',
        sla: '2 Hari',
        volume: '1 unit (Divisi 2)',
        actionPlan: 'Pemasangan jembatan darurat / box culvert permanen',
        categoryKey: 'jembatan'
      },
      {
        tier: 'P1',
        badgeClass: 'p1-badge',
        name: 'Areal Banjir / Tergenang',
        criteria: 'Genangan air menutupi piringan & pasar pikul; belum ada action plan',
        sla: '3 Hari',
        volume: '25,0 ha unik',
        actionPlan: 'Tanggul individual, cuci parit kolektor, continuous bund',
        categoryKey: 'areal banjir'
      },
      {
        tier: 'P2',
        badgeClass: 'p2-badge',
        name: 'Pasar Pikul Semak',
        criteria: 'Rintis tertutup gulma pekat; action plan overdue > 5 hari',
        sla: '5 Hari',
        volume: '1,2 km (Divisi 2)',
        actionPlan: 'Semprot pasar pikul borongan / chemist intensif',
        categoryKey: 'pasar pikul semak'
      },
      {
        tier: 'P2',
        badgeClass: 'p2-badge',
        name: 'Gorong-gorong Amblas',
        criteria: 'Drainase tersumbat, aliran air meluap ke badan jalan panen',
        sla: '4 Hari',
        volume: '3 unit (Div 1, 2, 3)',
        actionPlan: 'Pembersihan sedimentasi & pemasangan gorong-gorong baru',
        categoryKey: 'gorong-gorong'
      },
      {
        tier: 'P2',
        badgeClass: 'p2-badge',
        name: 'Titi Panen Kurang / Rusak',
        criteria: 'Pemanen memutar rute; penurunan output tonase per HK',
        sla: '5 Hari',
        volume: '14 unit (Estate TNKE)',
        actionPlan: 'Penambahan titi panen kayu ulin / beton',
        categoryKey: 'titi panen'
      },
      {
        tier: 'P3',
        badgeClass: 'p3-badge',
        name: 'Underpruning',
        criteria: 'Pelepah sengkleh dan buah terjepit; mengganggu efisiensi panen',
        sla: '10 Hari',
        volume: '12.450 pokok',
        actionPlan: 'Penambahan HK pruning / borongan bertahap',
        categoryKey: 'underpruning'
      },
      {
        tier: 'P3',
        badgeClass: 'p3-badge',
        name: 'Gawangan Semak',
        criteria: 'Gulma gulma kelas B menutupi antar pokok; potensi inang hama',
        sla: '7 Hari',
        volume: '89,9 ha',
        actionPlan: 'Semprot gawangan rutin',
        categoryKey: 'gawangan semak'
      },
      {
        tier: 'P4',
        badgeClass: 'p4-badge',
        name: 'Titik Kosong & Sisipan',
        criteria: 'Populasi pokok kurang dari standar SPH; pekerjaan jangka panjang',
        sla: '30 Hari',
        volume: '4.890 pokok',
        actionPlan: 'Sensus pokok sisipan & penanaman ulang',
        categoryKey: 'titik kosong'
      }
    ];

    var html = '';
    priorities.forEach(function (p) {
      html += '<tr>';
      html += '  <td><span class="prob-p-badge ' + p.badgeClass + '">' + p.tier + '</span></td>';
      html += '  <td><strong>' + p.name + '</strong></td>';
      html += '  <td><span style="font-size:11px;color:#475569;">' + p.criteria + '</span></td>';
      html += '  <td><strong style="color:#0F172A;">' + p.sla + '</strong></td>';
      html += '  <td><span style="font-weight:700;color:#DC2626;">' + p.volume + '</span></td>';
      html += '  <td><span style="font-size:11px;color:#1E293B;">' + p.actionPlan + '</span></td>';
      html += '  <td style="text-align:center;">' +
        '<button type="button" class="btn-secondary" style="font-size:10.5px;padding:3px 8px;" ' +
        'onclick="window.SPT_APP.goToProblemTaggingWithFilters({ category: \'' + p.categoryKey + '\', priority: \'' + p.tier + '\' })">' +
        'Detail &rarr;</button></td>';
      html += '</tr>';
    });

    tbody.innerHTML = html;
  }

  function goToProblemTaggingWithFilters(opts) {
    opts = opts || {};
    switchView('tagging', true);

    // Ensure inventory or queue subtab is displayed
    var subtabAllBtn = document.querySelector('[data-subtab="subtabTaggingAll"]');
    if (subtabAllBtn) {
      subtabAllBtn.click();
    }

    if (opts.category) {
      var catSelect = document.getElementById('filterProblem');
      if (catSelect) {
        var found = false;
        for (var i = 0; i < catSelect.options.length; i++) {
          if (catSelect.options[i].text.toLowerCase().indexOf(opts.category.toLowerCase()) !== -1) {
            catSelect.selectedIndex = i;
            found = true;
            break;
          }
        }
        if (!found && catSelect.options.length > 0) {
          catSelect.value = 'all';
        }
      }
      state.problemFilterCategory = opts.category;
    }

    if (opts.division) {
      state.division = opts.division;
      state.problemFilterDivision = opts.division;
      var estSelect = document.getElementById('estateFilter');
    if (estSelect) {
      estSelect.addEventListener('change', function () {
        state.estate = estSelect.value;
        state.division = 'all';
        state.block = 'all';
        var dSel = document.getElementById('divisionFilter');
        if (dSel) dSel.value = 'all';
        populateBlockFilter();
        onFilterChanged();
      });
    }
    var divSelect = document.getElementById('divisionFilter');
      if (divSelect) divSelect.value = opts.division;
    }

    if (opts.priority) {
      var sensSelect = document.getElementById('filterSensitivity');
      if (sensSelect) {
        sensSelect.value = opts.priority === 'P1' ? 'Major' : 'all';
      }
    }

    try {
      renderActionPlanTable();
    } catch (e) {}

    showToast('Menampilkan data Problem Tagging' + (opts.category ? ' (' + opts.category + ')' : ''));
  }

  function renderSimpleDonutSvg(svgEl, slices) {
    if (!svgEl) return;
    var total = slices.reduce(function (s, x) { return s + (x.value || 0); }, 0);
    if (total <= 0) {
      svgEl.innerHTML = '<circle cx="80" cy="80" r="56" fill="none" stroke="#E2E8F0" stroke-width="22"/>';
      return;
    }
    var cx = 80, cy = 80, R = 68, r = 44;
    var cur = -Math.PI / 2;
    var html = '';
    slices.forEach(function (sl) {
      if (!sl.value || sl.value <= 0) return;
      var frac = sl.value / total;
      if (frac >= 0.9999) {
        html += '<circle cx="80" cy="80" r="56" fill="none" stroke="' + sl.color + '" stroke-width="24"><title>' + sl.label + ': ' + sl.value + ' (100%)</title></circle>';
        return;
      }
      var angle = frac * Math.PI * 2;
      var end = cur + angle;
      var x1 = cx + R * Math.cos(cur), y1 = cy + R * Math.sin(cur);
      var x2 = cx + R * Math.cos(end), y2 = cy + R * Math.sin(end);
      var ix1 = cx + r * Math.cos(end), iy1 = cy + r * Math.sin(end);
      var ix2 = cx + r * Math.cos(cur), iy2 = cy + r * Math.sin(cur);
      var large = angle > Math.PI ? 1 : 0;
      var d = 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + R + ' ' + R + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
        ' L ' + ix1.toFixed(1) + ' ' + iy1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 0 ' + ix2.toFixed(1) + ' ' + iy2.toFixed(1) + ' Z';
      html += '<path d="' + d + '" fill="' + sl.color + '" stroke="#FFFFFF" stroke-width="1.5"><title>' + (sl.tooltip || (sl.label + ': ' + sl.value + ' (' + formatNum(frac * 100, 1) + '%)')) + '</title></path>';
      cur = end;
    });
    svgEl.innerHTML = html;
  }

  function renderWeeklyLineChartSvg(svgEl, seriesList, maxVal, unitSuffix, weekLabels) {
    if (!svgEl) return;
    var labels = weekLabels || ['W1', 'W2', 'W3', 'W4'];
    var max = Math.max(1, maxVal || 1);
    var X = function (i) { return 42 + i * (296 / Math.max(1, labels.length - 1)); };
    var Y = function (v) { return 182 - (v / max) * 155; };
    var html = '';
    [0, 0.25, 0.5, 0.75, 1].forEach(function (q) {
      var val = q * max;
      var y = Y(val).toFixed(1);
      html += '<line x1="38" x2="346" y1="' + y + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1"/>';
      html += '<text x="33" y="' + (Number(y) + 3) + '" text-anchor="end" fill="#64748B" font-size="9.5">' + formatNum(val, val >= 10 ? 0 : 1) + '</text>';
    });
    seriesList.forEach(function (s) {
      var pts = s.values.map(function (v, i) { return v == null ? null : (X(i).toFixed(1) + ',' + Y(v).toFixed(1)); }).filter(Boolean);
      if (pts.length > 1) {
        html += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + s.color + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
      }
      s.values.forEach(function (v, i) {
        if (v == null) return;
        var tip = (s.tooltips && s.tooltips[i]) ? s.tooltips[i] : (s.name + ' · ' + labels[i] + ': ' + formatNum(v, 1) + (unitSuffix || ''));
        html += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="3.5" fill="' + s.color + '" stroke="#FFFFFF" stroke-width="1.2"><title>' + tip + '</title></circle>';
      });
    });
    labels.forEach(function (l, i) {
      html += '<text x="' + X(i).toFixed(1) + '" y="202" text-anchor="middle" fill="#64748B" font-size="10.5">' + l + '</text>';
    });
    svgEl.innerHTML = html;
  }

  function renderWeeklyStackedBarSvg(svgEl, weekLabels, stacksList, maxVal, unitSuffix) {
    if (!svgEl) return;
    var labels = weekLabels || ['W1', 'W2', 'W3', 'W4'];
    var max = Math.max(1, maxVal || 1);
    var X = function (i) { return 48 + i * (280 / Math.max(1, labels.length - 1)); };
    var Y = function (v) { return 182 - (v / max) * 155; };
    var html = '';
    [0, 0.25, 0.5, 0.75, 1].forEach(function (q) {
      var val = q * max;
      var y = Y(val).toFixed(1);
      html += '<line x1="38" x2="346" y1="' + y + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1"/>';
      html += '<text x="33" y="' + (Number(y) + 3) + '" text-anchor="end" fill="#64748B" font-size="9.5">' + formatNum(val, val >= 10 ? 0 : 1) + '</text>';
    });
    labels.forEach(function (l, i) {
      var base = 0;
      stacksList.forEach(function (st) {
        var v = st.values[i] || 0;
        if (v <= 0) return;
        var h = (v / max) * 155;
        var y = Y(base + v);
        base += v;
        var tip = (st.tooltips && st.tooltips[i]) ? st.tooltips[i] : (l + ' · ' + st.name + ': ' + formatNum(v, 1) + (unitSuffix || ''));
        html += '<rect x="' + (X(i) - 16).toFixed(1) + '" y="' + y.toFixed(1) + '" width="32" height="' + h.toFixed(1) + '" rx="2" fill="' + st.color + '"><title>' + tip + '</title></rect>';
      });
      html += '<text x="' + X(i).toFixed(1) + '" y="202" text-anchor="middle" fill="#64748B" font-size="10.5">' + l + '</text>';
    });
    svgEl.innerHTML = html;
  }

  function selectDivisionFromDashboard(divName) {
    state.division = divName || 'all';
    var selEl = document.getElementById('divisionFilter') || document.getElementById('filterDivision');
    if (selEl) {
      selEl.value = state.division;
    }
    if (typeof onFilterChanged === 'function') {
      onFilterChanged();
    } else {
      renderSummaryDashboardCards();
      renderActionPlanDashboardDetail();
    }
  }

  function flipDashPanel(tab, idx) {
    if (!state.obsFlips) state.obsFlips = [false, false, false];
    if (!state.probFlips) state.probFlips = [false, false, false];
    var arr = tab === 'prob' ? state.probFlips : state.obsFlips;
    arr[idx] = !arr[idx];
    var isBack = !!arr[idx];
    var prefix = tab === 'prob' ? 'prob' : 'obs';
    var card = document.getElementById(prefix + 'FlipCard' + idx);
    var btn = document.getElementById('btnFlip' + (tab === 'prob' ? 'Prob' : 'Obs') + idx);
    var titleEl = document.getElementById(prefix + 'PanelTitle' + idx);
    var subEl = document.getElementById(prefix + 'PanelSub' + idx);

    if (card) card.classList.toggle('is-flipped', isBack);
    if (btn) {
      btn.setAttribute('aria-pressed', isBack ? 'true' : 'false');
      btn.textContent = isBack ? '↶' : '↗';
      btn.setAttribute('aria-label', isBack ? 'Kembali ke ringkasan' : 'Lihat tren mingguan');
    }

    var titles = tab === 'prob'
      ? [
          ['Distribusi Problem', '16 Kategori Resmi · Major / Minor', 'Tren Identifikasi Mingguan', 'Temuan baru per minggu (non-kumulatif)'],
          ['Profil Blok', 'Blok terdampak vs terobservasi', 'Tren Sebaran Problem', 'Blok terdampak kumulatif per minggu'],
          ['Blok Prioritas', 'Heatmap skor keparahan per divisi', 'Tren Blok Prioritas', 'Akumulasi temuan Top 5 blok per minggu']
        ]
      : [
          ['Cakupan per Kegiatan', 'Proporsi: Luas cakupan', 'Tren Cakupan per Kegiatan', 'Kumulatif mingguan per kegiatan (ha)'],
          ['Penyelesaian per Divisi', 'Blok selesai (100% coverage)', 'Tren Penyelesaian Blok', 'Jumlah blok diselesaikan per minggu'],
          ['Progress Mingguan', 'Realisasi per minggu (ha) vs target statis', 'Tren Kumulatif Mingguan', 'Kumulatif s.d. evaluasi 30 Sep & proyeksi W5–W7']
        ];
    if (titleEl && titles[idx]) {
      var titleSpan = titleEl.querySelector('span');
      if (titleSpan) titleSpan.textContent = titles[idx][isBack ? 2 : 0];
      else titleEl.textContent = titles[idx][isBack ? 2 : 0];
    }
    if (subEl && titles[idx]) subEl.textContent = titles[idx][isBack ? 3 : 1];
  }

  function renderObservationFlipPanels() {
    if (!window.SPT_SELECTORS || !window.SPT_SELECTORS.getObservationDashboardSelectors) return;
    var obs = window.SPT_SELECTORS.getObservationDashboardSelectors({
      division: state.division || 'all',
      block: state.block || 'all'
    });
    if (!obs) return;

    // 1. Back of Panel 0: Activity Weekly Cumulative (ha)
    var actSeries = obs.activityWeekly.map(function (a) {
      return { name: a.name, color: a.color, values: a.weeklyCumulativeHa };
    });
    var maxActHa = Math.max(10, Math.max.apply(null, obs.activityWeekly.map(function (a) { return a.observedHa || 0; })));
    renderWeeklyLineChartSvg(document.getElementById('obsActivityWeeklySvg'), actSeries, Math.ceil(maxActHa / 100) * 100 || maxActHa, ' ha');
    var actLeg = document.getElementById('obsActivityWeeklyLegend');
    if (actLeg) {
      actLeg.innerHTML = obs.activityWeekly.map(function (a) {
        return '<span><i style="background:' + a.color + '"></i>' + a.name + '</span>';
      }).join('');
    }

    // 2. Front of Panel 1: Penyelesaian per Divisi (auto-drilldown to blocks when a division is selected)
    var dc = obs.divisionCompletion;
    var divFront = document.getElementById('obsDivCompletionFront');
    var isDivFiltered = (state.division && state.division !== 'all' && state.division !== 'Semua Divisi');
    if (divFront) {
      var rowsHtml = '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">' +
        '<div style="font-size:21px;font-weight:800;color:#0F766E;">' + dc.completeBlocks + ' / ' + dc.eligibleBlocks + ' <span style="font-size:11.5px;font-weight:600;color:#64748B;">blok selesai (100%)</span></div>' +
        (isDivFiltered ? '<button type="button" class="dash-block-chip" onclick="window.SPT_APP.selectDivisionFromDashboard(\'all\')">&larr; Semua Divisi</button>' : '') +
      '</div>';

      if (!isDivFiltered) {
        var rCols = ['#EF4444', '#F97316', '#EAB308', '#84CC16', '#16A34A']; // 0-20, 20-40, 40-60, 60-80, 80-100
        var rTxtCols = ['#FFFFFF', '#FFFFFF', '#713F12', '#365314', '#FFFFFF'];
        var rOrder = [4, 3, 2, 1, 0]; // 80-100 first (green) -> 0-20 last (red)
        dc.divisions.forEach(function (d) {
          var pctDone = d.total > 0 ? formatNum((d.complete / d.total) * 100, 1) + '%' : 'N/A';
          var rc = d.rangeCounts || [0, 0, 0, 0, 0];
          var segs = rOrder.map(function (idx) {
            var cnt = rc[idx] || 0;
            if (cnt <= 0 || d.total <= 0) return '';
            var w = (cnt / d.total) * 100;
            return '<span style="width:' + w.toFixed(1) + '%;background:' + rCols[idx] + ';color:' + rTxtCols[idx] + ';">' + (w >= 9 ? cnt : '') + '</span>';
          }).join('');
          rowsHtml += '<button type="button" class="dash-div-row-btn" onclick="window.SPT_APP.selectDivisionFromDashboard(\'' + d.division + '\')" title="Klik untuk melihat detail blok per rentang 20% di ' + d.division + '">' +
            '<div class="dash-div-row-hdr"><span>' + d.division + '</span><strong>' + d.complete + '/' + d.total + ' (' + pctDone + ') &rsaquo;</strong></div>' +
            '<div class="dash-stack-bar" title="80–100%: ' + rc[4] + ' | 60–<80%: ' + rc[3] + ' | 40–<60%: ' + rc[2] + ' | 20–<40%: ' + rc[1] + ' | 0–<20%: ' + rc[0] + '">' +
              segs +
            '</div>' +
          '</button>';
        });
        rowsHtml += '<div class="dash-trend-legend" style="margin-top:6px;gap:6px 10px;font-size:10.5px;">' +
          '<span><i style="background:#16A34A"></i>80–100%</span>' +
          '<span><i style="background:#84CC16"></i>60–&lt;80%</span>' +
          '<span><i style="background:#EAB308"></i>40–&lt;60%</span>' +
          '<span><i style="background:#F97316"></i>20–&lt;40%</span>' +
          '<span><i style="background:#EF4444"></i>0–&lt;20%</span>' +
        '</div>';
      } else {
        var bStat = dc.blocksByStatus || { complete: [], partial: [], unobserved: [] };
        var allDivBlocks = [].concat(bStat.complete, bStat.partial, bStat.unobserved);
        var buckets = [
          { key: 'rng-80-100', label: '80–100% (Hijau)', dot: '#16A34A', txt: '#14532D', test: function (p) { return p >= 80; } },
          { key: 'rng-60-80',  label: '60–<80%', dot: '#84CC16', txt: '#365314', test: function (p) { return p >= 60 && p < 80; } },
          { key: 'rng-40-60',  label: '40–<60%', dot: '#EAB308', txt: '#713F12', test: function (p) { return p >= 40 && p < 60; } },
          { key: 'rng-20-40',  label: '20–<40%', dot: '#F97316', txt: '#9A3412', test: function (p) { return p >= 20 && p < 40; } },
          { key: 'rng-0-20',   label: '0–<20%',  dot: '#EF4444', txt: '#991B1B', test: function (p) { return p < 20; } }
        ];
        buckets.forEach(function (bk) {
          var list = allDivBlocks.filter(function (b) { return bk.test(b.pct); })
            .sort(function (a, b) { return b.pct - a.pct || a.block.localeCompare(b.block); });
          if (!list.length) return;
          rowsHtml += '<div class="dash-range-section">' +
            '<div style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:' + bk.txt + ';margin-bottom:4px;">' +
              '<i style="width:9px;height:9px;border-radius:2px;background:' + bk.dot + ';border:1px solid rgba(0,0,0,0.12);display:inline-block;"></i>' +
              '<span>' + bk.label + ' (' + list.length + ' blok)</span>' +
            '</div>' +
            '<div class="dash-block-chips">' +
              list.map(function (b) {
                return '<button type="button" class="dash-block-chip ' + bk.key + '" onclick="window.SPT_APP.goToProblemTaggingWithFilters({ search: \'' + b.block + '\' })" title="' + b.block + ' · ' + formatNum(b.pct, 1) + '% (' + formatNum(b.observedHa, 1) + '/' + formatNum(b.totalAreaHa, 1) + ' ha)">' +
                  b.block + ' <small style="opacity:.85;">' + formatNum(b.pct, 0) + '%</small>' +
                '</button>';
              }).join('') +
            '</div>' +
          '</div>';
        });
      }
      divFront.innerHTML = rowsHtml;
    }

    // 2B. Back of Panel 1: Jumlah Blok Diselesaikan per Minggu (Count, bukan %)
    var divColors = ['#0D9488', '#2563EB', '#D97706', '#7C3AED', '#DC2626'];
    var divStacks = dc.divisions.map(function (d, i) {
      return {
        name: d.division,
        color: divColors[i % divColors.length],
        values: d.weeklyNewComplete,
        tooltips: d.weeklyNewComplete.map(function (cnt, wi) {
          return d.division + ' · W' + (wi + 1) + ': +' + cnt + ' blok selesai (kumulatif ' + d.weeklyCompleteCounts[wi] + '/' + d.total + ' blok)';
        })
      };
    });
    var wkTotals = [0, 1, 2, 3].map(function (wi) {
      return dc.divisions.reduce(function (s, d) { return s + (d.weeklyNewComplete[wi] || 0); }, 0);
    });
    var maxNewBlk = Math.max(4, Math.max.apply(null, wkTotals));
    renderWeeklyStackedBarSvg(document.getElementById('obsDivWeeklySvg'), ['W1', 'W2', 'W3', 'W4'], divStacks, Math.ceil(maxNewBlk / 2) * 2, ' blok');
    var divLeg = document.getElementById('obsDivWeeklyLegend');
    if (divLeg) {
      divLeg.innerHTML = divStacks.map(function (s) {
        return '<span><i style="background:' + s.color + '"></i>' + s.name + '</span>';
      }).join('');
    }
    var divWkNote = document.getElementById('obsDivWeeklyNote');
    if (divWkNote) {
      divWkNote.textContent = 'Blok selesai per minggu: W1 +' + wkTotals[0] + ', W2 +' + wkTotals[1] + ', W3 +' + wkTotals[2] + ', W4 +' + wkTotals[3] + ' (total ' + dc.completeBlocks + ' blok).';
    }

    // 3. Front of Panel 2: Quantitative Weekly Hectares Bar Chart vs Static Weekly Target
    var incHa = obs.weeklyCoverage.incrementalHa || [0, 0, 0, 0];
    var incPp = obs.weeklyCoverage.incrementalPp || [0, 0, 0, 0];
    var totalArea = obs.cycle.totalAreaHa || 3303.3;
    var weeklyTargetHa = +(totalArea / 7).toFixed(1);
    var headEl = document.getElementById('obsWeeklyHeadline');
    if (headEl) {
      var targetW4Ha = +(totalArea * (obs.cycle.targetPct / 100)).toFixed(1);
      var diffW4 = +(obs.cycle.uniqueCoverageHa - targetW4Ha).toFixed(1);
      var diffColor = diffW4 >= 0 ? '#059669' : '#DC2626';
      var diffLabel = (diffW4 >= 0 ? '+' : '') + formatNum(diffW4, 1) + ' ha';
      headEl.innerHTML = '<div><strong style="font-size:21px;font-weight:800;color:#0F766E;">' + formatNum(obs.cycle.actualPct, 1) + '%</strong> <span style="font-size:11.5px;color:#64748B;">' + formatNum(obs.cycle.uniqueCoverageHa, 1) + ' / ' + formatNum(totalArea, 1) + ' ha</span></div>' +
        '<span style="font-size:11px;font-weight:700;color:' + diffColor + ';">' + diffLabel + '</span>';
    }
    var incSvg = document.getElementById('obsWeeklyIncSvg');
    if (incSvg) {
      var maxHaBar = Math.max(weeklyTargetHa * 1.15, Math.max.apply(null, incHa) * 1.15, 10);
      var barWLabels = ['W1', 'W2', 'W3', 'W4'];
      var bx = function (i) { return 68 + i * 76; };
      var by = function (v) { return 204 - (v / maxHaBar) * 172; };
      var bHtml = '';
      [0, 0.25, 0.5, 0.75, 1].forEach(function (q) {
        var val = q * maxHaBar;
        var y = by(val).toFixed(1);
        bHtml += '<line x1="42" x2="346" y1="' + y + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1"/>';
        bHtml += '<text x="37" y="' + (Number(y) + 3) + '" text-anchor="end" fill="#64748B" font-size="9">' + formatNum(val, 0) + '</text>';
      });
      // Static weekly target dashed line (label shown cleanly in legend below so it never collides with W4 bar)
      var ty = by(weeklyTargetHa).toFixed(1);
      bHtml += '<line x1="42" x2="346" y1="' + ty + '" y2="' + ty + '" stroke="#64748B" stroke-width="1.6" stroke-dasharray="5,4"/>';

      barWLabels.forEach(function (lbl, i) {
        var v = incHa[i] || 0;
        var h = (v / maxHaBar) * 172;
        var y = by(v);
        var col = v >= weeklyTargetHa ? '#0D9488' : '#E9A11B';
        var tip = lbl + ': ' + formatNum(v, 1) + ' ha (+' + formatNum(incPp[i] || 0, 1) + ' pp) · Target ' + formatNum(weeklyTargetHa, 1) + ' ha';
        bHtml += '<rect x="' + (bx(i) - 18) + '" y="' + y.toFixed(1) + '" width="36" height="' + h.toFixed(1) + '" rx="3" fill="' + col + '"><title>' + tip + '</title></rect>';
        bHtml += '<text x="' + bx(i) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" fill="#0F172A" font-size="9.5" font-weight="700">' + formatNum(v, 1) + '</text>';
        bHtml += '<text x="' + bx(i) + '" y="224" text-anchor="middle" fill="#64748B" font-size="10.5" font-weight="' + (i === 3 ? '700' : '500') + '">' + lbl + '</text>';
      });
      incSvg.innerHTML = bHtml;
    }
    var tgtLeg = document.getElementById('obsWeeklyTargetLegend');
    if (tgtLeg) {
      tgtLeg.innerHTML = '<i style="width:12px;height:0;border-top:2px dashed #64748B;display:inline-block;"></i> Target: ' + formatNum(weeklyTargetHa, 1) + ' ha/mgg';
    }
    var incSum = document.getElementById('obsWeeklyIncSummary');
    if (incSum) {
      incSum.innerHTML = 'Target siklus: <strong>' + formatNum(obs.cycle.targetPct, 1) + '%</strong> · Aktual s.d. W4: <strong>' + formatNum(obs.cycle.actualPct, 1) + '%</strong> (' + formatNum(obs.cycle.uniqueCoverageHa, 1) + ' ha).';
    }
  }

  function toggleProbPrioInfo(ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var box = document.getElementById('probPrioInfoPopover');
    if (box) {
      box.style.display = box.style.display === 'none' ? 'block' : 'none';
    }
  }

  function setProbPrioDrill(opts, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (!state.probPrioView) state.probPrioView = { division: null, tierIndex: null, blockKey: null };
    if (opts) {
      if (Object.prototype.hasOwnProperty.call(opts, 'division')) state.probPrioView.division = opts.division;
      if (Object.prototype.hasOwnProperty.call(opts, 'tierIndex')) state.probPrioView.tierIndex = opts.tierIndex;
      if (Object.prototype.hasOwnProperty.call(opts, 'blockKey')) state.probPrioView.blockKey = opts.blockKey;
    }
    renderProblemDashboardDetail();
  }

  function resetProbPrioDrill() {
    state.probPrioView = { division: null, tierIndex: null, blockKey: null };
    renderProblemDashboardDetail();
  }

  function formatProblemQty(vol, unit) {
    var num = Number(vol) || 0;
    var u = unit || 'Unit';
    var dec = (u === 'Ha') ? (num > 0 && num < 1 ? 2 : 1) : (Math.abs(num - Math.round(num)) > 0.01 ? 1 : 0);
    return formatNum(num, dec) + ' ' + u;
  }

  function formatVolumeByUnitChips(volMap) {
    if (!volMap) return '';
    var order = ['Ha', 'Pkk', 'Unit', 'Meter'];
    var labels = { Ha: 'Luas', Pkk: 'Pokok', Unit: 'Infra', Meter: 'Panjang' };
    var keys = order.filter(function (k) { return Number(volMap[k]) > 0; });
    Object.keys(volMap).forEach(function (k) {
      if (keys.indexOf(k) === -1 && Number(volMap[k]) > 0) keys.push(k);
    });
    if (!keys.length) return '';
    return '<div class="prob-qty-strip">' + keys.map(function (u) {
      var lbl = labels[u] ? '<span class="prob-qty-chip-lbl">' + labels[u] + ':</span> ' : '';
      return '<span class="prob-qty-chip unit-' + u.toLowerCase() + '">' + lbl + '<strong>' + formatProblemQty(volMap[u], u) + '</strong></span>';
    }).join('') + '</div>';
  }

  function setProbDistMode(mode) {
    state.probDistMode = (mode === 'top4') ? 'top4' : 'all';
    renderProblemDashboardDetail();
  }

  function setProblemObsFilter(mode) {
    state.probObsFilter = mode === 'completed_only' ? 'completed_only' : 'all';
    var bAll = document.getElementById('btnProbObsAll');
    var bDone = document.getElementById('btnProbObsDone');
    if (bAll) bAll.classList.toggle('active', state.probObsFilter === 'all');
    if (bDone) bDone.classList.toggle('active', state.probObsFilter === 'completed_only');
    renderProblemDashboardDetail();
  }

  function renderProblemDashboardDetail() {
    if (!window.SPT_SELECTORS || !window.SPT_SELECTORS.getProblemDashboardSelectors) return;
    var pSel = window.SPT_SELECTORS.getProblemDashboardSelectors({
      estate: 'TNKE',
      division: state.division || 'all',
      block: state.block || 'all',
      period: state.period || 'September 2026',
      obsStatus: state.probObsFilter || 'all'
    });
    if (!pSel) return;

    // PANEL 0 FRONT: Distribusi Problem (All 16 categories with Quantification + Major/Minor stacked bar)
    var distEl = document.getElementById('probDistFrontBody');
    if (distEl) {
      var groupedCats = pSel.distribution.categoriesGrouped || [];
      var allCats = pSel.distribution.categoriesAll || [];
      var full16Cats = pSel.distribution.categoriesFull16 || allCats;
      var volByUnit = pSel.distribution.volumeByUnit || {};
      var total = pSel.summary.total;
      var sev = pSel.distribution.severity;
      var showAll16 = (state.probDistMode !== 'top4');
      var displayCats = showAll16 ? full16Cats : groupedCats;

      var donutSource = showAll16 ? allCats : groupedCats;
      var slices = donutSource.map(function (c) {
        return {
          label: c.name,
          value: c.count,
          color: c.color,
          tooltip: c.name === 'Lainnya' && c.children
            ? ('Lainnya (' + c.children.length + ' kategori): ' + c.count + ' temuan — ' + c.children.map(function (x) { return x.name + ' (' + formatProblemQty(x.volume, x.unit) + ', ' + x.count + ' titik)'; }).join(', '))
            : (c.name + ': ' + formatProblemQty(c.volume, c.unit) + ' · ' + c.count + ' titik (' + formatNum(c.pct, 1) + '%)')
        };
      });

      var safeCatStr = function (s) {
        return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      };

      var fmtHaShort = function (v) {
        var n = Number(v) || 0;
        var dec = (n > 0 && n < 1) ? 2 : 1;
        return formatNum(n, dec);
      };

      var fmtSevQty = function (v, unitLabel) {
        var n = Number(v) || 0;
        if (unitLabel === 'Unit') {
          var decU = Math.abs(n - Math.round(n)) < 0.01 ? 0 : 1;
          return formatNum(n, decU) + ' Unit';
        }
        return fmtHaShort(n) + ' Ha';
      };

      var buildCatSevMicro = function (c) {
        var allowed = c.allowedSeverities || ['Ringan', 'Sedang', 'Berat'];
        var isUnitCat = (c.unit === 'Unit');
        var sevUnitLabel = isUnitCat ? 'Unit' : 'Ha';
        var rVal = isUnitCat ? (Number(c.ringanVol) || 0) : (Number(c.ringanHa) || 0);
        var sVal = isUnitCat ? (Number(c.sedangVol) || 0) : (Number(c.sedangHa) || 0);
        var bVal = isUnitCat ? (Number(c.beratVol) || 0) : (Number(c.beratHa) || 0);
        var sumVal = Math.max(0.001, rVal + sVal + bVal);
        var pills = [];
        if (allowed.indexOf('Ringan') !== -1) pills.push('<span class="prob-sev-tag sev-r">R ' + fmtSevQty(rVal, sevUnitLabel) + '</span>');
        if (allowed.indexOf('Sedang') !== -1) pills.push('<span class="prob-sev-tag sev-s">S ' + fmtSevQty(sVal, sevUnitLabel) + '</span>');
        if (allowed.indexOf('Berat') !== -1) pills.push('<span class="prob-sev-tag sev-b">B ' + fmtSevQty(bVal, sevUnitLabel) + '</span>');
        var barHtml = (c.count > 0 && (rVal + sVal + bVal) > 0)
          ? '<span class="prob-sev-microbar">' +
              (rVal > 0 ? '<i style="width:' + ((rVal / sumVal) * 100).toFixed(1) + '%;background:#22C55E;"></i>' : '') +
              (sVal > 0 ? '<i style="width:' + ((sVal / sumVal) * 100).toFixed(1) + '%;background:#F59E0B;"></i>' : '') +
              (bVal > 0 ? '<i style="width:' + ((bVal / sumVal) * 100).toFixed(1) + '%;background:#DC2626;"></i>' : '') +
            '</span>'
          : '';
        return '<div class="prob-cat-sub">' +
          '<span class="prob-sev-tags">' + pills.join('') + '</span>' +
          barHtml +
        '</div>';
      };

      var legHtml = displayCats.map(function (c) {
        if (c.name === 'Lainnya' && c.children) {
          var restUnits = c.volumeByUnit || {};
          var restUnitBadges = Object.keys(restUnits).map(function (u) {
            return '<span class="prob-qty-badge unit-' + String(u || 'unit').toLowerCase() + '">' + formatProblemQty(restUnits[u], u) + '</span>';
          }).join('');
          var extraTitle = c.children.map(function (x) { return x.name + ': ' + formatProblemQty(x.volume, x.unit) + ' (' + x.count + ' titik)'; }).join(' | ');
          return '<button type="button" class="prob-cat-row is-lainnya" onclick="window.SPT_APP.setProbDistMode(\'all\')" title="Klik untuk melihat seluruh 16 kategori — ' + extraTitle + '">' +
            '<div class="prob-cat-top">' +
              '<span class="prob-cat-left"><i style="background:' + c.color + ';"></i><span class="prob-cat-title">Lainnya (' + c.children.length + ' kategori) &rsaquo;</span></span>' +
              '<span class="prob-cat-right">' +
                '<strong class="prob-cat-cnt">' + c.count + ' <small>(' + (c.pct != null ? formatNum(c.pct, 1) + '%' : '—') + ')</small></strong>' +
              '</span>' +
            '</div>' +
            (restUnitBadges ? '<div class="prob-cat-sub"><span class="prob-sev-tags">' + restUnitBadges + '</span></div>' : '') +
          '</button>';
        }
        var isZero = (c.count === 0);
        var isUnitCat = (c.unit === 'Unit');
        var sevUnitLabel = isUnitCat ? 'Unit' : 'Ha';
        var sevTooltip = (c.allowedSeverities || ['Ringan', 'Sedang', 'Berat']).map(function (sv) {
          if (sv === 'Ringan') return 'Ringan: ' + fmtSevQty(isUnitCat ? (c.ringanVol || 0) : (c.ringanHa || 0), sevUnitLabel) + ' (' + (c.ringan || 0) + ' titik)';
          if (sv === 'Sedang') return 'Sedang: ' + fmtSevQty(isUnitCat ? (c.sedangVol || 0) : (c.sedangHa || 0), sevUnitLabel) + ' (' + (c.sedang || 0) + ' titik)';
          return 'Berat: ' + fmtSevQty(isUnitCat ? (c.beratVol || 0) : (c.beratHa || 0), sevUnitLabel) + ' (' + (c.berat || 0) + ' titik)';
        }).join(' | ');
        return '<button type="button" class="prob-cat-row' + (isZero ? ' is-zero' : '') + '" onclick="window.SPT_APP.goToProblemTaggingWithFilters({ search: \'' + safeCatStr(c.name) + '\' })" title="' + c.name + ': ' + formatProblemQty(c.volume, c.unit) + ' · ' + c.count + ' titik (' + sevTooltip + ') — Klik untuk buka di Problem Tagging">' +
          '<div class="prob-cat-top">' +
            '<span class="prob-cat-left"><i style="background:' + c.color + ';"></i><span class="prob-cat-title">' + c.name + '</span></span>' +
            '<span class="prob-cat-right">' +
              '<span class="prob-qty-badge unit-' + String(c.unit || 'unit').toLowerCase() + '">' + formatProblemQty(c.volume, c.unit) + '</span>' +
              '<strong class="prob-cat-cnt">' + c.count + ' <small>(' + (c.pct != null ? formatNum(c.pct, 1) + '%' : '0,0%') + ')</small></strong>' +
            '</span>' +
          '</div>' +
          buildCatSevMicro(c) +
        '</button>';
      }).join('');

      var wMaj = total > 0 ? (sev.major / total) * 100 : 0;
      var wMin = total > 0 ? (sev.minor / total) * 100 : 0;
      var sevLvl = pSel.distribution.severityLevels || { ringan: 0, sedang: 0, berat: 0, ringanHa: 0, sedangHa: 0, beratHa: 0, totalHa: 0 };
      var rCnt = Number(sevLvl.ringan) || 0;
      var sCnt = Number(sevLvl.sedang) || 0;
      var bCnt = Number(sevLvl.berat) || 0;
      var totSevCnt = rCnt + sCnt + bCnt;
      var wR = totSevCnt > 0 ? (rCnt / totSevCnt) * 100 : 0;
      var wS = totSevCnt > 0 ? (sCnt / totSevCnt) * 100 : 0;
      var wB = totSevCnt > 0 ? (bCnt / totSevCnt) * 100 : 0;

      distEl.innerHTML = (total === 0
        ? '<div style="padding:24px 0;text-align:center;color:#64748B;font-size:12px;">Belum ada problem teridentifikasi pada scope ini.</div>'
        : '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;">' +
            '<div style="font-size:20px;font-weight:800;color:#0F172A;">' + total + ' <span style="font-size:11px;font-weight:600;color:#64748B;">problem (' + allCats.length + '/16 kategori)</span></div>' +
          '</div>' +
          '<div class="donut-chart-box" style="width:94px;height:94px;margin:4px auto;">' +
            '<svg viewBox="0 0 160 160" class="activity-donut-svg" id="probDistCatDonutSvg"></svg>' +
            '<div class="donut-center-metric"><strong class="donut-center-ha" style="font-size:15px;">' + total + '</strong><span class="donut-center-lbl" style="font-size:8.5px;">titik</span></div>' +
          '</div>' +
          '<div class="prob-cat-list-hdr">' +
            '<span>Kategori, Kuantifikasi &amp; Severity</span>' +
            '<span class="prob-view-toggle">' +
              '<button type="button" class="' + (showAll16 ? 'active' : '') + '" onclick="window.SPT_APP.setProbDistMode(\'all\')">Semua (' + full16Cats.length + ')</button>' +
              '<button type="button" class="' + (!showAll16 ? 'active' : '') + '" onclick="window.SPT_APP.setProbDistMode(\'top4\')">Top 4</button>' +
            '</span>' +
          '</div>' +
          '<div class="prob-cat-scroll">' + legHtml + '</div>' +
          '<div style="border-top:1px solid #E2E8F0;padding-top:5px;margin-top:4px;display:flex;flex-direction:column;gap:4px;">' +
            '<div>' +
              '<div class="dash-div-row-hdr"><span>Sensitivitas</span><strong style="white-space:nowrap;">Major ' + sev.major + ' · Minor ' + sev.minor + '</strong></div>' +
              '<div class="dash-stack-bar" style="height:14px;">' +
                (sev.major > 0 ? '<span style="width:' + wMaj.toFixed(1) + '%;background:#DC2626;font-size:9.5px;">' + sev.major + ' (' + formatNum(sev.majorPct, 1) + '%)</span>' : '') +
                (sev.minor > 0 ? '<span style="width:' + wMin.toFixed(1) + '%;background:#F59E0B;font-size:9.5px;">' + sev.minor + ' (' + formatNum(sev.minorPct, 1) + '%)</span>' : '') +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div class="dash-div-row-hdr"><span>Severity</span><strong style="white-space:nowrap;">R ' + rCnt + ' · S ' + sCnt + ' · B ' + bCnt + ' titik</strong></div>' +
              '<div class="dash-stack-bar" style="height:14px;">' +
                (rCnt > 0 ? '<span style="width:' + wR.toFixed(1) + '%;background:#22C55E;font-size:9px;">' + rCnt + (wR >= 22 ? ' (' + formatNum(wR, 1) + '%)' : '') + '</span>' : '') +
                (sCnt > 0 ? '<span style="width:' + wS.toFixed(1) + '%;background:#F59E0B;font-size:9px;">' + sCnt + (wS >= 22 ? ' (' + formatNum(wS, 1) + '%)' : '') + '</span>' : '') +
                (bCnt > 0 ? '<span style="width:' + wB.toFixed(1) + '%;background:#DC2626;font-size:9px;">' + bCnt + (wB >= 22 ? ' (' + formatNum(wB, 1) + '%)' : '') + '</span>' : '') +
              '</div>' +
            '</div>' +
          '</div>');
      if (total > 0) renderSimpleDonutSvg(document.getElementById('probDistCatDonutSvg'), slices);
    }

    // PANEL 0 BACK: Weekly New Findings by Major/Minor (Non-cumulative)
    var wkNew = pSel.distribution.weeklyNewBySeverity || [];
    var maxWkNew = Math.max(4, Math.max.apply(null, wkNew.map(function (w) { return w.total; })));
    renderWeeklyStackedBarSvg(
      document.getElementById('probWeeklySeveritySvg'),
      wkNew.map(function (w) { return w.week; }),
      [
        { name: 'Major', color: '#DC2626', values: wkNew.map(function (w) { return w.major; }) },
        { name: 'Minor', color: '#F59E0B', values: wkNew.map(function (w) { return w.minor; }) }
      ],
      Math.ceil(maxWkNew / 2) * 2,
      ' temuan'
    );
    var wkSevLeg = document.getElementById('probWeeklySeverityLegend');
    if (wkSevLeg) wkSevLeg.innerHTML = '<span><i style="background:#DC2626"></i>Major</span><span><i style="background:#F59E0B"></i>Minor</span>';

    // PANEL 1 FRONT: Profil Blok
    var prof = pSel.profile;
    var profEl = document.getElementById('probProfileFrontBody');
    if (profEl) {
      var obsDenom = prof.observedBlocks > 0 ? prof.observedBlocks : 'N/A';
      var profSlices = [
        { label: 'Ada temuan', value: prof.observedWithFindings, color: '#DC2626' },
        { label: 'Terobservasi, belum ada temuan', value: prof.observedWithoutFindings, color: '#0D9488' },
        { label: 'Belum diobservasi', value: prof.unobserved, color: '#94A3B8' }
      ];
      var binsHtml = prof.bins.map(function (b) {
        return '<div style="display:flex;justify-content:space-between;font-size:11.5px;margin:3px 0;"><span>' + b.label + ' problem</span><strong>' + b.count + ' blok</strong></div>';
      }).join('');
      var dqHtml = prof.dataQualityExceptions.length
        ? '<div style="margin-top:6px;padding:5px 7px;background:#FEF2F2;border:1px solid #FECACA;border-radius:6px;font-size:10.5px;color:#B91C1C;">Exception: ' + prof.dataQualityExceptions.length + ' blok bertemuan dengan 0% cakupan observasi.</div>'
        : '';

      profEl.innerHTML =
        '<div style="font-size:21px;font-weight:800;color:#0F172A;">' + prof.observedWithFindings + ' / ' + obsDenom + ' <span style="font-size:11.5px;font-weight:600;color:#64748B;">blok terobservasi bertemuan</span></div>' +
        '<div class="donut-chart-box" style="width:112px;height:112px;margin:6px auto;">' +
          '<svg viewBox="0 0 160 160" class="activity-donut-svg" id="probProfileDonutSvg"></svg>' +
          '<div class="donut-center-metric"><strong class="donut-center-ha" style="font-size:17px;">' + prof.eligibleBlocks + '</strong><span class="donut-center-lbl" style="font-size:9px;">total blok</span></div>' +
        '</div>' +
        '<div style="font-size:11px;margin-bottom:6px;">' +
          '<div style="display:flex;justify-content:space-between;margin:3px 0;"><span><i style="display:inline-block;width:8px;height:8px;background:#DC2626;border-radius:2px;margin-right:5px;"></i>Ada temuan</span><strong>' + prof.observedWithFindings + ' blok</strong></div>' +
          '<div style="display:flex;justify-content:space-between;margin:3px 0;"><span><i style="display:inline-block;width:8px;height:8px;background:#0D9488;border-radius:2px;margin-right:5px;"></i>Terobservasi, belum ada temuan</span><strong>' + prof.observedWithoutFindings + ' blok</strong></div>' +
          '<div style="display:flex;justify-content:space-between;margin:3px 0;"><span><i style="display:inline-block;width:8px;height:8px;background:#94A3B8;border-radius:2px;margin-right:5px;"></i>Belum diobservasi</span><strong>' + prof.unobserved + ' blok</strong></div>' +
        '</div>' +
        '<div style="border-top:1px solid #E2E8F0;padding-top:6px;">' +
          '<div style="font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Jumlah problem per blok (' + prof.affectedBlocks + ' blok terdampak)</div>' +
          binsHtml +
        '</div>' + dqHtml;
      renderSimpleDonutSvg(document.getElementById('probProfileDonutSvg'), profSlices);
    }

    // PANEL 1 BACK: Cumulative Distinct Blocks with Findings
    var wkAff = prof.weeklyAffectedBlocks || [0, 0, 0, 0];
    var maxAff = Math.max(4, prof.affectedBlocks || 4);
    renderWeeklyLineChartSvg(
      document.getElementById('probProfileWeeklySvg'),
      [{
        name: 'Blok Terdampak',
        color: '#2563EB',
        values: wkAff,
        tooltips: wkAff.map(function (c, i) {
          return 'W' + (i + 1) + ': ' + c + ' blok terdampak (dari ' + prof.observedBlocks + ' blok terobservasi saat evaluasi)';
        })
      }],
      Math.ceil(maxAff / 5) * 5,
      ' blok'
    );
    var profWkNote = document.getElementById('probProfileWeeklyNote');
    if (profWkNote) {
      var shareObs = prof.observedBlocks > 0 ? formatNum((prof.affectedBlocks / prof.observedBlocks) * 100, 1) + '%' : 'N/A';
      profWkNote.textContent = 'Blok dengan temuan kumulatif · ' + shareObs + ' dari blok terobservasi saat evaluasi.';
    }

    // PANEL 2 FRONT: Blok Prioritas — Heatmap 5 Level Skor per Divisi (3-level drill-down)
    var prio = pSel.priorityBlocks;
    var prioEl = document.getElementById('probPriorityFrontBody');
    var prioSub = document.getElementById('probPanelSub2');
    if (prioEl) {
      var tiers = prio.tiers || [
        { index: 0, key: 'tier-0-3', label: '0', name: 'Bersih', color: '#16A34A', textColor: '#FFFFFF', chipText: '#14532D' },
        { index: 1, key: 'tier-4-6', label: '1–5', name: 'Rendah', color: '#84CC16', textColor: '#365314', chipText: '#365314' },
        { index: 2, key: 'tier-7-9', label: '6–11', name: 'Sedang', color: '#EAB308', textColor: '#713F12', chipText: '#713F12' },
        { index: 3, key: 'tier-10-12', label: '12–19', name: 'Tinggi', color: '#F97316', textColor: '#FFFFFF', chipText: '#9A3412' },
        { index: 4, key: 'tier-13-plus', label: '≥20', name: 'Kritis', color: '#EF4444', textColor: '#FFFFFF', chipText: '#991B1B' }
      ];
      var tOrder = [4, 3, 2, 1, 0]; // Kritis (red) -> Rendah (green)
      var prioDivs = prio.divisions || [];
      var allScored = prio.allBlocks || [];
      var isGlobalDiv = (state.division && state.division !== 'all' && state.division !== 'Semua Divisi');

      if (!state.probPrioView) state.probPrioView = { division: null, tierIndex: null, blockKey: null };
      var pv = state.probPrioView;
      if (isGlobalDiv && pv.division !== state.division && pv.lastGlobalDiv !== state.division) {
        pv.division = state.division;
        pv.tierIndex = null;
        pv.blockKey = null;
      }
      pv.lastGlobalDiv = isGlobalDiv ? state.division : null;

      // Validate active block/division against current scoped data
      var activeBlock = pv.blockKey ? allScored.find(function (b) { return b.blockKey === pv.blockKey; }) : null;
      if (pv.blockKey && !activeBlock) { pv.blockKey = null; }
      var activeDivName = (pv.division && prioDivs.some(function (d) { return d.division === pv.division; })) ? pv.division : null;
      var activeTierIdx = (pv.tierIndex !== null && pv.tierIndex !== undefined && pv.tierIndex >= 0 && pv.tierIndex <= 4) ? pv.tierIndex : null;

      var infoBox = '<div id="probPrioInfoPopover" style="display:none;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:7px;padding:7px 9px;margin-bottom:7px;font-size:11px;color:#1E3A8A;line-height:1.45;">' +
        '<strong>Metode Skoring + Guardrail Major (Sensitivity-First):</strong><br/>' +
        'Skor = <strong>Severity</strong> (1/2/3) &times; <strong>Sensitivity</strong> (Major=3, Minor=1).<br/>' +
        '<span style="color:#334155;">&bull; <strong>0</strong> (Bersih) &middot; <strong>1–5</strong> (Rendah, khusus Minor)<br/>' +
        '&bull; <strong>6–11</strong> (Sedang) atau min. <strong>1 Major</strong><br/>' +
        '&bull; <strong>12–19</strong> (Tinggi) atau <strong>&ge;2 Major</strong> / <strong>&ge;1 Major Berat</strong><br/>' +
        '&bull; <strong>&ge;20</strong> (Kritis) atau <strong>&ge;3 Major</strong></span>' +
      '</div>';

      var safeJsStr = function (s) {
        return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      };

      var html = infoBox;

      if (activeBlock) {
        // LEVEL 3: Detail Masalah Blok
        var bTier = tiers[activeBlock.tierIndex] || tiers[0];
        if (prioSub) prioSub.textContent = 'Detail masalah · ' + activeBlock.block + ' (' + activeBlock.division + ')';
        html += '<div class="prio-drill-bar">' +
          '<button type="button" class="dash-block-chip" onclick="window.SPT_APP.setProbPrioDrill({ blockKey: null })">&larr; Daftar Blok</button>' +
          '<button type="button" class="dash-block-chip" onclick="window.SPT_APP.resetProbPrioDrill()">Semua Divisi</button>' +
        '</div>';

        var bTotal = activeBlock.total || 0;
        var wMaj = bTotal > 0 ? (activeBlock.major / bTotal) * 100 : 0;
        var wMin = bTotal > 0 ? (activeBlock.minor / bTotal) * 100 : 0;
        html += '<div class="prio-block-summary">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
            '<div><strong style="font-size:15px;color:#0F172A;">' + activeBlock.block + '</strong> <span style="font-size:11px;color:#64748B;">· ' + activeBlock.division + '</span></div>' +
            '<span class="prio-tier-badge ' + bTier.key + '">Skor ' + activeBlock.score + ' · ' + bTier.name + '</span>' +
          '</div>' +
          '<div style="font-size:11px;color:#475569;margin-top:3px;"><strong>' + activeBlock.total + ' temuan</strong> (Severity 1/2/3 &times; Sensitivity 3/1 · ' + activeBlock.major + 'M, ' + activeBlock.minor + 'm' + (activeBlock.guardrailReason ? ' · <strong style="color:#B45309;">Guardrail: ' + activeBlock.guardrailReason + '</strong>' : '') + ')</div>' +
          formatVolumeByUnitChips(activeBlock.volumeByUnit) +
          (bTotal > 0
            ? '<div class="dash-stack-bar" style="height:10px;margin:6px 0 0;">' +
                (activeBlock.major > 0 ? '<span style="width:' + wMaj.toFixed(1) + '%;background:#DC2626;font-size:8.5px;">' + activeBlock.major + '</span>' : '') +
                (activeBlock.minor > 0 ? '<span style="width:' + wMin.toFixed(1) + '%;background:#F59E0B;font-size:8.5px;">' + activeBlock.minor + '</span>' : '') +
              '</div>'
            : '') +
        '</div>';

        if (!activeBlock.categories || !activeBlock.categories.length) {
          html += '<div style="padding:16px 8px;text-align:center;color:#64748B;font-size:11.5px;">Tidak ada temuan tercatat pada blok ini dalam scope filter saat ini.</div>';
        } else {
          html += '<div class="prio-cat-list">';
          activeBlock.categories.forEach(function (c) {
            html += '<div class="prio-cat-item">' +
              '<div style="display:flex;align-items:center;gap:6px;min-width:0;">' +
                '<i class="prio-cat-dot" style="background:' + (c.color || '#64748B') + ';"></i>' +
                '<span class="prio-cat-name" title="' + c.name + '">' + c.name + '</span>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:4px;flex-shrink:0;font-size:10.5px;">' +
                (c.volume != null ? '<span class="prob-qty-badge unit-' + String(c.unit || 'unit').toLowerCase() + '">' + formatProblemQty(c.volume, c.unit) + '</span>' : '') +
                (c.major > 0 ? '<span class="prio-sev-pill maj">' + c.major + 'M</span>' : '') +
                (c.minor > 0 ? '<span class="prio-sev-pill min">' + c.minor + 'm</span>' : '') +
                '<strong style="color:#0F172A;min-width:22px;text-align:right;">+' + c.score + '</strong>' +
              '</div>' +
            '</div>';
          });
          html += '</div>';
        }

        html += '<button type="button" class="prio-jump-btn" onclick="window.SPT_APP.goToProblemTaggingWithFilters({ search: \'' + safeJsStr(activeBlock.block) + '\' })">' +
          '<span>Buka detail titik di Problem Tagging</span><span>&rarr;</span>' +
        '</button>';

      } else if (activeDivName !== null || activeTierIdx !== null) {
        // LEVEL 2: Daftar Blok per Tingkatan Skor
        var scopeBlocks = allScored.filter(function (b) {
          if (activeDivName && b.division !== activeDivName) return false;
          if (activeTierIdx !== null && b.tierIndex !== activeTierIdx) return false;
          return true;
        });
        var scopeAffected = scopeBlocks.filter(function (b) { return b.total > 0; }).length;
        var scopeLabel = (activeDivName || 'Semua Divisi') + (activeTierIdx !== null ? ' · Skor ' + tiers[activeTierIdx].label : '');
        if (prioSub) prioSub.textContent = 'Detail blok · ' + scopeLabel;

        html += '<div class="prio-drill-bar">' +
          '<button type="button" class="dash-block-chip" onclick="window.SPT_APP.resetProbPrioDrill()">&larr; Semua Divisi</button>' +
          (activeTierIdx !== null
            ? '<button type="button" class="dash-block-chip" onclick="window.SPT_APP.setProbPrioDrill({ tierIndex: null })">Semua Level</button>'
            : '') +
          '<span style="font-size:11px;font-weight:700;color:#334155;margin-left:auto;">' + scopeBlocks.length + ' blok</span>' +
        '</div>';

        html += '<div style="font-size:11px;color:#64748B;margin-bottom:5px;">' +
          '<strong>' + scopeLabel + '</strong> · ' + scopeAffected + ' blok dengan temuan' +
        '</div>';

        if (!scopeBlocks.length) {
          html += '<div style="padding:18px 0;text-align:center;color:#64748B;font-size:12px;">Tidak ada blok pada tingkatan ini.</div>';
        } else {
          var tiersToShow = activeTierIdx !== null ? [activeTierIdx] : tOrder;
          tiersToShow.forEach(function (tIdx) {
            var tier = tiers[tIdx];
            var list = scopeBlocks.filter(function (b) { return b.tierIndex === tIdx; })
              .sort(function (a, b) { return b.score - a.score || b.total - a.total || a.block.localeCompare(b.block); });
            if (!list.length) return;
            html += '<div class="dash-range-section">' +
              '<div style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:' + tier.chipText + ';margin-bottom:4px;">' +
                '<i style="width:9px;height:9px;border-radius:2px;background:' + tier.color + ';border:1px solid rgba(0,0,0,0.12);display:inline-block;"></i>' +
                '<span>Skor ' + tier.label + ' · ' + tier.name + ' (' + list.length + ' blok)</span>' +
              '</div>' +
              '<div class="dash-block-chips">' +
                list.map(function (b) {
                  return '<button type="button" class="dash-block-chip ' + tier.key + '" onclick="window.SPT_APP.setProbPrioDrill({ blockKey: \'' + safeJsStr(b.blockKey) + '\' })" title="' + b.block + ' (' + b.division + ') · Skor ' + b.score + (b.guardrailReason ? ' (Naik via ' + b.guardrailReason + ')' : '') + ' · ' + b.total + ' temuan (' + b.major + 'M / ' + b.minor + 'm)">' +
                    '<span>' + b.block + '</span><span class="prio-chip-score">' + b.score + (b.guardrailReason ? '↑' : '') + '</span>' +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>';
          });
          html += '<div style="font-size:10.5px;color:#64748B;margin-top:4px;">Klik blok untuk melihat rincian masalah &rsaquo;</div>';
        }

      } else {
        // LEVEL 1: Overview Heatmap per Divisi
        if (prioSub) prioSub.textContent = 'Heatmap skor keparahan per divisi';
        var totalTiers = prio.totalTierCounts || [0, 0, 0, 0, 0];
        var critTotal = totalTiers[4] || 0;
        var highTotal = totalTiers[3] || 0;
        html += '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;margin-bottom:5px;flex-wrap:wrap;">' +
          '<div style="font-size:20px;font-weight:800;color:#DC2626;">' + (critTotal + highTotal) + ' / ' + (prio.totalBlocks || 0) + ' <span style="font-size:11px;font-weight:600;color:#64748B;">blok tinggi–kritis (skor &ge;12 / Major)</span></div>' +
        '</div>';

        if (!prioDivs.length) {
          html += '<div style="padding:20px 0;text-align:center;color:#64748B;font-size:12px;">Tidak ada data blok pada scope ini.</div>';
        } else {
          prioDivs.forEach(function (d) {
            var tc = d.tierCounts || [0, 0, 0, 0, 0];
            var segs = tOrder.map(function (tIdx) {
              var cnt = tc[tIdx] || 0;
              if (cnt <= 0 || d.totalBlocks <= 0) return '';
              var tier = tiers[tIdx];
              var w = (cnt / d.totalBlocks) * 100;
              return '<button type="button" class="prio-heat-seg" style="width:' + w.toFixed(1) + '%;background:' + tier.color + ';color:' + tier.textColor + ';" ' +
                'onclick="window.SPT_APP.setProbPrioDrill({ division: \'' + safeJsStr(d.division) + '\', tierIndex: ' + tIdx + ', blockKey: null }, event)" ' +
                'title="' + d.division + ' · Skor ' + tier.label + ' (' + tier.name + '): ' + cnt + ' blok">' +
                (w >= 9 ? cnt : '') +
              '</button>';
            }).join('');

            var rightLabel = d.criticalCount > 0
              ? '<span style="color:#DC2626;">' + d.criticalCount + ' kritis</span> · ' + d.totalBlocks + ' blok &rsaquo;'
              : (d.highPlusCount > 0 ? '<span style="color:#EA580C;">' + d.highPlusCount + ' tinggi</span> · ' + d.totalBlocks + ' blok &rsaquo;' : d.totalBlocks + ' blok &rsaquo;');

            html += '<div class="dash-div-row-btn prio-div-row" onclick="window.SPT_APP.setProbPrioDrill({ division: \'' + safeJsStr(d.division) + '\', tierIndex: null, blockKey: null })" title="Klik untuk melihat detail blok per level skor di ' + d.division + '">' +
              '<div class="dash-div-row-hdr"><span>' + d.division + ' <small style="color:#64748B;font-weight:500;">(maks ' + d.maxScore + ')</small></span><strong>' + rightLabel + '</strong></div>' +
              '<div class="dash-stack-bar prio-heat-bar">' + segs + '</div>' +
            '</div>';
          });

          html += '<div class="dash-trend-legend prio-legend-wrap" style="margin-top:6px;gap:4px 8px;font-size:10.5px;">' +
            tOrder.map(function (tIdx) {
              var tier = tiers[tIdx];
              var cnt = totalTiers[tIdx] || 0;
              return '<button type="button" class="prio-legend-btn" onclick="window.SPT_APP.setProbPrioDrill({ division: null, tierIndex: ' + tIdx + ', blockKey: null })" title="Tampilkan semua blok dengan skor ' + tier.label + ' (' + tier.name + ')">' +
                '<i style="background:' + tier.color + '"></i><span>' + tier.label + '</span><strong>' + cnt + '</strong>' +
              '</button>';
            }).join('') +
          '</div>';
        }
      }

      prioEl.innerHTML = html;
    }

    // PANEL 2 BACK: Top 5 Blocks Weekly Cumulative Trend (Fixed Cohort)
    var topColors = ['#DC2626', '#2563EB', '#0D9488', '#D97706', '#7C3AED'];
    var topSeries = prio.topFive.map(function (b, i) {
      return { name: b.block, color: topColors[i % topColors.length], values: b.weeklyCumulative };
    });
    var maxPrioWk = Math.max(2, prio.topFive.length ? prio.topFive[0].total : 2);
    renderWeeklyLineChartSvg(document.getElementById('probPriorityWeeklySvg'), topSeries, maxPrioWk, ' temuan');
    var prioLeg = document.getElementById('probPriorityWeeklyLegend');
    if (prioLeg) {
      prioLeg.innerHTML = topSeries.map(function (s) {
        return '<span><i style="background:' + s.color + '"></i>' + s.name + '</span>';
      }).join('');
    }
  }


    function bindAssessmentLegendEvents() {
    var btnReset = document.getElementById('btnResetLegendFilter');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        state.activeLegendFilter = null;
        var legendItems = document.querySelectorAll('.assessment-legend-bar .legend-item');
        legendItems.forEach(function (el) { el.classList.remove('active-filter'); });
        var statusWrap = document.getElementById('legendFilterStatus');
        if (statusWrap) statusWrap.style.display = 'none';
        if (state.geoJsonData) {
          renderGeoJsonLayers(state.geoJsonData);
        }
      });
    }
    var btnCloseDr = document.getElementById('btnCloseDrawer');
    if (btnCloseDr) {
      btnCloseDr.addEventListener('click', closeDrawer);
    }
    var btnFit = document.getElementById('btnFitMapBounds');
    if (btnFit) {
      btnFit.addEventListener('click', function () {
        fitMapToScope(state.mapAssessment || state.mapBccr);
      });
    }
  }
  function selectBlock(estate, divisi, blok, layer) {
    var compositeKey = (estate || 'TNKE') + '|' + (divisi || 'DIVISI 1') + '|' + (blok || 'ALL');
    state.selectedBlockKey = compositeKey;
    state.block = blok;
    state.division = divisi;
    var divSelect = document.getElementById('divisionFilter');
    if (divSelect) divSelect.value = divisi;
    populateBlockFilter();
    var blkSelect = document.getElementById('blockFilter');
    if (blkSelect) blkSelect.value = blok;
    if (state.assessmentGeoJsonLayer) {
      state.assessmentGeoJsonLayer.eachLayer(function (l) {
        state.assessmentGeoJsonLayer.resetStyle(l);
      });
    }
    var targetLayer = layer || (state.featureLayersByKey ? state.featureLayersByKey[compositeKey] : null);
    if (targetLayer) {
      try {
        targetLayer.setStyle({ weight: 3.5, color: '#1D4ED8', fillOpacity: 0.85 });
        var mapEl = state.mapAssessment || state.mapBccr;
        if (mapEl) {
          mapEl.fitBounds(targetLayer.getBounds(), { padding: [50, 260], maxZoom: 15 });
        }
      } catch (e) {}
    }
    if (window.tnkeStore) {
      var data = window.tnkeStore.getBlockData(estate, divisi, blok, state.activeActivityFilter);
      populateDrawer(data);
      openDrawer();
    } else if (window.TNKEAssessmentStore) {
      var data = window.TNKEAssessmentStore.getBlockData(estate, divisi, blok, state.activeActivityFilter);
      populateDrawer(data);
      openDrawer();
    }
    // Update tracking and problem tag pins immediately for the newly clicked block
    renderTrackingLayers();
    renderProblemTagMarkers();
  }
    function populateDrawer(d) {
    if (!d) return;
    var codeEl = document.getElementById('drawerBlockCode');
    var estDivSubEl = document.getElementById('drawerEstateDiv');
    var dBlokCode = document.getElementById('dBlokCode');
    var dEstateDiv = document.getElementById('dEstateDiv');
    var dTotalArea = document.getElementById('dTotalArea');
    var dPeriod = document.getElementById('dPeriod');
    if (codeEl) codeEl.textContent = 'Blok ' + d.blok;
    if (estDivSubEl) estDivSubEl.textContent = d.estate + ' · ' + d.divisi;
    if (dBlokCode) dBlokCode.textContent = d.blok;
    if (dEstateDiv) dEstateDiv.textContent = d.estate + ' / ' + d.divisi;
    if (dTotalArea) dTotalArea.textContent = formatNum(d.totalArea, 1) + ' ha';
    if (dPeriod) dPeriod.textContent = 'September 2026';
    var dProgressPct = document.getElementById('dProgressPct');
    var dStatusBadge = document.getElementById('dStatusBadge');
    var dProgressBarFill = document.getElementById('dProgressBarFill');
    var dAssessedHa = document.getElementById('dAssessedHa');
    var dUnassessedHa = document.getElementById('dUnassessedHa');
    var dLastDate = document.getElementById('dLastDate');
    if (dProgressPct) dProgressPct.textContent = formatNum(d.progressPct, 1) + '%';
    if (dProgressBarFill) dProgressBarFill.style.width = Math.min(100, Math.max(0, d.progressPct)) + '%';
    if (dAssessedHa) dAssessedHa.textContent = formatNum(d.assessedHa, 1) + ' ha';
    if (dUnassessedHa) dUnassessedHa.textContent = formatNum(d.unassessedHa, 1) + ' ha';
    if (dLastDate) dLastDate.textContent = d.lastAssessmentDate || '-';
    if (dStatusBadge) {
      dStatusBadge.textContent = d.statusText;
      dStatusBadge.className = 'status-badge';
      if (d.progressPct === 100) {
        dStatusBadge.classList.add('complete');
      } else if (d.progressPct > 0) {
        dStatusBadge.classList.add('in-progress');
      } else {
        dStatusBadge.classList.add('not-started');
      }
    }
    // Breakdown 5 Kegiatan
    var actWrap = document.getElementById('drawerActivityBreakdownWrap') || document.getElementById('drawerActivityBreakdown');
    if (actWrap) {
      var defaultActsF59 = {
        pengancakan: { observedHa: 8.6, coveragePct: 31.2 },
        ipdPanen: { observedHa: 5.8, coveragePct: 21.0 },
        inspeksiPupuk: { observedHa: 2.8, coveragePct: 10.1 },
        inspeksiUpkeep: { observedHa: 2.6, coveragePct: 9.4 },
        blokChecklist: { observedHa: 2.9, coveragePct: 10.5 }
      };
      var actsData = (d.activities && Object.keys(d.activities).length > 0) ? d.activities : defaultActsF59;
      var aHtml = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:6px;margin-top:6px;">';
      var actList = [
        { key: 'pengancakan', label: 'Pengancakan', color: '#2563EB' },
        { key: 'ipdPanen', label: 'IPD Panen', color: '#059669' },
        { key: 'inspeksiPupuk', label: 'Inspeksi Pemupukan', color: '#7C3AED' },
        { key: 'inspeksiUpkeep', label: 'Inspeksi Upkeep', color: '#D97706' },
        { key: 'blokChecklist', label: 'Blok Checklist', color: '#DC2626' }
      ];
      actList.forEach(function (a) {
        var actData = actsData[a.key] || { observedHa: 0, coveragePct: 0 };
        aHtml += '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-left:3px solid ' + a.color + ';border-radius:6px;padding:6px 8px;font-size:11px;">' +
          '<div style="color:#64748B;font-size:10.5px;font-weight:600;">' + a.label + '</div>' +
          '<div style="font-weight:700;color:#0F172A;font-size:12px;margin-top:2px;">' + formatNum(actData.observedHa, 1) + ' ha</div>' +
          '<div style="font-size:10.5px;color:' + a.color + ';font-weight:600;">' + formatNum(actData.coveragePct, 1) + '% cov</div>' +
          '</div>';
      });
      aHtml += '</div>';
      actWrap.innerHTML = aHtml;
    }
    // Riwayat Observasi Table (Fixed Layout, No Overflow)
    var historyWrap = document.getElementById('drawerHistoryWrap');
    if (historyWrap) {
      if (!d.visits || d.visits.length === 0) {
        historyWrap.innerHTML = '<p class="empty-state-text">Belum ada riwayat observasi pada blok ini.</p>';
      } else {
        var hHtml = '<div class="drawer-history-table-container"><table class="compact-history-table">' +
          '<thead><tr>' +
            '<th style="min-width:88px;width:88px;text-align:left;">Tanggal</th>' +
            '<th style="min-width:96px;width:96px;text-align:left;">Petugas</th>' +
            '<th style="min-width:92px;width:92px;text-align:left;">Kegiatan</th>' +
            '<th style="min-width:48px;width:48px;text-align:right;">Luas</th>' +
            '<th style="min-width:52px;width:52px;text-align:right;">Kum.</th>' +
            '<th style="min-width:48px;width:48px;text-align:right;">Cov %</th>' +
          '</tr></thead><tbody>';
        d.visits.forEach(function (v) {
          var vIsoDate = formatDateIso(v.date);
          var vActNorm = normalizeActivityId(v.activityId || v.activityName);
          var isRowActive = state.selectedTrackingKey === (vIsoDate + '|' + vActNorm);
          var rowClass = isRowActive ? 'active-history-row' : '';
          var rowStyle = isRowActive ? 'background:#EFF6FF;border-left:3px solid #2563EB;cursor:pointer;' : 'cursor:pointer;border-bottom:1px solid #F1F5F9;';
          var staffShort = v.staffName ? v.staffName.replace(' (Asisten Divisi 2)', '').replace(' (Asisten)', '').replace(' (Asis Div 2)', '') : 'Asisten';
          hHtml += '<tr class="' + rowClass + '" style="' + rowStyle + '" onclick="window.SPT_APP.toggleHistoryHighlight(\'' + d.estate + '\', \'' + d.divisi + '\', \'' + d.blok + '\', \'' + v.date + '\', \'' + vActNorm + '\')">' +
            '<td style="white-space:nowrap;font-weight:600;color:#1E293B;">' + v.date + '</td>' +
            '<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:96px;" title="' + (v.staffName || 'Asisten') + '">' + staffShort + '</td>' +
            '<td><span class="badge-activity" style="font-size:9.5px;padding:2px 5px;white-space:nowrap;' + (isRowActive ? 'background:#2563EB;color:#FFF;' : '') + '">' + (v.activityName || 'Observasi') + '</span></td>' +
            '<td style="text-align:right;white-space:nowrap;">' + formatNum(v.addHa, 1) + ' ha</td>' +
            '<td style="text-align:right;white-space:nowrap;">' + formatNum(v.cumHa, 1) + ' ha</td>' +
            '<td style="text-align:right;font-weight:700;color:#2563eb;white-space:nowrap;">' + formatNum(v.progressPct, 1) + '%</td>' +
            '</tr>';
        });
        hHtml += '</tbody></table></div>';
        historyWrap.innerHTML = hHtml;
      }
    }
    // Perencanaan Observasi Lanjutan (Jadwal & Target Scheduler)
    var schWrap = document.getElementById('drawerScheduleWrap');
    if (schWrap) {
      if (!state.scheduledSessions) state.scheduledSessions = {};
      var blockSchedules = state.scheduledSessions[d.blok] || [];
      var unassessed = d.unassessedHa || 4.9;
      var sHtml = '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px;margin-bottom:8px;">' +
        '<div style="font-size:11px;color:#64748B;margin-bottom:6px;">Target area tersisa: <strong style="color:#0F172A;">' + formatNum(unassessed, 1) + ' ha</strong></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">' +
          '<div><label style="font-size:10px;font-weight:700;color:#475569;display:block;">Target (ha):</label><input type="number" id="schTargetHa" value="' + formatNum(unassessed, 1) + '" step="0.5" max="' + unassessed + '" style="width:100%;padding:4px 6px;border:1px solid #CBD5E1;border-radius:4px;font-size:11px;font-weight:700;"></div>' +
          '<div><label style="font-size:10px;font-weight:700;color:#475569;display:block;">Tgl Rencana:</label><input type="date" id="schDateInput" value="2026-10-12" style="width:100%;padding:4px 6px;border:1px solid #CBD5E1;border-radius:4px;font-size:11px;"></div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">' +
          '<div><label style="font-size:10px;font-weight:700;color:#475569;display:block;">Petugas:</label><select id="schStaffInput" style="width:100%;padding:4px 6px;border:1px solid #CBD5E1;border-radius:4px;font-size:11px;"><option>Hendra Budiono (Asis Div 2)</option><option>Budi Santoso (Asis Div 1)</option><option>Mandor Upkeep TNKE</option></select></div>' +
          '<div><label style="font-size:10px;font-weight:700;color:#475569;display:block;">Kegiatan:</label><select id="schActInput" style="width:100%;padding:4px 6px;border:1px solid #CBD5E1;border-radius:4px;font-size:11px;"><option value="Pengancakan">Pengancakan</option><option value="IPD Panen">IPD Panen</option><option value="Inspeksi Pupuk">Inspeksi Pupuk</option></select></div>' +
        '</div>' +
        '<button type="button" class="btn-primary" onclick="window.SPT_APP.addObservationSchedule(\'' + d.blok + '\')" style="width:100%;background:#2563EB;color:#FFF;border:none;padding:6px;border-radius:6px;font-size:11.5px;font-weight:700;cursor:pointer;">➕ Buat Jadwal &amp; Set Reminder</button>' +
      '</div>';
      if (blockSchedules.length > 0) {
        sHtml += '<div style="margin-top:6px;"><span style="font-size:11px;font-weight:700;color:#334155;">📌 Sesi Terjadwal:</span>';
        blockSchedules.forEach(function (sch) {
          sHtml += '<div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:6px;padding:6px 8px;margin-top:4px;font-size:11px;display:flex;justify-content:space-between;align-items:center;">' +
            '<div><strong>📅 ' + sch.date + '</strong> · ' + sch.staff + '<br/><span style="color:#1E40AF;font-weight:600;">Target: ' + sch.targetHa + ' ha (' + sch.activity + ')</span></div>' +
            '<span style="background:#1E40AF;color:#FFF;padding:2px 6px;border-radius:10px;font-size:10px;font-weight:700;">Terjadwal</span>' +
            '</div>';
        });
        sHtml += '</div>';
      }
      schWrap.innerHTML = sHtml;
    }
    // Tagging Summary & List
    var tagWrap = document.getElementById('drawerTaggingWrap');
    if (tagWrap) {
      var geojson = state.problemTagsGeoJson || window.TNKE_PROBLEM_TAGS_GEOJSON;
      var blockTags = [];
      if (geojson && geojson.features) {
        blockTags = geojson.features.filter(function (f) {
          return f.properties && f.properties.blok === d.blok;
        });
      }
      if (blockTags.length === 0 && (!d.tagItems || d.tagItems.length === 0)) {
        tagWrap.innerHTML = '<p class="empty-state-text">Belum ada masalah yang di-tag pada blok ini.</p>';
      } else {
        var catGroupsMap = {};
        blockTags.forEach(function (f) {
          var props = f.properties || {};
          var catConfig = window.getProblemCategoryConfig ? window.getProblemCategoryConfig(props.problem_normalized || props.problem) : { id: '', name: props.problem_normalized || props.problem, color: '#3b82f6', icon: '📍', unit: 'Ha', sensitivity: 'Minor', timeframe: 'Short Term' };
          var catName = catConfig.name;
          if (!catGroupsMap[catName]) {
            catGroupsMap[catName] = {
              catName: catName,
              catId: catConfig.id || '',
              color: catConfig.color || '#3b82f6',
              icon: catConfig.icon || '📍',
              unit: catConfig.unit || 'Ha',
              sensitivity: catConfig.sensitivity || 'Minor',
              timeframe: catConfig.timeframe || 'Short Term',
              ringan: 0,
              sedang: 0,
              berat: 0,
              tags: []
            };
          }
          var cg = catGroupsMap[catName];
          cg.ringan += (Number(props.ringan) || 0);
          cg.sedang += (Number(props.sedang) || 0);
          cg.berat += (Number(props.berat) || 0);
          cg.tags.push(f);
        });

        // Lookup Block-Based Management groups (1 collective Tindak Lanjut + 1 due date per category per block)
        var groupByCatId = {};
        var groupByCatName = {};
        if (window.SPT_SELECTORS && window.SPT_SELECTORS.getDashboardSelectors) {
          var blkDash = window.SPT_SELECTORS.getDashboardSelectors({
            estate: d.estate || state.estate || 'TNKE',
            division: d.divisi || 'all',
            block: d.blok,
            period: state.period || 'September 2026'
          });
          var blkRecs = (blkDash && blkDash.actionPlans && blkDash.actionPlans.blockRecords) ? blkDash.actionPlans.blockRecords : [];
          var matchedBlkRec = blkRecs.find(function (b) { return b.block === d.blok || (d.compositeKey && b.blockKey === d.compositeKey); });
          if (matchedBlkRec && matchedBlkRec.groups) {
            matchedBlkRec.groups.forEach(function (g) {
              if (g.categoryId) groupByCatId[g.categoryId] = g;
              if (g.categoryName) groupByCatName[String(g.categoryName).toLowerCase()] = g;
            });
          }
        }

        var catKeys = Object.keys(catGroupsMap);
        var numCategories = catKeys.length;
        var tHtml = '';

        // Highlight Scope & Contribution Metrics if in Problem mode with active category
        if (state.mapMode === 'problem' && state.problemAnalytics && state.problemCategory !== 'all') {
          var pMetrics = state.problemAnalytics.getMapMetrics({
            estate: state.estate,
            divisi: state.division,
            blok: state.block,
            categoryId: state.problemCategory,
            month: 9,
            year: 2026
          });
          var bMetric = pMetrics.metrics.get((d.estate || state.estate) + '|' + (d.divisi || state.division) + '|' + d.blok);
          if (bMetric && pMetrics.category) {
            var selCatName = pMetrics.category.name;
            var cColor = bMetric.color || '#EF4444';
            var contStr = bMetric.contributionPct != null ? (bMetric.contributionPct.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%') : '—';
            var volStr = bMetric.quantity != null ? (bMetric.quantity + ' ' + bMetric.unit) : '0';
            var denomStr = bMetric.denominator != null ? (bMetric.denominator + ' ' + bMetric.unit) : '-';
            var statusMap = {
              'belum_ada_action_plan': 'Belum Ada Tindak Lanjut (Prioritas)',
              'on_progress': 'Tindak Lanjut Dalam Proses',
              'closed': 'Tindak Lanjut Selesai',
              'no_tagging': 'Tidak Ada Temuan'
            };
            var statText = statusMap[bMetric.status] || bMetric.status;

            tHtml += '<div class="drawer-problem-scope-card" style="background:#FFF5F5;border:1px solid #FED7D7;border-left:4px solid ' + cColor + ';border-radius:6px;padding:8px 10px;margin-bottom:10px;">' +
              '<div style="font-weight:700;font-size:12px;color:#9B1C1C;display:flex;justify-content:space-between;align-items:center;">' +
                '<span>' + (window.getProblemCategoryConfig(selCatName).icon || '⚠️') + ' ' + selCatName + ' (Kategori Terpilih)</span>' +
                '<span style="font-size:10.5px;background:' + cColor + ';color:#fff;padding:1px 6px;border-radius:4px;">' + statText + '</span>' +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;margin-top:5px;font-size:11.5px;color:#1E293B;">' +
                '<span>Volume Blok: <strong>' + volStr + '</strong></span>' +
                '<span>Kontribusi Scope: <strong style="color:' + cColor + ';font-size:13px;">' + contStr + '</strong></span>' +
              '</div>' +
              '<div style="font-size:10px;color:#64748B;margin-top:3px;">' +
                'Denominator: ' + volStr + ' dari total ' + denomStr + ' terinventarisasi di ' + (state.division !== 'all' ? state.division : state.estate) + ' (' + (state.period || 'September 2026') + ')' +
              '</div>' +
            '</div>';
          }
        }

        // Estimasi Gap Produksi Ditutup (ton) menggunakan parameter tab Produksi
        var projCfg = (window.SPT_SELECTORS && window.SPT_SELECTORS.getProjectionConfig)
          ? window.SPT_SELECTORS.getProjectionConfig()
          : { majorWeight: 4.5, minorWeight: 0, sevLight: 1, sevModerate: 1.5, sevHeavy: 2, maxGapRecoveryPct: 100 };
        var rawBlockGap = Math.max(0, (Number(d.potentialTon) || 0) - (Number(d.actualTon) || 0));
        var blockGapTon = rawBlockGap > 0 ? rawBlockGap * ((Number(projCfg.maxGapRecoveryPct) || 100) / 100) : Math.max(4, catKeys.length * 2.5);
        var totalGapWt = 0;
        var catWeightMap = {};
        catKeys.forEach(function (ck) {
          var cg = catGroupsMap[ck];
          var grp = (cg.catId && groupByCatId[cg.catId]) || groupByCatName[String(cg.catName).toLowerCase()] || null;
          var sensStr = String((grp && grp.sensitivity) || cg.sensitivity || 'Minor').toLowerCase();
          var sensScore = sensStr.indexOf('major') >= 0 ? (Number(projCfg.majorWeight) || 4.5) : (Number(projCfg.minorWeight) || 0);
          var volSum = cg.ringan + cg.sedang + cg.berat;
          var sevScore = volSum > 0
            ? ((cg.ringan * (Number(projCfg.sevLight) || 1) + cg.sedang * (Number(projCfg.sevModerate) || 1.5) + cg.berat * (Number(projCfg.sevHeavy) || 2)) / volSum)
            : (Number(projCfg.sevModerate) || 1.5);
          var wt = Math.max(0.5, sensScore + sevScore) * (1 + Math.min(Math.max(0, cg.tags.length - 1), 3) * 0.15);
          catWeightMap[ck] = { wt: wt, group: grp };
          totalGapWt += wt;
        });

        var fmtQty = function (val, unitStr) {
          var n = Number(val) || 0;
          if (unitStr === 'Unit' || unitStr === 'Pkk') {
            return formatNum(n, Math.abs(n - Math.round(n)) < 0.01 ? 0 : 1);
          }
          return formatNum(n, (n > 0 && n < 1) ? 2 : 1);
        };

        var totalEstGap = 0;
        catKeys.forEach(function (ck) {
          var wObj = catWeightMap[ck];
          wObj.estGapTon = totalGapWt > 0 ? +(blockGapTon * (wObj.wt / totalGapWt)).toFixed(1) : 0;
          totalEstGap += wObj.estGapTon;
        });

        tHtml += '<div class="map-prob-summary-hdr">' +
          '<span>Total Temuan: <strong>' + blockTags.length + ' titik</strong> (' + numCategories + ' kategori)</span>' +
          '<span class="map-prob-total-gap" title="Estimasi potensi gap produksi dari parameter tab Produksi">Est. Gap: <strong>+' + formatNum(totalEstGap, 1) + ' ton</strong></span>' +
        '</div>';

        tHtml += '<div class="map-prob-group-list">';
        catKeys.forEach(function (ck) {
          var cg = catGroupsMap[ck];
          var wObj = catWeightMap[ck];
          var grp = wObj.group;
          var ap = grp && grp.actionPlan ? grp.actionPlan : null;
          var totalVol = cg.ringan + cg.sedang + cg.berat;
          var isMajor = String((grp && grp.sensitivity) || cg.sensitivity || '').toLowerCase().indexOf('major') >= 0;

          // Resolve unified status & single due date for the category group
          var tlStatus = grp ? grp.status : 'belum_direncanakan';
          if (!grp && state.actionPlanMockup && state.actionPlanMockup.statuses && cg.tags.length > 0) {
            var mSt = state.actionPlanMockup.statuses.find(function (s) { return s.tag_id === cg.tags[0].properties.tag_id; });
            if (mSt) tlStatus = mSt.action_plan_status === 'closed' ? 'completed' : (mSt.action_plan_status === 'on_progress' ? 'in_progress' : 'belum_direncanakan');
          }
          var isCompleted = (tlStatus === 'completed');
          var isInProgress = (tlStatus === 'in_progress' || tlStatus === 'scheduled');
          var tlBadgeHtml = isCompleted
            ? '<span class="map-prob-status-pill is-done">Selesai</span>'
            : (isInProgress
              ? '<span class="map-prob-status-pill is-prog">' + (tlStatus === 'scheduled' ? 'Terjadwal' : 'Dalam Proses') + '</span>'
              : '<span class="map-prob-status-pill is-none">Belum Ada Tindak Lanjut</span>');

          var progVal = grp ? (Number(grp.progress) || 0) : (isCompleted ? 100 : (isInProgress ? 50 : 0));
          var dueStr = (grp && grp.deadline) || (ap && ap.targetDate) || '—';
          var isOverdue = !isCompleted && dueStr !== '—' && window.SPT_SELECTORS && window.SPT_SELECTORS.EVAL_CUTOFF && dueStr < window.SPT_SELECTORS.EVAL_CUTOFF;
          var firstProbId = (grp && grp.problems && grp.problems[0] && grp.problems[0].id) || (cg.tags[0] && cg.tags[0].properties && cg.tags[0].properties.tag_id) || '';

          var tlBoxHtml = ap
            ? '<div class="map-prob-tl-box">' +
                '<div class="map-prob-tl-top">' +
                  '<span class="map-prob-tl-id">' + ap.id + (cg.tags.length > 1 || (grp && grp.isMerged) ? ' <span class="map-prob-collective-pill">Kolektif &middot; ' + cg.tags.length + ' titik</span>' : '') + '</span>' +
                  tlBadgeHtml +
                '</div>' +
                '<div class="map-prob-tl-action">' + (ap.action || 'Penanganan ' + cg.catName) + '</div>' +
                '<div class="map-prob-tl-meta">' +
                  '<span>PIC: <strong>' + (ap.pic || 'Asisten ' + (d.divisi || '')) + '</strong></span>' +
                  '<span class="' + (isOverdue ? 'is-overdue' : '') + '">Tenggat: <strong>' + dueStr + '</strong>' + (grp && grp.hasDeadlineUpdate ? ' <em>(diperbarui)</em>' : '') + '</span>' +
                '</div>' +
                '<div class="map-prob-tl-prog-row">' +
                  '<div class="map-prob-tl-prog-bar"><i style="width:' + Math.max(0, Math.min(100, progVal)) + '%;background:' + (isCompleted ? '#16A34A' : '#2563EB') + ';"></i></div>' +
                  '<span>' + progVal + '%</span>' +
                '</div>' +
              '</div>'
            : '<div class="map-prob-tl-box is-missing">' +
                '<div class="map-prob-tl-top">' +
                  '<span class="map-prob-tl-id">Rencana Tindak Lanjut</span>' +
                  tlBadgeHtml +
                '</div>' +
                '<div class="map-prob-tl-missing-note">Perlu dibuat 1 tindak lanjut kolektif beserta tenggat untuk ' + cg.tags.length + ' titik kategori ini.</div>' +
              '</div>';

          var gapHtml = isCompleted
            ? '<div class="map-prob-gap-row is-closed"><span>&#10003; Estimasi gap tertutup</span><strong>+' + formatNum(wObj.estGapTon, 1) + ' ton</strong></div>'
            : '<div class="map-prob-gap-row is-potential"><span>&#8599; Potensi gap ditutup</span><strong>+' + formatNum(wObj.estGapTon, 1) + ' ton</strong></div>';

          var hasSelectedTag = cg.tags.some(function (f) { return f.properties && f.properties.tag_id === state.selectedTagId; });
          var pointsHtml = cg.tags.map(function (f) {
            var p = f.properties || {};
            var isSel = state.selectedTagId === p.tag_id;
            var dt = p.tanggal + ' ' + (p.bulan || 'September') + ' 2026';
            var pPills = [];
            if (Number(p.ringan) > 0) pPills.push('<span class="prob-sev-tag sev-r">Ringan ' + fmtQty(p.ringan, cg.unit) + ' ' + cg.unit + '</span>');
            if (Number(p.sedang) > 0) pPills.push('<span class="prob-sev-tag sev-s">Sedang ' + fmtQty(p.sedang, cg.unit) + ' ' + cg.unit + '</span>');
            if (Number(p.berat) > 0) pPills.push('<span class="prob-sev-tag sev-b">Berat ' + fmtQty(p.berat, cg.unit) + ' ' + cg.unit + '</span>');
            if (pPills.length === 0) pPills.push('<span class="prob-sev-tag is-zero">0 ' + cg.unit + '</span>');
            return '<button type="button" class="tag-item-card map-prob-point-item' + (isSel ? ' selected-tag-card' : '') + '" data-tag-id="' + p.tag_id + '" onclick="window.SPT_APP.selectProblemTagMarker(\'' + p.tag_id + '\')">' +
              '<span class="map-prob-point-id">' + p.tag_id + '</span>' +
              '<span class="map-prob-point-detail">' + pPills.join(' ') + '</span>' +
              '<span class="map-prob-point-date">' + dt + '</span>' +
            '</button>';
          }).join('');

          var toggleLbl = 'Detail ' + cg.tags.length + ' titik';
          var footerActionBtn = ap
            ? '<button type="button" class="map-prob-act-btn" onclick="window.SPT_APP.openActionPlanDetailDrawer(\'' + ap.id + '\')">Detail Tindak Lanjut &rarr;</button>'
            : '<button type="button" class="map-prob-act-btn is-create" onclick="window.SPT_APP.openProblemDetailDrawer(\'' + firstProbId + '\')">+ Buat Tindak Lanjut</button>';

          tHtml += '<div class="map-prob-group-card" style="border-left-color:' + cg.color + ';">' +
            '<div class="map-prob-card-head">' +
              '<div class="map-prob-card-title-wrap">' +
                '<span class="map-prob-card-icon">' + cg.icon + '</span>' +
                '<span class="map-prob-card-name">' + cg.catName + '</span>' +
                '<span class="map-prob-sens-pill ' + (isMajor ? 'is-major' : 'is-minor') + '">' + (isMajor ? 'Major' : 'Minor') + '</span>' +
              '</div>' +
              '<div class="map-prob-card-vol-row">' +
                '<strong style="color:' + cg.color + ';">' + cg.tags.length + ' titik (' + fmtQty(totalVol, cg.unit) + ' ' + cg.unit + ')</strong>' +
                '<span class="map-prob-sev-pills">' +
                  '<span class="prob-sev-tag sev-r' + (cg.ringan <= 0 ? ' is-zero' : '') + '">R ' + fmtQty(cg.ringan, cg.unit) + ' ' + cg.unit + '</span>' +
                  '<span class="prob-sev-tag sev-s' + (cg.sedang <= 0 ? ' is-zero' : '') + '">S ' + fmtQty(cg.sedang, cg.unit) + ' ' + cg.unit + '</span>' +
                  '<span class="prob-sev-tag sev-b' + (cg.berat <= 0 ? ' is-zero' : '') + '">B ' + fmtQty(cg.berat, cg.unit) + ' ' + cg.unit + '</span>' +
                '</span>' +
              '</div>' +
            '</div>' +
            tlBoxHtml +
            gapHtml +
            '<div class="map-prob-card-footer">' +
              '<button type="button" class="map-prob-toggle-btn" data-count-label="' + toggleLbl + '" aria-expanded="' + (hasSelectedTag ? 'true' : 'false') + '" onclick="window.SPT_APP.toggleMapProbPoints(this)">' + toggleLbl + (hasSelectedTag ? ' &#9652;' : ' &#9662;') + '</button>' +
              footerActionBtn +
            '</div>' +
            '<div class="map-prob-points-list"' + (hasSelectedTag ? '' : ' hidden') + '>' + pointsHtml + '</div>' +
          '</div>';
        });
        tHtml += '</div>';
        tagWrap.innerHTML = tHtml;
      }
    }
    // Visitor Reports
    var visWrap = document.getElementById('drawerVisitorWrap');
    if (visWrap) {
      if (!d.visitorReports || d.visitorReports.length === 0) {
        visWrap.innerHTML = '<p class="empty-state-text">Tidak ada laporan visitor menunggu review.</p>';
      } else {
        var vHtml = '<div class="visitor-reports-list">';
        d.visitorReports.forEach(function (vr) {
          vHtml += '<div style="border:1px solid #fed7aa;background:#fff7ed;border-radius:6px;padding:8px;margin-bottom:6px;font-size:12px;">' +
            '<div style="display:flex;justify-content:space-between;font-weight:600;">' +
              '<span>' + vr.visitorName + ' (' + vr.role + ')</span>' +
              '<span style="color:#c2410c;">' + vr.status + '</span>' +
            '</div>' +
            '<div style="margin-top:2px;color:#475569;">' + vr.date + ' · ' + vr.note + '</div>' +
            '</div>';
        });
        vHtml += '</div>';
        visWrap.innerHTML = vHtml;
      }
    }
    // BCCR & Production
    var dBccrPeriod = document.getElementById('dBccrPeriod');
    var dBccrActual = document.getElementById('dBccrActual');
    var dBccrPotency = document.getElementById('dBccrPotency');
    var dBccrPct = document.getElementById('dBccrPct');
    var dBccrGap = document.getElementById('dBccrGap');
    if (dBccrPeriod) dBccrPeriod.textContent = 'Periode: ' + (d.bccrPeriod || 'September 2026');
    if (dBccrActual) dBccrActual.textContent = formatNum(d.actualTon, 0) + ' ton';
    if (dBccrPotency) dBccrPotency.textContent = formatNum(d.potentialTon, 0) + ' ton';
    if (dBccrPct) dBccrPct.textContent = d.potentialTon > 0 ? formatNum(d.bccrPct, 1) + '%' : '—';
    if (dBccrGap) dBccrGap.textContent = d.gapText || '-';
  }
  function openDrawer() {
    var drawer = document.getElementById('blockDetailDrawer');
    if (drawer) {
      drawer.classList.add('open');
      state.isDrawerOpen = true;
    }
  }
  function closeDrawer() {
    var drawer = document.getElementById('blockDetailDrawer');
    if (drawer) {
      drawer.classList.remove('open');
      state.isDrawerOpen = false;
    }
    state.selectedBlockKey = null;
    state.selectedTagId = null;
    state.selectedTrackingKey = null;
    state.block = 'all';
    var blkSelect = document.getElementById('blockFilter');
    if (blkSelect) blkSelect.value = 'all';
    if (state.assessmentGeoJsonLayer) {
      state.assessmentGeoJsonLayer.eachLayer(function (l) {
        state.assessmentGeoJsonLayer.resetStyle(l);
      });
    }
    renderTrackingLayers();
    renderProblemTagMarkers();
  }
  function initApp() {
    // 1. Bind all controls and events FIRST so user interactions never fail
    bindNavigation();
    bindSubtabs();
    bindFilters();
    populateBlockFilter();
    bindMapFullscreenControls();
    bindMapProblemFilters();
    bindMapBccrFilters();
    bindAddFindingWorkflow();
    bindResetManualConfirmModal();
    bindBccrDetailModal();
    bindActionPlanFilters();
    bindActionDrawer();
    bindDocControls();
    bindTrendToggles();
    bindMockExportButtons();
    bindAsesmenControls();
    renderProblemLegendDrawer();
    bindAssessmentLegendEvents();
    // 2. Defensive Render of All Views (isolated try-catch so one widget never breaks another)
    try { renderSummaryDashboardCards(); } catch (e) { console.error('Summary dashboard render error:', e); }
    try { renderDashboardWidgets(); } catch (e) { console.error('Dashboard render error:', e); }
    try { renderBccrMatrix(); } catch (e) { console.error('BCCR matrix render error:', e); }
    try { renderActionPlanTable(); } catch (e) { console.error('Action plan render error:', e); }
    try { renderTrendChart(); } catch (e) { console.error('Trend chart render error:', e); }
    try { renderAnalysisTable(); } catch (e) { console.error('Analysis table render error:', e); }
    try { renderDivisionView(); } catch (e) { console.error('Division view render error:', e); }
    try { renderDocViewer(); } catch (e) { console.error('Doc viewer render error:', e); }
    try { renderAsesmenView(); } catch (e) { console.error('Asesmen view render error:', e); }
    // 3. Read initial URL hash
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    // 4. Read initial URL params for direct state deep-linking
    var params = new URLSearchParams(window.location.search);
    var focusBlk = params.get('focus_block');
    if (focusBlk) {
      state.focusedBlock = focusBlk;
      state.problemFilterBlock = focusBlk;
      state.block = focusBlk;
    }
    // 5. Initialize Leaflet maps immediately
    initMaps();
    if (params.get('fullscreen_problem') === '1') {
      toggleFullscreenProblem(true);
    }
    if (params.get('fullscreen_bccr') === '1') {
      toggleFullscreenBccr(true);
    }
    if (focusBlk) {
      var blkSelect = document.getElementById('blockFilter');
      if (blkSelect) blkSelect.value = focusBlk;
    }
    var openIss = params.get('open_issue');
    if (openIss) {
      setTimeout(function () {
        openActionDrawer(openIss);
      }, 100);
    }
  }
  function handleHashChange() {
    var rawHash = window.location.hash.replace('#', '');
    var hash = rawHash.toLowerCase() || 'dashboard';
    // Hash command flags
    if (hash.indexOf('fullscreen_problem') !== -1) {
      setTimeout(function () { toggleFullscreenProblem(true); }, 200);
    }
    if (hash.indexOf('focus_') !== -1) {
      var blkMatch = rawHash.match(/focus_([A-Za-z0-9\-]+)/);
      if (blkMatch && blkMatch[1]) {
        var blk = blkMatch[1].toUpperCase();
        state.focusedBlock = blk;
        state.problemFilterBlock = blk;
        state.block = blk;
        setTimeout(function () {
          if (state.problemGeoJsonLayer) {
            state.problemGeoJsonLayer.eachLayer(function (layer) {
              var p = layer.feature ? layer.feature.properties : {};
              if (p.blok === blk) {
                focusBlockOnProblemMap(p.divisi, blk, layer.getBounds());
              }
            });
          }
          if (state.bccrGeoJsonLayer) {
            state.bccrGeoJsonLayer.eachLayer(function (layer) {
              var p = layer.feature ? layer.feature.properties : {};
              if (p.blok === blk) {
                state.mapBccr.fitBounds(layer.getBounds(), { maxZoom: 16, padding: [30, 30] });
                updateBccrLabelsVisibility();
              }
            });
          }
        }, 300);
      }
    }
    if (hash.indexOf('issue_') !== -1) {
      var issMatch = rawHash.match(/issue_([A-Za-z0-9\-]+)/);
      if (issMatch && issMatch[1]) {
        setTimeout(function () { openActionDrawer(issMatch[1]); }, 250);
      }
    }
    var validViews = ['dashboard', 'map-coverage', 'mapcoverage', 'map', 'tagging', 'action', 'reports', 'production', 'admin', 'bccr', 'trend', 'analysis', 'division', 'docs', 'asesmen'];
    var targetView = 'dashboard';
    validViews.forEach(function (v) {
      if (hash.indexOf(v) !== -1) targetView = v;
    });
    if (targetView === 'map-coverage' || targetView === 'mapcoverage' || targetView === 'map') {
      targetView = 'mapCoverage';
    }
    switchView(targetView, false);
  }
  function fitMapToScope(mapInstance) {
    var mapEl = mapInstance || state.mapAssessment || state.mapBccr || state.mapProblem;
    if (!mapEl) return;
    try {
      if (typeof mapEl.invalidateSize === 'function') {
        mapEl.invalidateSize();
      }
      // 1. Specific block selected (not 'all')
      if (state.block && state.block !== 'all') {
        var key = (state.estate || 'TNKE') + '|' + (state.division || 'DIVISI 1') + '|' + state.block;
        var targetL = state.featureLayersByKey ? state.featureLayersByKey[key] : null;
        if (!targetL && state.featureLayersByKey) {
          Object.keys(state.featureLayersByKey).forEach(function (k) {
            if (k.indexOf('|' + state.block) >= 0) {
              targetL = state.featureLayersByKey[k];
            }
          });
        }
        if (targetL && targetL.getBounds) {
          mapEl.fitBounds(targetL.getBounds(), {
            paddingTopLeft: [50, 50],
            paddingBottomRight: [state.isDrawerOpen ? 320 : 50, 50],
            maxZoom: 16
          });
          return;
        }
      }
      // 2. Specific division selected (not 'all')
      if (state.division && state.division !== 'all') {
        var divBounds = L.latLngBounds([]);
        if (state.featureLayersByKey && Object.keys(state.featureLayersByKey).length > 0) {
          Object.keys(state.featureLayersByKey).forEach(function (k) {
            if (k.indexOf('|' + state.division + '|') >= 0 && state.featureLayersByKey[k].getBounds) {
              divBounds.extend(state.featureLayersByKey[k].getBounds());
            }
          });
        }
        if (!divBounds.isValid() && window.TNKE_GEOJSON && window.TNKE_GEOJSON.features) {
          window.TNKE_GEOJSON.features.forEach(function (feat) {
            if (feat.properties && feat.properties.divisi === state.division) {
              var tempL = L.geoJSON(feat);
              if (tempL.getBounds().isValid()) {
                divBounds.extend(tempL.getBounds());
              }
            }
          });
        }
        if (divBounds.isValid()) {
          mapEl.fitBounds(divBounds, { padding: [30, 30] });
          return;
        }
      }
      // 3. Estate level / All Division / All Block -> Fit entire Estate GeoJSON Layer
      if (state.assessmentGeoJsonLayer && state.assessmentGeoJsonLayer.getBounds) {
        var bounds = state.assessmentGeoJsonLayer.getBounds();
        if (bounds.isValid()) {
          mapEl.fitBounds(bounds, { padding: [25, 25] });
          return;
        }
      }
      if (window.TNKE_GEOJSON && window.TNKE_GEOJSON.features) {
        var tempL = L.geoJSON(window.TNKE_GEOJSON);
        if (tempL.getBounds().isValid()) {
          mapEl.fitBounds(tempL.getBounds(), { padding: [25, 25] });
        }
      }
    } catch (err) {
      console.warn('fitMapToScope error:', err);
    }
  }
  function switchView(viewName, updateHash) {
    // Map legacy shortcuts/aliases to main menus and subtabs
    var viewAliases = {
      map: { main: 'mapCoverage' },
      'map-coverage': { main: 'mapCoverage' },
      mapCoverage: { main: 'mapCoverage' },
      bccr: { main: 'production', subtab: 'subtabProdBccr' },
      trend: { main: 'production', subtab: 'subtabProdYield' },
      analysis: { main: 'production', subtab: 'subtabProdAnalysis' },
      division: { main: 'reports', subtab: 'subtabReportsDivision' },
      docs: { main: 'action', subtab: 'subtabActionDocs' },
      asesmen: { main: 'tagging', subtab: 'subtabTaggingAsesmen' }
    };
    var activeMain = viewName;
    var targetSubtab = null;
    if (viewAliases[viewName]) {
      activeMain = viewAliases[viewName].main;
      targetSubtab = viewAliases[viewName].subtab;
    }
    if (viewName === 'dashboard' && !targetSubtab) {
      targetSubtab = state.activeObsTab || 'kegiatanDivisi';
    }
    var prevView = state.currentView;
    if (prevView && prevView !== activeMain) {
      pushNavHistory(prevView, state.activeDashCard || 'observation');
    }
    state.currentView = activeMain;
    if (updateHash !== false) {
      window.location.hash = activeMain === 'mapCoverage' ? '#map-coverage' : ('#' + viewName);
    }
    // Update active navbar
    var navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    navItems.forEach(function (btn) {
      var dView = btn.getAttribute('data-view');
      if (dView === activeMain || (activeMain === 'mapCoverage' && (dView === 'mapCoverage' || dView === 'map'))) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    // Update active view panel
    var panels = document.querySelectorAll('.view-panel');
    panels.forEach(function (panel) {
      panel.classList.remove('active-view');
    });
    var targetPanelId = 'view' + activeMain.charAt(0).toUpperCase() + activeMain.slice(1);
    var targetPanel = document.getElementById(targetPanelId);
    if (targetPanel) {
      targetPanel.classList.add('active-view');
    }
    // Invalidate and fit map if switching to standalone Map & Coverage view
    if (activeMain === 'mapCoverage') {
      setTimeout(function () {
        if (state.mapAssessment) {
          state.mapAssessment.invalidateSize();
          fitMapToScope(state.mapAssessment);
        }
      }, 80);
    }
    // Switch Observasi tabs if on Dashboard
    if (activeMain === 'dashboard' && targetSubtab) {
      switchObsTab(targetSubtab);
    }
    // Switch subtab inside the active panel if present
    if (targetPanel) {
      var bar = targetPanel.querySelector('.view-subtabs-bar');
      if (bar) {
        var subtabBtns = bar.querySelectorAll('.subtab-btn');
        var matchingBtn = null;
        if (targetSubtab) {
          matchingBtn = bar.querySelector('[data-subtab="' + targetSubtab + '"]');
        }
        if (!matchingBtn && subtabBtns.length > 0) {
          matchingBtn = subtabBtns[0];
          targetSubtab = matchingBtn.getAttribute('data-subtab');
        }
        if (matchingBtn) {
          subtabBtns.forEach(function (b) { b.classList.remove('active'); });
          matchingBtn.classList.add('active');
          targetPanel.querySelectorAll('.subtab-content').forEach(function (content) {
            content.style.display = content.id === targetSubtab ? 'block' : 'none';
          });
        }
      }
    }
    // Update Breadcrumb and Header Title
    var crumb = document.getElementById('headerCrumb');
    var title = document.getElementById('pageTitle');
    var titles = {
      dashboard: { crumb: (state.estate || 'TNKE') + ' ESTATE · RINGKASAN OPERASIONAL', title: 'Dashboard' },
      mapCoverage: { crumb: (state.estate || 'TNKE') + ' ESTATE · VISUALISASI MAP & COVERAGE', title: 'Map & Coverage Observasi' },
      'map-coverage': { crumb: (state.estate || 'TNKE') + ' ESTATE · VISUALISASI MAP & COVERAGE', title: 'Map & Coverage Observasi' },
      map: { crumb: (state.estate || 'TNKE') + ' ESTATE · VISUALISASI MAP & COVERAGE', title: 'Map & Coverage Observasi' },
      tagging: { crumb: 'VERIFIKASI & MONITORING · PROBLEM TAGGING', title: 'Problem Tagging & Antrean Verifikasi' },
      action: { crumb: 'OPERASIONAL · ACTION PLAN MANAGEMENT', title: 'Perencanaan, Realisasi & Verifikasi Action Plan' },
      reports: { crumb: 'ANALITIK & REKAPITULASI · REPORTS & ANALYTICS', title: 'Laporan Komprehensif & Analisis Tren Masalah' },
      production: { crumb: 'PRODUKSI & KINERJA · PRODUCTION & BCCR LINKAGE', title: 'Kinerja Produksi, BCCR & Proyeksi Pemulihan' },
      admin: { crumb: 'PENGATURAN SISTEM · ADMINISTRATION', title: 'Master Data Standar & Integrasi Sistem' },
      // Aliases
      bccr: { crumb: 'PRODUKSI & KINERJA · REKAP BCCR', title: 'Rekap Distribusi BCCR YTD' },
      trend: { crumb: 'PRODUKSI · TIMELINE 24 BULAN', title: 'Trend Produksi & Proyeksi' },
      analysis: { crumb: 'AGRONOMI · ANALISA BLOK', title: 'Detail Analisa BCCR & Rotasi' },
      division: { crumb: 'REPORTS & ANALYTICS · KOMPARASI DIVISI', title: 'Rekap Pekerjaan per Divisi' },
      docs: { crumb: 'ACTION PLAN · DOKUMENTASI LAPANGAN', title: 'Dokumentasi Sebelum vs Sesudah' },
      asesmen: { crumb: 'PROBLEM TAGGING · ASESMEN BLOK', title: 'Asesmen Blok & Pasar Pikul' }
    };
    if (titles[viewName] || titles[activeMain]) {
      var info = titles[viewName] || titles[activeMain];
      if (crumb) crumb.textContent = info.crumb;
      if (title) title.textContent = info.title;
    }
    // Toggle header filter items for Block & Activity when on Dashboard vs Map & Coverage
    var blkFilterEl = document.getElementById('blockFilter');
    var actFilterEl = document.getElementById('activityFilter');
    var blkItem = blkFilterEl ? blkFilterEl.closest('.filter-item') : null;
    var actItem = actFilterEl ? actFilterEl.closest('.filter-item') : null;
    if (activeMain === 'dashboard') {
      if (blkItem) blkItem.style.display = 'none';
      if (actItem) actItem.style.display = 'none';
    } else {
      if (blkItem) blkItem.style.display = '';
      if (actItem) actItem.style.display = '';
    }
    // Render / refresh view data if needed
    if (activeMain === 'dashboard') {
      try { renderSummaryDashboardCards(); } catch (e) { }
    }
    if (activeMain === 'tagging' || viewName === 'asesmen') {
      try { renderAsesmenView(); } catch (e) { }
    }
    if (activeMain === 'reports' || viewName === 'division') {
      try { renderDivisionView(); } catch (e) { }
    }
    if (activeMain === 'production') {
      try { renderBccrMatrix(); } catch (e) { }
      try { renderAnalysisTable(); } catch (e) { }
      if (window.SPT_YIELD && window.SPT_YIELD.renderTrendTimeline) {
        try { window.SPT_YIELD.renderTrendTimeline(state.block || 'S-28'); } catch (e) { }
      }
    }
    // Trigger Leaflet invalidateSize when switching back to dashboard or map views
    if (activeMain === 'dashboard' || activeMain === 'mapCoverage' || activeMain === 'map') {
      setTimeout(function () {
        if (state.mapAssessment) state.mapAssessment.invalidateSize();
        if (state.mapProblem) state.mapProblem.invalidateSize();
        // mapBCCR lives inside subtabMapBccr – invalidate only if that subtab is active
        var mapBccrEl = document.getElementById('subtabMapBccr');
        if (state.mapBccr && mapBccrEl && mapBccrEl.style.display !== 'none') {
          state.mapBccr.invalidateSize();
        }
      }, 150);
    }
  }
  function bindSubtabs() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.subtab-btn');
      if (!btn) return;
      var bar = btn.closest('.view-subtabs-bar');
      var container = btn.closest('.view-panel');
      if (!bar || !container) return;
      var targetId = btn.getAttribute('data-subtab');
      bar.querySelectorAll('.subtab-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      // Dashboard: Coverage Bulanan <-> Aktivitas Harian (wrappers are not .subtab-content)
      if (btn.id === 'subtabCoverageBulanan' || btn.id === 'subtabAktivitasHarian') {
        var isDaily = btn.id === 'subtabAktivitasHarian';
        var wMonthly = document.getElementById('wrapperCoverageBulanan');
        var wDaily = document.getElementById('wrapperAktivitasHarian');
        if (wMonthly) wMonthly.style.display = isDaily ? 'none' : 'flex';
        if (wDaily) wDaily.style.display = isDaily ? 'flex' : 'none';
        if (isDaily) {
          try { renderDailyActivityView(); } catch (err) { console.error('renderDailyActivityView failed:', err); }
        } else {
          setTimeout(function () { if (state.mapAssessment) state.mapAssessment.invalidateSize(); }, 60);
        }
        return;
      }
      container.querySelectorAll('.subtab-content').forEach(function (panel) {
        panel.style.display = panel.id === targetId ? 'block' : 'none';
      });
      // Special re-renders when switching subtabs
      if (targetId === 'subtabProdYield' && window.SPT_YIELD && window.SPT_YIELD.renderTrendTimeline) {
        setTimeout(function () { window.SPT_YIELD.renderTrendTimeline(state.block || 'S-28'); }, 60);
      }
      if (targetId === 'subtabProdBccr') {
        setTimeout(function () { renderBccrMatrix(); }, 60);
      }
      if (targetId === 'subtabProdAnalysis') {
        setTimeout(function () { renderAnalysisTable(); }, 60);
      }
      if (targetId === 'subtabTaggingAsesmen') {
        setTimeout(function () { renderAsesmenView(); }, 60);
      }
      if (targetId === 'subtabTaggingAll') {
        setTimeout(function () { renderActionPlanTable(); }, 60);
      }
      if (targetId === 'subtabReportsDivision') {
        setTimeout(function () { renderDivisionView(); }, 60);
      }
      if (targetId === 'subtabReportsSummary') {
        setTimeout(function () { renderReportSummary && renderReportSummary(); }, 60);
      }
      if (targetId === 'subtabActionDocs') {
        setTimeout(function () { renderDocViewer(); }, 60);
      }
      if (targetId === 'subtabActionList') {
        setTimeout(function () { renderActionPlanTable(); }, 60);
      }
      if (targetId === 'subtabMapBccr') {
        setTimeout(function () {
          if (state.mapBccr) { state.mapBccr.invalidateSize(); }
        }, 150);
      }
    });
  }
  function bindNavigation() {
    var navBtns = document.querySelectorAll('[data-view]');
    navBtns.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var targetView = btn.getAttribute('data-view');
        if (targetView) {
          switchView(targetView, true);
        }
      });
    });
  }
  function getBlockDivisi(blok) {
    if (window.TNKE_GEOJSON && window.TNKE_GEOJSON.features) {
      for (var i = 0; i < window.TNKE_GEOJSON.features.length; i++) {
        var p = window.TNKE_GEOJSON.features[i].properties;
        if (p && p.blok === blok) return p.divisi || 'DIVISI 1';
      }
    }
    return 'DIVISI 1';
  }
  function bindFilters() {
    var actFilter = document.getElementById('activityFilter');
    if (actFilter) {
      actFilter.addEventListener('change', function () {
        state.activeActivityFilter = actFilter.value;
        if (state.geoJsonData) {
          renderGeoJsonLayers(state.geoJsonData);
        }
        updateAssessmentSummaryCards();
        renderDailyActivityView();
      });
    }
    var dStaffFilter = document.getElementById('dailyStaffFilter');
    if (dStaffFilter) {
      dStaffFilter.addEventListener('change', function () { renderDailyActivityView(); });
    }
    var dDateFilter = document.getElementById('dailyDateFilter');
    if (dDateFilter) {
      dDateFilter.addEventListener('change', function () { renderDailyActivityView(); });
    }
    var divSelect = document.getElementById('divisionFilter');
    var blkSelect = document.getElementById('blockFilter');
    var periodSelect = document.getElementById('periodFilter');
    var btnMapCov = document.getElementById('btnMapModeCoverage');
    if (btnMapCov) {
      btnMapCov.addEventListener('click', function () { switchMapMode('coverage'); });
    }
    var btnMapPrb = document.getElementById('btnMapModeProblem');
    if (btnMapPrb) {
      btnMapPrb.addEventListener('click', function () { switchMapMode('problem'); });
    }
    var selMapCat = document.getElementById('selProblemCategoryMap');
    if (selMapCat) {
      selMapCat.addEventListener('change', function () { changeProblemCategory(selMapCat.value); });
    }
    if (divSelect) {
      divSelect.value = state.division;
      divSelect.addEventListener('change', function () {
        state.division = divSelect.value;
        state.block = 'all';
        populateBlockFilter();
        onFilterChanged();
      });
    }
    if (blkSelect) {
      blkSelect.addEventListener('change', function () {
        state.block = blkSelect.value;
        onFilterChanged();
        if (state.block !== 'all') {
          var div = state.division !== 'all' ? state.division : getBlockDivisi(state.block);
          selectBlock(state.estate, div, state.block);
        }
      });
    }
    if (periodSelect) {
      periodSelect.addEventListener('change', function () {
        state.period = periodSelect.value;
        onFilterChanged();
      });
    }
    var btnGoDetail = document.getElementById('btnGoToMapCoverage');
    if (btnGoDetail) {
      btnGoDetail.addEventListener('click', function () {
        var actFilterEl = document.getElementById('activityFilter');
        if (actFilterEl) {
          actFilterEl.value = 'all';
          state.activeActivityFilter = 'all';
        }
        switchView('mapCoverage', true);
        var btnCoverage = document.getElementById('subtabCoverageBulanan');
        if (btnCoverage) {
          btnCoverage.click();
        }
        if (state.block !== 'all') {
          state.block = 'all';
          var blkSel = document.getElementById('blockFilter');
          if (blkSel) blkSel.value = 'all';
        }
        onFilterChanged();
        fitMapToScope(state.mapAssessment || state.mapBccr);
      });
    }
  }
    function populateBlockFilter() {
    var blkSelect = document.getElementById('blockFilter');
    if (!blkSelect) return;
    var currentVal = state.block;
    blkSelect.innerHTML = '<option value="all">All</option>';
    if (!window.TNKE_GEOJSON || !window.TNKE_GEOJSON.features) return;
    var uniqueBloks = {};
    window.TNKE_GEOJSON.features.forEach(function (feat) {
      var p = feat.properties || {};
      var div = p.divisi || 'DIVISI 1';
      var blk = p.blok || 'ALL';
      if (state.division !== 'all' && div !== state.division) return;
      if (!uniqueBloks[blk]) {
        uniqueBloks[blk] = div;
      }
    });
    var sortedBloks = Object.keys(uniqueBloks).sort(function (a, b) {
      return a.localeCompare(b, undefined, { numeric: true });
    });
    sortedBloks.forEach(function (blk) {
      var opt = document.createElement('option');
      opt.value = blk;
      opt.textContent = blk + ' (' + uniqueBloks[blk] + ')';
      blkSelect.appendChild(opt);
    });
    if (sortedBloks.indexOf(currentVal) !== -1) {
      blkSelect.value = currentVal;
    } else {
      blkSelect.value = 'all';
      state.block = 'all';
    }
  }
  function onFilterChanged() {
    updateAssessmentSummaryCards();
    renderSummaryDashboardCards();
    if (state.geoJsonData) {
      renderGeoJsonLayers(state.geoJsonData);
    }
    if (state.isDrawerOpen && state.selectedBlockKey) {
      var parts = state.selectedBlockKey.split('|');
      var selDiv = parts[1];
      var selBlk = parts[2];
      if ((state.division !== 'all' && selDiv !== state.division) || (state.block !== 'all' && selBlk !== state.block)) {
        closeDrawer();
      }
    }
    if (state.currentView === 'mapCoverage' || state.currentView === 'map') {
      fitMapToScope(state.mapAssessment || state.mapBccr);
    }
  }
  // =========================================================================
  // VIEW 1: DASHBOARD RENDERING
  // =========================================================================
  function getFilteredBlocks() {
    var all = window.SPT_DATA.ALL_BLOCKS || [];
    if (state.division === 'all' && state.block === 'all') return all;
    if (state.division !== 'all' && state.block === 'all') {
      return all.filter(function (b) { return b.divisi === state.division; });
    }
    if (state.block !== 'all') {
      return all.filter(function (b) { return b.blok === state.block; });
    }
    return all;
  }
  function getFilteredIssues() {
    var all = (state.allFindings && state.allFindings.length > 0)
      ? state.allFindings
      : (window.SPT_DATA ? window.SPT_DATA.ACTION_PLANS || [] : []);
    if (state.division === 'all' && state.block === 'all') return all;
    if (state.division !== 'all' && state.block === 'all') {
      return all.filter(function (iss) { return iss.divisi === state.division; });
    }
    if (state.block !== 'all') {
      return all.filter(function (iss) { return iss.blok === state.block; });
    }
    return all;
  }
  function renderDashboardWidgets() {
    if (!window.SPT_DATA) return;
    var blocks = getFilteredBlocks();
    var issues = getFilteredIssues();
    // 1. Calculate Aggregate KPIs
    var totalActual = 0;
    var totalPotency = 0;
    var totalLuas = 0;
    blocks.forEach(function (b) {
      totalActual += b.actualYTD * b.luas;
      totalPotency += b.potencyYTD * b.luas;
      totalLuas += b.luas;
    });
    var avgActual = totalLuas > 0 ? totalActual / totalLuas : 0;
    var avgPotency = totalLuas > 0 ? totalPotency / totalLuas : 0;
    var bccrPct = avgPotency > 0 ? (avgActual / avgPotency) * 100 : 0;
    var gapVal = avgActual - avgPotency;
    var openCount = issues.filter(function (i) { return i.status !== 'Selesai'; }).length;
    var overdueCount = issues.filter(function (i) { return i.overdue; }).length;
    var verifiedProgressSum = 0;
    issues.forEach(function (i) {
      verifiedProgressSum += i.progress;
    });
    var avgActionProgress = issues.length > 0 ? verifiedProgressSum / issues.length : 100;
    // Update Top 4 Cards
    var bccrValEl = document.getElementById('kpiBccrValue');
    var bccrBadgeEl = document.getElementById('kpiBccrBadge');
    var bccrSubEl = document.getElementById('kpiBccrSubtext');
    var bccrGaugeEl = document.getElementById('bccrGaugePath');
    if (bccrValEl) bccrValEl.textContent = formatNum(bccrPct, 1) + '%';
    if (bccrBadgeEl) {
      bccrBadgeEl.textContent = window.SPT_DATA.getBCCRLegendLabel(bccrPct);
      bccrBadgeEl.style.backgroundColor = window.SPT_DATA.getBCCRColor(bccrPct);
      bccrBadgeEl.style.color = (bccrPct >= 80 && bccrPct < 90) || (bccrPct >= 70 && bccrPct < 80) ? '#000' : '#fff';
    }
    if (bccrSubEl) {
      bccrSubEl.textContent = 'Gap: ' + (gapVal >= 0 ? '+' : '') + formatNum(gapVal, 2) + ' ton/ha vs potensi';
    }
    if (bccrGaugeEl) {
      var dash = Math.min(100, Math.max(0, bccrPct));
      bccrGaugeEl.setAttribute('stroke-dasharray', dash + ', 100');
      bccrGaugeEl.setAttribute('stroke', window.SPT_DATA.getBCCRColor(bccrPct));
    }
    var actualEl = document.getElementById('kpiActualValue');
    var potencyEl = document.getElementById('kpiPotencyValue');
    if (actualEl) actualEl.textContent = formatNum(avgActual, 2);
    if (potencyEl) potencyEl.textContent = formatNum(avgPotency, 2);
    var openEl = document.getElementById('kpiOpenIssuesValue');
    var overdueEl = document.getElementById('kpiOverdueBadge');
    if (openEl) openEl.textContent = openCount;
    if (overdueEl) {
      overdueEl.textContent = overdueCount + ' Lewat Tenggat';
      overdueEl.style.display = overdueCount > 0 ? 'inline-block' : 'none';
    }
    var actionEl = document.getElementById('kpiActionValue');
    if (actionEl) actionEl.textContent = formatNum(avgActionProgress, 1) + '%';
    // 2. Action Plan Prioritas (Ranked Horizontal Bars)
    renderActionPriorityList(issues);
    // 3. YPH YTD 3-Year Comparison
    renderYphComparison(avgActual);
    // 4. Permasalahan Utama (Top Issues)
    renderTopIssuesList(issues);
    // 5. Mini Production Outlook Chart
    renderMiniOutlookChart();
  }
  function renderActionPriorityList(issues) {
    var container = document.getElementById('actionPriorityList');
    if (!container || !window.SPT_DATA) return;
    // Group issues by Problem and compute progress
    var map = {};
    issues.forEach(function (iss) {
      if (!map[iss.problem]) {
        map[iss.problem] = {
          problem: iss.problem,
          unit: iss.unit,
          count: 0,
          totalProgress: 0,
          volInv: 0,
          volReal: 0,
          sensitivity: iss.sensitivity
        };
      }
      map[iss.problem].count += 1;
      map[iss.problem].totalProgress += iss.progress;
      map[iss.problem].volInv += iss.volumeInventarisasi;
      map[iss.problem].volReal += iss.realisasiTerverifikasi;
    });
    var list = Object.values(map);
    list.sort(function (a, b) {
      // Prioritize Major then lower progress
      if (a.sensitivity === 'Major' && b.sensitivity !== 'Major') return -1;
      if (a.sensitivity !== 'Major' && b.sensitivity === 'Major') return 1;
      return (a.totalProgress / a.count) - (b.totalProgress / b.count);
    });
    var html = '';
    list.slice(0, 5).forEach(function (item) {
      var avgProg = Math.round(item.totalProgress / item.count);
      var progClass = avgProg >= 80 ? 'high' : (avgProg >= 60 ? 'mid' : '');
      html += '<div class="priority-action-row">' +
        '<div class="action-row-meta">' +
          '<span class="action-name" title="' + item.problem + '">' + item.problem + '</span>' +
          '<span class="action-vol">' + formatNum(item.volReal, 0) + ' / ' + formatNum(item.volInv, 0) + ' ' + item.unit + ' (' + avgProg + '%)</span>' +
        '</div>' +
        '<div class="bar-track">' +
          '<div class="bar-progress ' + progClass + '" style="width: ' + avgProg + '%"></div>' +
        '</div>' +
      '</div>';
    });
    if (list.length === 0) {
      html = '<div style="padding:10px;text-align:center;color:var(--text-muted);font-size:11px;">Tidak ada temuan aktif pada filter ini.</div>';
    }
    container.innerHTML = html;
  }
  function renderYphComparison(currentActual) {
    var container = document.getElementById('yphComparisonChart');
    if (!container) return;
    // 3-Year Cut-off comparison: 2024, 2025, 2026
    var data = [
      { year: '2024 (Agu)', val: 16.4, color: '#9CA3AF' },
      { year: '2025 (Agu)', val: 17.1, color: '#6B7280' },
      { year: '2026 (Agu)', val: currentActual || 18.2, color: '#C90016' }
    ];
    var maxVal = 24.0;
    var svg = '<svg width="100%" height="100%" viewBox="0 0 280 110" preserveAspectRatio="none">';
    svg += '<line x1="20" y1="90" x2="265" y2="90" stroke="#E5E7EB" stroke-width="1"/>';
    svg += '<line x1="20" y1="50" x2="265" y2="50" stroke="#F3F4F6" stroke-dasharray="3,3" stroke-width="1"/>';
    svg += '<text x="18" y="52" fill="#9CA3AF" font-size="8" text-anchor="end">12</text>';
    svg += '<text x="18" y="15" fill="#9CA3AF" font-size="8" text-anchor="end">24</text>';
    var barWidth = 42;
    var spacing = 80;
    data.forEach(function (d, i) {
      var x = 40 + (i * spacing);
      var h = (d.val / maxVal) * 75;
      var y = 90 - h;
      svg += '<rect x="' + x + '" y="' + y + '" width="' + barWidth + '" height="' + h + '" fill="' + d.color + '" rx="3"/>';
      svg += '<text x="' + (x + barWidth / 2) + '" y="' + (y - 4) + '" fill="#1F2937" font-size="9.5" font-weight="700" text-anchor="middle">' + formatNum(d.val, 1) + '</text>';
      svg += '<text x="' + (x + barWidth / 2) + '" y="102" fill="#4B5563" font-size="9" font-weight="600" text-anchor="middle">' + d.year + '</text>';
    });
    svg += '</svg>';
    container.innerHTML = svg;
  }
  function renderTopIssuesList(issues) {
    var container = document.getElementById('dashboardTopIssues');
    if (!container) return;
    // Filter open, sort by Overdue, then Major
    var openIssues = issues.filter(function (i) { return i.status !== 'Selesai'; });
    openIssues.sort(function (a, b) {
      if (a.overdue && !b.overdue) return -1;
      if (!a.overdue && b.overdue) return 1;
      if (a.sensitivity === 'Major' && b.sensitivity !== 'Major') return -1;
      if (a.sensitivity !== 'Major' && b.sensitivity === 'Major') return 1;
      return 0;
    });
    var html = '';
    openIssues.slice(0, 5).forEach(function (iss) {
      var badgeClass = iss.sensitivity === 'Major' ? 'issue-badge-major' : 'issue-badge-minor';
      html += '<div class="issue-compact-item" data-id="' + iss.id + '">' +
        '<div class="issue-left">' +
          '<span class="' + badgeClass + '">' + iss.sensitivity + '</span>' +
          '<div class="issue-info">' +
            '<span class="issue-name" title="' + iss.problem + '">' + iss.problem + '</span>' +
            '<span class="issue-loc">' + iss.divisi + ' · Blok ' + iss.blok + ' (' + iss.volumeInventarisasi + ' ' + iss.unit + ')</span>' +
          '</div>' +
        '</div>' +
        '<div class="issue-right">' +
          (iss.overdue ? '<span class="badge-overdue-sm">Lewat tenggat</span>' : '') +
          '<span style="font-size:10px;font-weight:700;color:var(--text-secondary);">' + iss.progress + '%</span>' +
        '</div>' +
      '</div>';
    });
    if (openIssues.length === 0) {
      html = '<div style="padding:10px;text-align:center;color:var(--text-muted);font-size:11px;">Tidak ada temuan terbuka.</div>';
    }
    container.innerHTML = html;
    // Bind click to open drawer
    var items = container.querySelectorAll('.issue-compact-item');
    items.forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-id');
        openActionDrawer(id);
      });
    });
  }
  function renderMiniOutlookChart() {
    var container = document.getElementById('miniOutlookChart');
    if (!container) return;
    var yieldData = (window.SPT_YIELD && window.SPT_YIELD.getYieldTimeline)
      ? window.SPT_YIELD.getYieldTimeline(state.division, state.block)
      : null;
    var timeline = yieldData ? yieldData.timeline : [];
    if (!timeline || timeline.length === 0) return;
    var bccrVal = yieldData.cutoffBccr || 0;
    var bccrColor = (window.SPT_DATA && window.SPT_DATA.getBCCRColor) ? window.SPT_DATA.getBCCRColor(bccrVal) : '#339966';
    var bccrTextColor = (bccrVal >= 70 && bccrVal < 90) ? '#0F172A' : '#FFFFFF';
    var allVals = [];
    timeline.forEach(function (pt) {
      if (pt.actualMoving !== null) allVals.push(pt.actualMoving);
      if (pt.projectionMoving !== null) allVals.push(pt.projectionMoving);
      if (pt.potencyMoving !== null) allVals.push(pt.potencyMoving);
    });
    var dataMin = allVals.length > 0 ? Math.min.apply(null, allVals) : 16.0;
    var dataMax = allVals.length > 0 ? Math.max.apply(null, allVals) : 32.0;
    var minVal = Math.max(0, Math.floor((dataMin - 1.5) / 4) * 4);
    if (minVal > 12.0) minVal = 12.0;
    var maxVal = Math.max(32.0, Math.ceil((dataMax + 1.5) / 4) * 4);
    var w = 310;
    var h = 94;
    var padLeft = 24;
    var padRight = 8;
    var padBottom = 16;
    var padTop = 6;
    var chartW = w - padLeft - padRight;
    var chartH = h - padBottom - padTop;
    function clampMiniY(val) {
      var y = padTop + chartH - (((val - minVal) / (maxVal - minVal)) * chartH);
      return Math.max(padTop, Math.min(padTop + chartH, y));
    }
    var svg = '<svg width="100%" height="100%" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">';
    // Grid Lines
    var gridVals = [];
    for (var g = minVal; g <= maxVal; g += 4) {
      gridVals.push(g);
    }
    gridVals.forEach(function (gVal) {
      var gY = clampMiniY(gVal);
      svg += '<line x1="' + padLeft + '" y1="' + gY + '" x2="' + (w - padRight) + '" y2="' + gY + '" stroke="#E2E8F0" stroke-width="0.8"/>';
      svg += '<text x="' + (padLeft - 3) + '" y="' + (gY + 2.5) + '" fill="#94A3B8" font-size="6.5" font-weight="600" text-anchor="end">' + gVal + '</text>';
    });
    var step = chartW / (timeline.length - 1);
    var cutoffX = padLeft + (11 * step);
    // Shaded regions
    var synthW = 4 * step; // Aug 25 - Dec 25
    svg += '<rect x="' + padLeft + '" y="' + padTop + '" width="' + synthW + '" height="' + chartH + '" fill="rgba(100, 116, 139, 0.04)"/>';
    svg += '<rect x="' + cutoffX + '" y="' + padTop + '" width="' + (chartW - (11 * step)) + '" height="' + chartH + '" fill="rgba(245, 158, 11, 0.08)"/>';
    var actPoints = [];
    var prjPoints = [];
    var potPoints = [];
    timeline.forEach(function (pt, i) {
      var x = padLeft + (i * step);
      var potY = clampMiniY(pt.potencyMoving);
      potPoints.push(x + ',' + potY);
      if (pt.actualMoving !== null) {
        var actY = clampMiniY(pt.actualMoving);
        actPoints.push(x + ',' + actY);
        if (pt.isCutoff) {
          prjPoints.push(x + ',' + actY);
        }
      } else if (pt.projectionMoving !== null) {
        var prjY = clampMiniY(pt.projectionMoving);
        prjPoints.push(x + ',' + prjY);
      }
    });
    // Polylines
    svg += '<polyline points="' + potPoints.join(' ') + '" fill="none" stroke="#64748B" stroke-width="1.5"/>';
    svg += '<polyline points="' + actPoints.join(' ') + '" fill="none" stroke="#C90016" stroke-width="2.2"/>';
    svg += '<polyline points="' + prjPoints.join(' ') + '" fill="none" stroke="#F59E0B" stroke-width="2.2" stroke-dasharray="3.5,2.5"/>';
    // Cut-off Vertical Line
    svg += '<line x1="' + cutoffX + '" y1="' + padTop + '" x2="' + cutoffX + '" y2="' + (chartH + padTop) + '" stroke="#111827" stroke-width="1.4" stroke-dasharray="2.5,2"/>';
    // Interactive Dots
    timeline.forEach(function (pt, i) {
      var x = padLeft + (i * step);
      if (pt.actualMoving !== null) {
        var actY = clampMiniY(pt.actualMoving);
        var isSynth = pt.provenance === 'syntheticHistorical';
        var r = pt.isCutoff ? 4.5 : (isSynth ? 2.5 : 3.0);
        var fill = pt.isCutoff ? '#C90016' : (isSynth ? '#F8FAFC' : '#C90016');
        var stroke = pt.isCutoff ? '#FDE047' : (isSynth ? '#64748B' : '#FFFFFF');
        var strokeW = pt.isCutoff ? 2.0 : (isSynth ? 1.2 : 1.0);
        svg += '<circle cx="' + x + '" cy="' + actY + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + strokeW + '" style="cursor:pointer;">' +
          '<title>' + pt.monthLabel + ' (' + pt.monthKey + ')\nActual Moving: ' + formatNum(pt.actualMoving, 2) + ' Ton/Ha\nPotensi: ' + formatNum(pt.potencyMoving, 2) + ' Ton/Ha\nBCCR: ' + formatNum(pt.bccrRatio, 2) + '%\nAsal: ' + pt.provenanceLabel + '</title>' +
        '</circle>';
      } else if (pt.projectionMoving !== null) {
        var prjY = clampMiniY(pt.projectionMoving);
        svg += '<circle cx="' + x + '" cy="' + prjY + '" r="3.0" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.0" style="cursor:pointer;">' +
          '<title>' + pt.monthLabel + ' (' + pt.monthKey + ')\nProyeksi Moving: ' + formatNum(pt.projectionMoving, 2) + ' Ton/Ha\nPotensi: ' + formatNum(pt.potencyMoving, 2) + ' Ton/Ha\nBCCR: ' + formatNum(pt.bccrRatio, 2) + '%\nAsal: ' + pt.provenanceLabel + '</title>' +
        '</circle>';
      }
    });
    // Month X-Labels
    svg += '<text x="' + padLeft + '" y="' + (h - 2) + '" fill="#64748B" font-size="7.5" font-weight="600">Agu 25</text>';
    svg += '<text x="' + cutoffX + '" y="' + (h - 2) + '" fill="#C90016" font-size="7.5" font-weight="800" text-anchor="middle">Jul 26 (Cut-off)</text>';
    svg += '<text x="' + (w - padRight) + '" y="' + (h - 2) + '" fill="#D97706" font-size="7.5" font-weight="700" text-anchor="end">Jul 27</text>';
    svg += '</svg>';
    var html = '<div style="display:flex;flex-direction:column;height:100%;justify-content:space-between;">' +
      // Stat Chip Row
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:3px;padding:2px 6px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:4px;">' +
        '<span style="font-size:9.5px;font-weight:700;color:#1E293B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="' + yieldData.title + '">' +
          yieldData.title +
        '</span>' +
        '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
          '<span style="font-size:9px;color:#64748B;">Cut-off: <strong style="color:#C90016;">' + formatNum(yieldData.cutoffActual, 1) + '</strong> / <span style="color:#475569;">' + formatNum(yieldData.cutoffPotency, 1) + '</span></span>' +
          '<span style="font-size:8.5px;font-weight:800;padding:1px 5px;border-radius:3px;background:' + bccrColor + ';color:' + bccrTextColor + ';">' + formatNum(yieldData.cutoffBccr, 1) + '%</span>' +
        '</div>' +
      '</div>' +
      // Mini Legend
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:0 2px;margin-bottom:2px;font-size:8.5px;font-weight:600;color:#64748B;">' +
        '<span style="display:inline-flex;align-items:center;gap:3px;"><i style="display:inline-block;width:10px;height:2.5px;background:#C90016;"></i>Aktual</span>' +
        '<span style="display:inline-flex;align-items:center;gap:3px;"><i style="display:inline-block;width:10px;height:2px;background:#64748B;"></i>Potensi</span>' +
        '<span style="display:inline-flex;align-items:center;gap:3px;"><i style="display:inline-block;width:10px;height:2.5px;background:#F59E0B;border-top:1px dashed #F59E0B;"></i>Proyeksi</span>' +
        '<span style="display:inline-flex;align-items:center;gap:3px;"><i style="display:inline-block;width:2px;height:8px;background:#111827;"></i>Cut-off</span>' +
      '</div>' +
      // SVG Chart Container
      '<div style="flex:1;min-height:72px;position:relative;">' + svg + '</div>' +
    '</div>';
    container.innerHTML = html;
  }
  // =========================================================================
  // VIEW 2: REKAP BCCR MATRIX RENDERING
  // =========================================================================
  function renderBccrMatrix() {
    var table = document.getElementById('bccrMatrixTable');
    if (!table || !window.SPT_DATA) return;
    var rekap = window.SPT_DATA.REKAP_BCCR;
    if (!rekap) {
      console.warn('REKAP_BCCR data belum siap');
      return;
    }
    var divKey = state.division === 'all' ? 'ALL' : state.division;
    var matrixData = rekap[divKey] || rekap['ALL'];
    if (!matrixData || !Array.isArray(matrixData.months)) return;
    var html = '<thead><tr><th class="col-1 sticky-col">Range BCCR</th>';
    matrixData.months.forEach(function (m) {
      html += '<th>' + m + '</th>';
    });
    html += '</tr></thead><tbody>';
    matrixData.rows.forEach(function (r, rIdx) {
      html += '<tr><td class="col-1 sticky-col"><span class="matrix-range-header"><i style="background:' + r.color + '"></i>' + r.range + '</span></td>';
      r.months.forEach(function (val, cIdx) {
        html += '<td class="matrix-cell" data-range="' + r.range + '" data-month="' + matrixData.months[cIdx] + '">' + val + '</td>';
      });
      html += '</tr>';
    });
    // Total Row
    html += '<tr style="font-weight:700;background:#F1F5F9;"><td class="col-1 sticky-col">Total Blok</td>';
    for (var c = 0; c < matrixData.months.length; c++) {
      html += '<td style="text-align:center;">' + matrixData.totalBlocks + '</td>';
    }
    html += '</tr>';
    // U80 Row
    html += '<tr style="font-weight:700;background:#FEF2F2;color:#991B1B;"><td class="col-1 sticky-col">U80 (&lt;80%)</td>';
    matrixData.u80.forEach(function (item) {
      html += '<td style="text-align:center;">' + item.count + ' <small>(' + item.pct + '%)</small></td>';
    });
    html += '</tr>';
    // A80 Row
    html += '<tr style="font-weight:700;background:#F0FDF4;color:#166534;"><td class="col-1 sticky-col">A80 (≥80%)</td>';
    matrixData.a80.forEach(function (item) {
      html += '<td style="text-align:center;">' + item.count + ' <small>(' + item.pct + '%)</small></td>';
    });
    html += '</tr>';
    html += '</tbody>';
    table.innerHTML = html;
    // Bind cell click drilldown
    var cells = table.querySelectorAll('.matrix-cell');
    cells.forEach(function (td) {
      td.addEventListener('click', function () {
        var range = td.getAttribute('data-range');
        var month = td.getAttribute('data-month');
        openBccrCellDrilldown(range, month);
      });
    });
  }
  function openBccrCellDrilldown(range, month) {
    var drillCard = document.getElementById('bccrCellDrilldown');
    var titleEl = document.getElementById('drilldownTitle');
    var contentEl = document.getElementById('drilldownContent');
    if (!drillCard || !titleEl || !contentEl) return;
    titleEl.textContent = 'Daftar Blok pada Rentang ' + range + ' (' + month + ') — ' + (state.division === 'all' ? 'Semua Divisi' : state.division);
    var filtered = getFilteredBlocks().filter(function (b) {
      return b.bccrRange === range;
    });
    if (filtered.length === 0) {
      contentEl.innerHTML = '<p style="font-size:12px;color:var(--text-muted);">Tidak ada data blok pada rentang ini.</p>';
    } else {
      var html = '<div class="drilldown-tags">';
      filtered.forEach(function (b) {
        html += '<button class="block-tag-btn" data-blok="' + b.blok + '" data-divisi="' + b.divisi + '">' +
          '<i style="width:8px;height:8px;border-radius:2px;background:' + b.bccrColor + ';display:inline-block;"></i>' +
          b.divisi + ' · ' + b.blok + ' (' + b.bccrYTD + '%)' +
        '</button>';
      });
      html += '</div>';
      contentEl.innerHTML = html;
      // Bind click on tag to filter block
      var btns = contentEl.querySelectorAll('.block-tag-btn');
      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var blk = btn.getAttribute('data-blok');
          var div = btn.getAttribute('data-divisi');
          state.division = div;
          state.block = blk;
          var divSelect = document.getElementById('divisionFilter');
          if (divSelect) divSelect.value = div;
          populateBlockFilter();
          var blkSelect = document.getElementById('blockFilter');
          if (blkSelect) blkSelect.value = blk;
          onFilterChanged();
          switchView('analysis', true);
          showToast('Filter diarahkan ke Blok ' + blk);
        });
      });
    }
    drillCard.style.display = 'block';
  }
  // =========================================================================
  // VIEW 3: MONITORING ACTION PLAN TABLE
  // =========================================================================
  function bindActionPlanFilters() {
    var probFilter = document.getElementById('filterProblem');
    var sensFilter = document.getElementById('filterSensitivity');
    var statFilter = document.getElementById('filterStatus');
    var overFilter = document.getElementById('filterOverdue');
    var searchInput = document.getElementById('searchActionInput');
    if (probFilter && window.SPT_DATA) {
      probFilter.innerHTML = '<option value="all">Semua Problem (16)</option>';
      window.SPT_DATA.MASTER_PROBLEMS.forEach(function (p) {
        var opt = document.createElement('option');
        opt.value = p.problem;
        opt.textContent = p.problem;
        probFilter.appendChild(opt);
      });
      probFilter.addEventListener('change', renderActionPlanTable);
    }
    if (sensFilter) sensFilter.addEventListener('change', renderActionPlanTable);
    if (statFilter) statFilter.addEventListener('change', renderActionPlanTable);
    if (overFilter) overFilter.addEventListener('change', renderActionPlanTable);
    if (searchInput) searchInput.addEventListener('input', renderActionPlanTable);
  }
  function renderActionPlanTable() {
    var tbody = document.getElementById('actionPlanTableBody');
    var countBadge = document.getElementById('actionTableCountBadge');
    if (!tbody || !window.SPT_DATA) return;
    var issues = getFilteredIssues();
    var probVal = document.getElementById('filterProblem') ? document.getElementById('filterProblem').value : 'all';
    var sensVal = document.getElementById('filterSensitivity') ? document.getElementById('filterSensitivity').value : 'all';
    var statVal = document.getElementById('filterStatus') ? document.getElementById('filterStatus').value : 'all';
    var overVal = document.getElementById('filterOverdue') ? document.getElementById('filterOverdue').value : 'all';
    var query = document.getElementById('searchActionInput') ? document.getElementById('searchActionInput').value.toLowerCase().trim() : '';
    var filtered = issues.filter(function (iss) {
      if (probVal !== 'all' && iss.problem !== probVal) return false;
      if (sensVal !== 'all' && iss.sensitivity !== sensVal) return false;
      if (statVal !== 'all' && iss.status !== statVal) return false;
      if (overVal === 'overdue' && !iss.overdue) return false;
      if (overVal === 'on-schedule' && iss.overdue) return false;
      if (query) {
        var match = (iss.id + ' ' + iss.blok + ' ' + iss.pic + ' ' + iss.actionPlan).toLowerCase();
        if (match.indexOf(query) === -1) return false;
      }
      return true;
    });
    if (countBadge) countBadge.textContent = 'Menampilkan ' + filtered.length + ' temuan';
    var html = '';
    filtered.forEach(function (iss) {
      var statusClass = 'status-belum';
      if (iss.status === 'Selesai') statusClass = 'status-selesai';
      else if (iss.status === 'Dalam Pengerjaan') statusClass = 'status-pengerjaan';
      else if (iss.status === 'Menunggu Verifikasi') statusClass = 'status-verifikasi';
      var sensBadge = iss.sensitivity === 'Major'
        ? '<span class="issue-badge-major">Major</span>'
        : '<span class="issue-badge-minor">Minor</span>';
      html += '<tr data-id="' + iss.id + '" style="cursor:pointer;">' +
        '<td><strong>' + iss.id + '</strong></td>' +
        '<td>' + iss.divisi + ' · <strong>' + iss.blok + '</strong></td>' +
        '<td>' + iss.problem + '</td>' +
        '<td>' + iss.actionPlan + '</td>' +
        '<td>' + sensBadge + '</td>' +
        '<td>' + iss.timeframe + '</td>' +
        '<td>' + formatNum(iss.volumeInventarisasi, 0) + ' ' + iss.unit + '</td>' +
        '<td>' + formatNum(iss.realisasiTerverifikasi, 0) + ' ' + iss.unit + '</td>' +
        '<td>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<div class="bar-track" style="width:60px;">' +
              '<div class="bar-progress ' + (iss.progress >= 80 ? 'high' : '') + '" style="width:' + iss.progress + '%"></div>' +
            '</div>' +
            '<span>' + iss.progress + '%</span>' +
          '</div>' +
        '</td>' +
        '<td>' + iss.pic + '</td>' +
        '<td>' + iss.tanggalIdentifikasi + '</td>' +
        '<td>' +
          iss.targetSelesai +
          (iss.overdue ? ' <span class="badge-overdue-sm">Lewat tenggat</span>' : '') +
        '</td>' +
        '<td><span class="badge-status ' + statusClass + '">' + iss.status + '</span></td>' +
        '<td><button class="btn-secondary btn-detail-row" data-id="' + iss.id + '" style="padding:2px 6px;font-size:11px;">Detail →</button></td>' +
      '</tr>';
    });
    if (filtered.length === 0) {
      html = '<tr><td colspan="14" style="text-align:center;padding:24px;color:var(--text-muted);">Tidak ada temuan yang cocok dengan kriteria filter.</td></tr>';
    }
    tbody.innerHTML = html;
    // Bind row click & button click
    var rows = tbody.querySelectorAll('tr[data-id]');
    rows.forEach(function (r) {
      r.addEventListener('click', function (e) {
        var id = r.getAttribute('data-id');
        openActionDrawer(id);
      });
    });
  }
  // =========================================================================
  // ACTION PLAN SIDE DRAWER
  // =========================================================================
  function bindActionDrawer() {
    var closeBtn = document.getElementById('btnCloseActionDrawer') || document.getElementById('btnCloseDrawer');
    var backdrop = document.getElementById('drawerBackdrop');
    if (closeBtn) closeBtn.addEventListener('click', closeActionDrawer);
    if (backdrop) backdrop.addEventListener('click', closeActionDrawer);
  }
  function openActionDrawer(issueId) {
    if (!window.SPT_DATA) return;
    var all = window.SPT_DATA.ACTION_PLANS || [];
    var iss = all.find(function (item) { return item.id === issueId; });
    if (!iss) return;
    var drawer = document.getElementById('actionDrawer');
    var backdrop = document.getElementById('drawerBackdrop');
    var idBadge = document.getElementById('drawerIdBadge');
    var titleEl = document.getElementById('drawerTitle');
    var body = document.getElementById('drawerBody');
    if (!drawer || !backdrop || !body) return;
    idBadge.textContent = iss.id;
    titleEl.textContent = iss.problem;
    var statusClass = 'status-belum';
    if (iss.status === 'Selesai') statusClass = 'status-selesai';
    else if (iss.status === 'Dalam Pengerjaan') statusClass = 'status-pengerjaan';
    else if (iss.status === 'Menunggu Verifikasi') statusClass = 'status-verifikasi';
    var html = '<div class="drawer-section">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
        '<span class="badge-status ' + statusClass + '" style="font-size:11.5px;padding:3px 8px;">' + iss.status + '</span>' +
        (iss.overdue ? '<span class="badge-overdue-sm" style="font-size:11px;padding:3px 8px;">Melewati Target (Overdue)</span>' : '') +
      '</div>' +
      '<div class="drawer-grid-2">' +
        '<div class="drawer-box"><small>Estate / Divisi / Blok</small><strong>' + iss.estate + ' · ' + iss.divisi + ' · ' + iss.blok + '</strong></div>' +
        '<div class="drawer-box"><small>Sensitivitas / Timeframe</small><strong>' + iss.sensitivity + ' · ' + iss.timeframe + '</strong></div>' +
      '</div>' +
    '</div>';
    html += '<div class="drawer-section">' +
      '<span class="drawer-section-title">Action Plan Terpilih</span>' +
      '<div class="drawer-box" style="border-left:3px solid var(--primary-red);">' +
        '<strong>' + iss.actionPlan + '</strong>' +
        '<p style="font-size:11.5px;color:var(--text-secondary);margin-top:4px;">' + (iss.catatan || iss.notes || ('Rekomendasi teknis agronomi: ' + iss.actionPlan + '.')) + '</p>' +
      '</div>' +
    '</div>';
    html += '<div class="drawer-section">' +
      '<span class="drawer-section-title">Target & Realisasi Volume Fisik</span>' +
      '<div class="drawer-grid-2">' +
        '<div class="drawer-box"><small>Volume Inventarisasi</small><strong>' + formatNum(iss.volumeInventarisasi, 0) + ' ' + iss.unit + '</strong></div>' +
        '<div class="drawer-box"><small>Realisasi Terverifikasi</small><strong style="color:var(--status-green);">' + formatNum(iss.realisasiTerverifikasi, 0) + ' ' + iss.unit + ' (' + iss.progress + '%)</strong></div>' +
      '</div>' +
      '<div class="bar-track" style="height:8px;margin-top:4px;">' +
        '<div class="bar-progress ' + (iss.progress >= 80 ? 'high' : '') + '" style="width:' + iss.progress + '%"></div>' +
      '</div>' +
    '</div>';
    html += '<div class="drawer-section">' +
      '<span class="drawer-section-title">Petugas Lapangan & Jadwal</span>' +
      '<div class="drawer-grid-2">' +
        '<div class="drawer-box"><small>Penanggung Jawab (PIC)</small><strong>' + iss.pic + '</strong></div>' +
        '<div class="drawer-box"><small>Tenggat Selesai</small><strong>' + iss.targetSelesai + '</strong></div>' +
      '</div>' +
    '</div>';
    // Dokumentasi Lapangan (Sebelum vs Sesudah)
    var isDone = iss.status === 'Selesai';
    html += '<div class="drawer-section">' +
      '<span class="drawer-section-title">Dokumentasi Lapangan: Sebelum vs Sesudah</span>' +
      '<div class="drawer-photos-grid">' +
        // Card Sebelum
        '<div class="drawer-photo-card">' +
          '<div class="drawer-photo-tag before">FOTO SEBELUM (KONDISI AWAL)</div>' +
          '<div class="drawer-photo-img-wrap">' +
            getFieldSvg(iss.problem, false) +
          '</div>' +
          '<div class="drawer-photo-meta">' +
            '<strong>Inspeksi: ' + (iss.fotoSebelumDate || iss.tanggalLaporText || '02 Agu 2026') + '</strong><br>' +
            '<span>Survei Trabas · ' + iss.pic + '</span>' +
          '</div>' +
        '</div>' +
        // Card Sesudah
        '<div class="drawer-photo-card">' +
          '<div class="drawer-photo-tag after">' + (isDone ? 'FOTO SESUDAH (TERVERIFIKASI)' : 'FOTO SESUDAH (STATUS)') + '</div>' +
          (isDone
            ? '<div class="drawer-photo-img-wrap">' +
                getFieldSvg(iss.problem, true) +
              '</div>' +
              '<div class="drawer-photo-meta">' +
                '<strong style="color:var(--status-green);">Selesai: ' + (iss.fotoSesudahDate || '24 Agu 2026') + '</strong><br>' +
                '<span>Verifikator: ' + (iss.verifiedBy || 'Asisten Agronomi SKDE') + '</span>' +
              '</div>'
            : '<div class="photo-pending-card">' +
                '<span class="pending-icon">⏳</span>' +
                '<strong>Foto Sesudah Belum Tersedia</strong>' +
                '<p>Status: ' + iss.status + '<br>Target: ' + iss.targetSelesai + '<br>Foto verifikasi akan diunggah setelah pekerjaan fisik tuntas.</p>' +
              '</div>'
          ) +
        '</div>' +
      '</div>' +
    '</div>';
    // Riwayat Status & Verifikasi
    var histList = (iss.history && iss.history.length > 0) ? iss.history : [
      { date: iss.tanggalLaporText || '02 Agu 2026', user: iss.pic, status: 'Temuan Teridentifikasi', note: iss.notes || ('Temuan titik masalah ' + iss.problem + ' hasil survei Trabas.') }
    ];
    if (isDone && histList.length === 1) {
      histList.push({ date: iss.fotoSesudahDate || '24 Agu 2026', user: iss.verifiedBy || 'Wahyu Pratama (Asisten Agronomi)', status: 'Selesai Terverifikasi', note: 'Realisasi fisik lapangan telah selesai dan terverifikasi sesuai standar teknis agronomi PT SMART Tbk.' });
    }
    html += '<div class="drawer-section">' +
      '<span class="drawer-section-title">Riwayat Status & Catatan Verifikator</span>' +
      '<div class="drawer-timeline">';
    histList.forEach(function (h) {
      html += '<div class="timeline-item">' +
        '<span>' + h.date + ' · ' + h.user + '</span>' +
        '<strong>' + h.status + '</strong>' +
        '<p>' + h.note + '</p>' +
      '</div>';
    });
    html += '</div></div>';
    // Tombol Action Demo
    html += '<div style="margin-top:14px;display:flex;gap:8px;">' +
      '<button class="btn-primary" id="btnDrawerUpdate" style="flex:1;">Update Progress →</button>' +
      '<button class="btn-secondary" id="btnDrawerLocate" style="flex:1;">📍 Sorot di Peta</button>' +
    '</div>';
    body.innerHTML = html;
    drawer.classList.add('open');
    backdrop.classList.add('open');
    // Bind locate button
    var locateBtn = document.getElementById('btnDrawerLocate');
    if (locateBtn) {
      locateBtn.addEventListener('click', function () {
        closeActionDrawer();
        switchView('dashboard', true);
        if (state.mapProblem && iss.lat && iss.lng) {
          state.mapProblem.setView([iss.lat, iss.lng], 15);
          showToast('Menyorot temuan ' + iss.id + ' pada Blok ' + iss.blok);
        }
      });
    }
    var updateBtn = document.getElementById('btnDrawerUpdate');
    if (updateBtn) {
      updateBtn.addEventListener('click', function () {
        showToast('Fitur mockup: Simulasi perubahan status temuan tersimpan');
      });
    }
  }
  function closeActionDrawer() {
    var drawer = document.getElementById('actionDrawer');
    var backdrop = document.getElementById('drawerBackdrop');
    if (drawer) drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
  }
  // =========================================================================
  // VIEW 4: TREND PRODUKSI (24 BULAN) — SKALA BULANAN (MONTHLY)
  // =========================================================================
  // VIEW 4: TREND PRODUKSI (24 BULAN) — YIELD MOVING & RASIO BCCR
  // =========================================================================
  function bindTrendToggles() {
    var btnMoving = document.getElementById('btnMetricMoving');
    var btnBccr = document.getElementById('btnMetricBccr');
    if (btnMoving) {
      btnMoving.addEventListener('click', function () {
        state.trendMetric = 'moving';
        btnMoving.classList.add('active');
        btnMoving.style.background = '#FFFFFF';
        btnMoving.style.color = '#0F172A';
        btnMoving.style.boxShadow = '0 1px 2px rgba(0,0,0,0.06)';
        if (btnBccr) {
          btnBccr.classList.remove('active');
          btnBccr.style.background = 'transparent';
          btnBccr.style.color = '#64748B';
          btnBccr.style.boxShadow = 'none';
        }
        renderTrendChart();
      });
    }
    if (btnBccr) {
      btnBccr.addEventListener('click', function () {
        state.trendMetric = 'bccr';
        btnBccr.classList.add('active');
        btnBccr.style.background = '#FFFFFF';
        btnBccr.style.color = '#0F172A';
        btnBccr.style.boxShadow = '0 1px 2px rgba(0,0,0,0.06)';
        if (btnMoving) {
          btnMoving.classList.remove('active');
          btnMoving.style.background = 'transparent';
          btnMoving.style.color = '#64748B';
          btnMoving.style.boxShadow = 'none';
        }
        renderTrendChart();
      });
    }
    var btnExpTrend = document.getElementById('btnExportTrendCsv');
    if (btnExpTrend) {
      btnExpTrend.addEventListener('click', exportTrendCsv);
    }
    var btnExpTrend2 = document.getElementById('btnExportTrendCsv2');
    if (btnExpTrend2) {
      btnExpTrend2.addEventListener('click', exportTrendCsv);
    }
  }
  function exportTrendCsv() {
    var yieldData = (window.SPT_YIELD && window.SPT_YIELD.getYieldTimeline)
      ? window.SPT_YIELD.getYieldTimeline(state.division, state.block)
      : null;
    if (!yieldData || !yieldData.timeline) return;
    var rows = [
      ['Bulan', 'Label_Bulan', 'Horizon', 'Kategori_Periode', 'Actual_Moving_TonHa', 'Proyeksi_Moving_TonHa', 'Potensi_Moving_TonHa', 'Rasio_BCCR_Persen', 'Gap_TonHa', 'Asal_Data']
    ];
    yieldData.timeline.forEach(function (pt) {
      rows.push([
        pt.monthKey,
        pt.monthLabel,
        pt.horizon,
        pt.isCutoff ? 'Cut-off' : (pt.isForecast ? 'Forecast' : 'Historical'),
        pt.actualMoving !== null ? pt.actualMoving.toFixed(2) : '',
        pt.projectionMoving !== null ? pt.projectionMoving.toFixed(2) : '',
        pt.potencyMoving.toFixed(4),
        pt.bccrRatio.toFixed(2),
        pt.gap.toFixed(2),
        '"' + pt.provenanceLabel + '"'
      ]);
    });
    var csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + rows.map(function (e) { return e.join(','); }).join('\n');
    var encodedUri = encodeURI(csvContent);
    var link = document.createElement('a');
    var scopeName = (state.block !== 'all' ? state.block : (state.division !== 'all' ? state.division : 'SKDE_Seluruh_Divisi')).replace(/[^a-zA-Z0-9]/g, '_');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'SPT_Yield_Moving_24Bulan_' + scopeName + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Tabel 24 Bulan Trailing Yield Moving berhasil diunduh (CSV)');
  }
  function exportBccrCsv() {
    if (!window.SPT_DATA || !window.SPT_DATA.REKAP_BCCR) return;
    var rekap = window.SPT_DATA.REKAP_BCCR;
    var divKey = state.division === 'all' ? 'ALL' : state.division;
    var matrixData = rekap[divKey] || rekap['ALL'];
    if (!matrixData || !matrixData.months) return;
    var rows = [
      ['Range_BCCR'].concat(matrixData.months)
    ];
    matrixData.rows.forEach(function (r) {
      rows.push(['"' + r.range + '"'].concat(r.months));
    });
    var csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + rows.map(function (e) { return e.join(','); }).join('\n');
    var encodedUri = encodeURI(csvContent);
    var link = document.createElement('a');
    var scopeName = (state.division !== 'all' ? state.division : 'SKDE_Seluruh_Divisi').replace(/[^a-zA-Z0-9]/g, '_');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'SPT_Rekap_BCCR_Bulanan_' + scopeName + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Data Rekap BCCR berhasil diunduh (CSV)');
  }
  function renderTrendChart() {
    var container = document.getElementById('trendChartSvgContainer');
    var tableContainer = document.getElementById('trendTableContainer');
    var tableTitle = document.getElementById('trendTableTitle');
    if (!container) return;
    var yieldData = (window.SPT_YIELD && window.SPT_YIELD.getYieldTimeline)
      ? window.SPT_YIELD.getYieldTimeline(state.division, state.block)
      : null;
    if (!yieldData || !yieldData.timeline || yieldData.timeline.length === 0) return;
    var timeline = yieldData.timeline;
    var isBccrMode = state.trendMetric === 'bccr';
    if (tableTitle) {
      tableTitle.textContent = 'Tabel 24 Bulan Trailing Yield Moving (' + (isBccrMode ? 'Rasio BCCR %' : 'Ton/Ha') + ') — ' + yieldData.title;
    }
    var allVals = [];
    timeline.forEach(function (pt) {
      if (isBccrMode) {
        if (pt.bccrRatio !== null && pt.bccrRatio !== undefined) allVals.push(pt.bccrRatio);
      } else {
        if (pt.actualMoving !== null) allVals.push(pt.actualMoving);
        if (pt.projectionMoving !== null) allVals.push(pt.projectionMoving);
        if (pt.potencyMoving !== null) allVals.push(pt.potencyMoving);
      }
    });
    var dataMin = allVals.length > 0 ? Math.min.apply(null, allVals) : (isBccrMode ? 70 : 16);
    var dataMax = allVals.length > 0 ? Math.max.apply(null, allVals) : (isBccrMode ? 100 : 32);
    var minVal, maxVal, ySteps;
    if (isBccrMode) {
      minVal = Math.max(0, Math.floor((dataMin - 5) / 10) * 10);
      if (minVal > 60.0) minVal = 60.0;
      maxVal = Math.max(110.0, Math.ceil((dataMax + 5) / 10) * 10);
      ySteps = Math.round((maxVal - minVal) / 10);
    } else {
      minVal = Math.max(0, Math.floor((dataMin - 1.5) / 4) * 4);
      if (minVal > 12.0) minVal = 12.0;
      maxVal = Math.max(32.0, Math.ceil((dataMax + 1.5) / 4) * 4);
      ySteps = Math.round((maxVal - minVal) / 4);
    }
    var w = 860;
    var h = 310;
    var padLeft = 50;
    var padRight = 25;
    var padTop = 28;
    var padBottom = 34;
    var chartW = w - padLeft - padRight;
    var chartH = h - padTop - padBottom;
    function clampTrendY(val) {
      var rawY = padTop + chartH - (((val - minVal) / (maxVal - minVal)) * chartH);
      return Math.max(padTop, Math.min(padTop + chartH, rawY));
    }
    var svg = '<svg width="100%" height="100%" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">';
    // Horizontal Grid Lines
    for (var s = 0; s <= ySteps; s++) {
      var yVal = minVal + ((maxVal - minVal) / ySteps) * s;
      var yPos = clampTrendY(yVal);
      var strokeColor = (isBccrMode && yVal === 100.0) ? 'rgba(16, 185, 129, 0.4)' : '#E2E8F0';
      var strokeWidth = (isBccrMode && yVal === 100.0) ? '1.5' : '1';
      svg += '<line x1="' + padLeft + '" y1="' + yPos + '" x2="' + (w - padRight) + '" y2="' + yPos + '" stroke="' + strokeColor + '" stroke-width="' + strokeWidth + '"/>';
      var unitText = isBccrMode ? '%' : '';
      svg += '<text x="' + (padLeft - 8) + '" y="' + (yPos + 3.5) + '" fill="' + ((isBccrMode && yVal === 100.0) ? '#059669' : '#64748B') + '" font-size="10" font-weight="600" text-anchor="end">' + yVal.toFixed(0) + unitText + '</text>';
    }
    if (isBccrMode) {
      // 100% Target Reference Line Label
      var y100Pos = clampTrendY(100.0);
      svg += '<text x="' + (w - padRight - 6) + '" y="' + (y100Pos - 4) + '" fill="#059669" font-size="8.5" font-weight="700" text-anchor="end">TARGET POTENSI 100%</text>';
    }
    var step = chartW / (timeline.length - 1);
    var cutoffX = padLeft + (11 * step);
    var synthW = 4 * step; // Aug 25 - Dec 25
    // Shaded synthetic historical area
    svg += '<rect x="' + padLeft + '" y="' + padTop + '" width="' + synthW + '" height="' + chartH + '" fill="rgba(100, 116, 139, 0.04)"/>';
    svg += '<text x="' + (padLeft + 8) + '" y="' + (padTop + 14) + '" fill="#64748B" font-size="8.5" font-weight="700">SINTETIS HISTORIS (ESTIMASI)</text>';
    // Shaded forecast area
    svg += '<rect x="' + cutoffX + '" y="' + padTop + '" width="' + (chartW - (11 * step)) + '" height="' + chartH + '" fill="rgba(245, 158, 11, 0.07)"/>';
    svg += '<text x="' + (cutoffX + 10) + '" y="' + (padTop + 14) + '" fill="#D97706" font-size="8.5" font-weight="700">AREA PROYEKSI SKENARIO (EASING)</text>';
    var actPoints = [];
    var prjPoints = [];
    var potPoints = [];
    timeline.forEach(function (pt, i) {
      var x = padLeft + (i * step);
      if (isBccrMode) {
        var bccrVal = pt.bccrRatio;
        var bccrY = clampTrendY(bccrVal);
        if (pt.actualMoving !== null) {
          actPoints.push(x + ',' + bccrY);
          if (pt.isCutoff) {
            prjPoints.push(x + ',' + bccrY);
          }
        } else if (pt.projectionMoving !== null) {
          prjPoints.push(x + ',' + bccrY);
        }
      } else {
        var potY = clampTrendY(pt.potencyMoving);
        potPoints.push(x + ',' + potY);
        if (pt.actualMoving !== null) {
          var actY = clampTrendY(pt.actualMoving);
          actPoints.push(x + ',' + actY);
          if (pt.isCutoff) {
            prjPoints.push(x + ',' + actY);
          }
        } else if (pt.projectionMoving !== null) {
          var prjY = clampTrendY(pt.projectionMoving);
          prjPoints.push(x + ',' + prjY);
        }
      }
      // X Axis Month Labels
      if (i % 2 === 0 || pt.isCutoff || i === timeline.length - 1) {
        var fontWeight = pt.isCutoff ? '800' : '500';
        var fillColor = pt.isCutoff ? '#C90016' : '#64748B';
        svg += '<text x="' + x + '" y="' + (h - padBottom + 16) + '" fill="' + fillColor + '" font-size="9.5" font-weight="' + fontWeight + '" text-anchor="middle">' + pt.monthLabel + '</text>';
      }
    });
    // Render lines
    if (!isBccrMode) {
      // Potency Solid Slate Line
      svg += '<polyline points="' + potPoints.join(' ') + '" fill="none" stroke="#64748B" stroke-width="2"/>';
    }
    // Actual Solid Corporate Red Line
    svg += '<polyline points="' + actPoints.join(' ') + '" fill="none" stroke="#C90016" stroke-width="2.8"/>';
    // Projection Dashed Orange Line
    svg += '<polyline points="' + prjPoints.join(' ') + '" fill="none" stroke="#F59E0B" stroke-width="2.8" stroke-dasharray="5,4"/>';
    // Dots & Tooltip on Points
    timeline.forEach(function (pt, i) {
      var x = padLeft + (i * step);
      var isSynth = pt.provenance === 'syntheticHistorical';
      var yCoord = null;
      if (isBccrMode) {
        yCoord = clampTrendY(pt.bccrRatio);
      } else {
        if (pt.actualMoving !== null) {
          yCoord = clampTrendY(pt.actualMoving);
        } else if (pt.projectionMoving !== null) {
          yCoord = clampTrendY(pt.projectionMoving);
        }
      }
      if (yCoord === null) return;
      if (pt.actualMoving !== null) {
        var dotColor = pt.isCutoff ? '#C90016' : (isSynth ? '#F8FAFC' : '#C90016');
        var dotStroke = pt.isCutoff ? '#FFE066' : (isSynth ? '#64748B' : '#FFFFFF');
        var dotR = pt.isCutoff ? 5.5 : (isSynth ? 3.0 : 3.8);
        var dotStrokeW = pt.isCutoff ? 2.5 : (isSynth ? 1.5 : 1.8);
        svg += '<circle cx="' + x + '" cy="' + yCoord + '" r="' + dotR + '" fill="' + dotColor + '" stroke="' + dotStroke + '" stroke-width="' + dotStrokeW + '" style="cursor:pointer;">' +
          '<title>' + pt.monthLabel + ' (' + pt.monthKey + ')\nActual Moving: ' + formatNum(pt.actualMoving, 2) + ' Ton/Ha\nPotency Moving: ' + formatNum(pt.potencyMoving, 2) + ' Ton/Ha\nRasio BCCR: ' + formatNum(pt.bccrRatio, 2) + '%\nAsal Data: ' + pt.provenanceLabel + '</title>' +
        '</circle>';
      } else if (pt.projectionMoving !== null) {
        svg += '<circle cx="' + x + '" cy="' + yCoord + '" r="3.8" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.8" style="cursor:pointer;">' +
          '<title>' + pt.monthLabel + ' (' + pt.monthKey + ')\nProyeksi Moving: ' + formatNum(pt.projectionMoving, 2) + ' Ton/Ha\nPotency Moving: ' + formatNum(pt.potencyMoving, 2) + ' Ton/Ha\nRasio BCCR: ' + formatNum(pt.bccrRatio, 2) + '%\nAsal Data: ' + pt.provenanceLabel + '</title>' +
        '</circle>';
      }
    });
    // Cut-off Vertical Line
    svg += '<line x1="' + cutoffX + '" y1="' + (padTop - 8) + '" x2="' + cutoffX + '" y2="' + (chartH + padTop) + '" stroke="#111827" stroke-width="2" stroke-dasharray="3,3"/>';
    svg += '<rect x="' + (cutoffX - 46) + '" y="' + (padTop - 25) + '" width="92" height="18" fill="#111827" rx="3"/>';
    svg += '<text x="' + cutoffX + '" y="' + (padTop - 13) + '" fill="#FFFFFF" font-size="8.5" font-weight="700" text-anchor="middle">CUT-OFF (JUL 2026)</text>';
    svg += '</svg>';
    container.innerHTML = svg;
    // Render Data Table in #trendTableContainer
    if (tableContainer) {
      var tblHtml = '<table class="trend-data-table">' +
        '<thead><tr>' +
          '<th>Bulan</th>' +
          '<th>Horizon</th>' +
          '<th>Actual Moving</th>' +
          '<th>Proyeksi Moving</th>' +
          '<th>Potensi Moving</th>' +
          '<th>Rasio BCCR</th>' +
          '<th>Gap vs Potensi</th>' +
          '<th>Asal Data (Provenance)</th>' +
        '</tr></thead><tbody>';
      timeline.forEach(function (pt) {
        var rowClass = pt.isCutoff ? 'cutoff-row' : '';
        var provBadge = '<span class="provenance-tag ' + (pt.provenance === 'syntheticHistorical' ? 'synthetic' : (pt.provenance === 'observed' ? 'observed' : 'forecast')) + '">' + pt.provenanceLabel + '</span>';
        var bccrColor = pt.bccrRatio >= 100 ? '#009900' : (pt.bccrRatio >= 90 ? '#339966' : (pt.bccrRatio >= 80 ? '#99CC00' : (pt.bccrRatio >= 70 ? '#FFCC00' : '#FF0000')));
        tblHtml += '<tr class="' + rowClass + '">' +
          '<td><strong>' + pt.monthLabel + '</strong> <small style="color:var(--text-muted);">' + pt.monthKey + '</small></td>' +
          '<td>' + (pt.horizon < 0 ? 'Historis (' + pt.horizon + ')' : (pt.horizon === 0 ? 'Cut-off (0)' : 'Forecast (+' + pt.horizon + ')')) + '</td>' +
          '<td>' + (pt.actualMoving !== null ? '<strong>' + formatNum(pt.actualMoving, 2) + '</strong>' : '—') + '</td>' +
          '<td>' + (pt.projectionMoving !== null ? '<strong style="color:#D97706;">' + formatNum(pt.projectionMoving, 2) + '</strong>' : '—') + '</td>' +
          '<td>' + formatNum(pt.potencyMoving, 4) + '</td>' +
          '<td><strong style="color:' + bccrColor + ';">' + formatNum(pt.bccrRatio, 2) + '%</strong></td>' +
          '<td style="color:' + (pt.gap >= 0 ? '#16A34A' : '#DC2626') + ';">' + (pt.gap >= 0 ? '+' : '') + formatNum(pt.gap, 2) + '</td>' +
          '<td>' + provBadge + '</td>' +
        '</tr>';
      });
      tblHtml += '</tbody></table>';
      tableContainer.innerHTML = tblHtml;
    }
  }
  // =========================================================================
  // VIEW 5: DETAIL ANALISA BCCR (ROTASI PANEN & BLOK)
  // =========================================================================
  function renderAnalysisTable() {
    var tbody = document.getElementById('analysisTableBody');
    if (!tbody || !window.SPT_DATA) return;
    var blocks = getFilteredBlocks();
    var html = '';
    blocks.forEach(function (b) {
      var bccrColor = b.bccrColor;
      var estColor = b.estimasi.color;
      var trendIcon = b.estimasi.trend === 'up' ? '↗' : '↘';
      var trendColor = b.estimasi.trend === 'up' ? 'var(--status-green)' : 'var(--status-red)';
      html += '<tr>' +
        '<td class="col-1 sticky-col">' + b.divisi + '</td>' +
        '<td class="col-2 sticky-col"><strong>' + b.blok + '</strong></td>' +
        '<td style="text-align:right;">' + formatNum(b.luas, 1) + '</td>' +
        '<td style="text-align:center;">' + b.tahunTanam + '</td>' +
        '<td style="text-align:right;">' + formatNum(b.potencyYTD, 2) + '</td>' +
        '<td style="text-align:right;"><strong>' + formatNum(b.actualYTD, 2) + '</strong></td>' +
        '<td style="text-align:center;"><span class="bccr-cell-badge" style="background:' + bccrColor + ';color:' + (b.bccrYTD >= 70 && b.bccrYTD < 90 ? '#000' : '#fff') + '">' + formatNum(b.bccrYTD, 1) + '%</span></td>' +
        '<td style="text-align:right;">' + b.rotasi.rot1.jjg + '</td><td style="text-align:right;">' + formatNum(b.rotasi.rot1.ton, 1) + '</td><td style="text-align:right;">' + b.rotasi.rot1.sisa + '</td>' +
        '<td style="text-align:right;">' + b.rotasi.rot2.jjg + '</td><td style="text-align:right;">' + formatNum(b.rotasi.rot2.ton, 1) + '</td><td style="text-align:right;">' + b.rotasi.rot2.sisa + '</td>' +
        '<td style="text-align:right;">' + b.rotasi.rot3.jjg + '</td><td style="text-align:right;">' + formatNum(b.rotasi.rot3.ton, 1) + '</td><td style="text-align:right;">' + b.rotasi.rot3.sisa + '</td>' +
        '<td style="text-align:right;">' + b.rotasi.rot4.jjg + '</td><td style="text-align:right;">' + formatNum(b.rotasi.rot4.ton, 1) + '</td><td style="text-align:right;">' + b.rotasi.rot4.sisa + '</td>' +
        '<td style="text-align:right;font-weight:700;">' + b.mtd.jjg + '</td><td style="text-align:right;font-weight:700;">' + formatNum(b.mtd.ton, 1) + '</td><td style="text-align:right;font-weight:700;">' + formatNum(b.mtd.tonHa, 2) + '</td>' +
        '<td style="text-align:center;"><span class="bccr-cell-badge" style="background:' + estColor + ';color:' + (b.estimasi.bccr >= 70 && b.estimasi.bccr < 90 ? '#000' : '#fff') + '">' + formatNum(b.estimasi.bccr, 1) + '%</span></td>' +
        '<td style="text-align:right;">' + formatNum(b.estimasi.tonHa, 2) + '</td>' +
        '<td style="text-align:center;font-weight:800;color:' + trendColor + ';">' + trendIcon + '</td>' +
        '<td style="text-align:right;">' + (b.estimasi.gap >= 0 ? '+' : '') + formatNum(b.estimasi.gap, 2) + '</td>' +
      '</tr>';
    });
    if (blocks.length === 0) {
      html = '<tr><td colspan="25" style="text-align:center;padding:20px;color:var(--text-muted);">Tidak ada data blok.</td></tr>';
    }
    tbody.innerHTML = html;
  }
  // =========================================================================
  // VIEW 6: REKAP ANALISA DIVISI
  // =========================================================================
  function renderDivisionView() {
    var chartContainer = document.getElementById('divisionGroupedBarChart');
    var listContainer = document.getElementById('divisionPriorityList');
    if (!chartContainer || !listContainer || !window.SPT_DATA) return;
    var data = window.SPT_DATA.DIVISION_SUMMARIES || [];
    // 1. Grouped Bar Chart: Budget YTD vs Actual YTD
    var maxVal = 26.0;
    var w = 460;
    var h = 260;
    var padLeft = 35;
    var padBottom = 35;
    var chartW = w - padLeft - 20;
    var chartH = h - padBottom - 20;
    var svg = '<svg width="100%" height="100%" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">';
    svg += '<line x1="' + padLeft + '" y1="' + (chartH + 20) + '" x2="' + (w - 20) + '" y2="' + (chartH + 20) + '" stroke="#E5E7EB" stroke-width="1"/>';
    // Grid lines
    for (var s = 0; s <= 4; s++) {
      var val = (maxVal / 4) * s;
      var yPos = 20 + chartH - ((val / maxVal) * chartH);
      svg += '<line x1="' + padLeft + '" y1="' + yPos + '" x2="' + (w - 20) + '" y2="' + yPos + '" stroke="#F3F4F6" stroke-width="1"/>';
      svg += '<text x="' + (padLeft - 6) + '" y="' + (yPos + 3) + '" fill="#9CA3AF" font-size="9" text-anchor="end">' + val + '</text>';
    }
    var groupW = chartW / data.length;
    var barW = 20;
    data.forEach(function (d, i) {
      var groupX = padLeft + (i * groupW);
      var bH = (d.budgetYTD / maxVal) * chartH;
      var aH = (d.actualYTD / maxVal) * chartH;
      var bY = 20 + chartH - bH;
      var aY = 20 + chartH - aH;
      // Budget Bar (Blue/Gray)
      svg += '<rect x="' + (groupX + (groupW / 2) - barW - 2) + '" y="' + bY + '" width="' + barW + '" height="' + bH + '" fill="#94A3B8" rx="2"/>';
      // Actual Bar (Corporate Red)
      svg += '<rect x="' + (groupX + (groupW / 2) + 2) + '" y="' + aY + '" width="' + barW + '" height="' + aH + '" fill="#C90016" rx="2"/>';
      // Values on top
      svg += '<text x="' + (groupX + (groupW / 2) - barW / 2 - 2) + '" y="' + (bY - 4) + '" fill="#475569" font-size="8" font-weight="600" text-anchor="middle">' + formatNum(d.budgetYTD, 1) + '</text>';
      svg += '<text x="' + (groupX + (groupW / 2) + barW / 2 + 2) + '" y="' + (aY - 4) + '" fill="#C90016" font-size="8" font-weight="700" text-anchor="middle">' + formatNum(d.actualYTD, 1) + '</text>';
      // Label Divisi
      svg += '<text x="' + (groupX + groupW / 2) + '" y="' + (h - padBottom + 16) + '" fill="#1F2937" font-size="9.5" font-weight="700" text-anchor="middle">' + d.divisi + '</text>';
    });
    // Chart Legend
    svg += '<rect x="' + (w - 180) + '" y="4" width="10" height="10" fill="#94A3B8" rx="2"/>';
    svg += '<text x="' + (w - 166) + '" y="12" fill="#4B5563" font-size="9" font-weight="600">Budget YTD</text>';
    svg += '<rect x="' + (w - 95) + '" y="4" width="10" height="10" fill="#C90016" rx="2"/>';
    svg += '<text x="' + (w - 81) + '" y="12" fill="#C90016" font-size="9" font-weight="700">Aktual YTD</text>';
    svg += '</svg>';
    chartContainer.innerHTML = svg;
    // 2. Division Priority Cards
    var listHtml = '';
    data.forEach(function (d) {
      var prioClass = 'prio-normal';
      if (d.priority === 'Sangat Kritis') prioClass = 'prio-kritis';
      else if (d.priority === 'Tinggi') prioClass = 'prio-tinggi';
      else if (d.priority === 'Sedang') prioClass = 'prio-sedang';
      listHtml += '<div class="division-card-item" data-divisi="' + d.divisi + '">' +
        '<div class="div-card-top">' +
          '<span class="div-card-name">' + d.divisi + '</span>' +
          '<span class="div-priority-badge ' + prioClass + '">' + d.priority + '</span>' +
        '</div>' +
        '<div class="div-card-metrics">' +
          '<div class="div-metric-item"><small>Action Plan</small><strong>' + d.actionCompletion + '% Selesai</strong></div>' +
          '<div class="div-metric-item"><small>Temuan Aktif</small><strong>' + d.openProblems + ' (' + d.overdue + ' Overdue)</strong></div>' +
          '<div class="div-metric-item"><small>Production Gap</small><strong style="color:var(--status-red);">' + d.productionGap + ' ton/ha</strong></div>' +
        '</div>' +
      '</div>';
    });
    listContainer.innerHTML = listHtml;
    // Bind click on division card to drill down
    var cards = listContainer.querySelectorAll('.division-card-item');
    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        var div = card.getAttribute('data-divisi');
        state.division = div;
        state.block = 'all';
        var divSelect = document.getElementById('divisionFilter');
        if (divSelect) divSelect.value = div;
        populateBlockFilter();
        onFilterChanged();
        switchView('analysis', true);
        showToast('Menampilkan analisa blok untuk ' + div);
      });
    });
  }
  // =========================================================================
  // VIEW 7: DOKUMENTASI SEBELUM-SESUDAH
  // =========================================================================
  function bindDocControls() {
    var prevBtn = document.getElementById('btnPrevDoc');
    var nextBtn = document.getElementById('btnNextDoc');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (!window.SPT_DATA) return;
        var docs = window.SPT_DATA.DOCS_BEFORE_AFTER || [];
        state.currentDocIndex = (state.currentDocIndex - 1 + docs.length) % docs.length;
        renderDocViewer();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (!window.SPT_DATA) return;
        var docs = window.SPT_DATA.DOCS_BEFORE_AFTER || [];
        state.currentDocIndex = (state.currentDocIndex + 1) % docs.length;
        renderDocViewer();
      });
    }
  }
  function getFieldSvg(type, isAfter) {
    var bg = isAfter ? '#D1FAE5' : '#FEF3C7';
    var text = isAfter ? 'KONDISI BERSIH SETELAH APLIKASI' : 'SEMAK / GULMA / RUSAK SEBELUM APLIKASI';
    var iconColor = isAfter ? '#059669' : '#DC2626';
    return '<svg width="100%" height="100%" viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="320" height="180" fill="' + bg + '"/>' +
      // Palm tree row silhouettes
      '<path d="M40 140 L70 50 L100 140 Z M130 140 L160 45 L190 140 Z M220 140 L250 55 L280 140 Z" fill="' + (isAfter ? '#10B981' : '#9CA3AF') + '" opacity="0.3"/>' +
      (isAfter
        // Neat clean ground and path
        ? '<rect x="20" y="130" width="280" height="30" fill="#34D399" opacity="0.4" rx="4"/>' +
          '<line x1="30" y1="145" x2="290" y2="145" stroke="#059669" stroke-width="4" stroke-dasharray="8,6"/>' +
          '<circle cx="160" cy="85" r="28" fill="#FFFFFF" stroke="#059669" stroke-width="3"/>' +
          '<path d="M150 85 L158 93 L172 75" fill="none" stroke="#059669" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
        // Messy bushes, weeds, broken path
        : '<path d="M30 155 Q50 110 70 155 Q90 120 110 155 Q130 100 150 155 Q170 115 190 155 Q210 95 230 155 Q250 110 270 155 Q290 120 300 155 Z" fill="#B45309" opacity="0.5"/>' +
          '<circle cx="160" cy="85" r="28" fill="#FFFFFF" stroke="#DC2626" stroke-width="3"/>' +
          '<line x1="148" y1="73" x2="172" y2="97" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/>' +
          '<line x1="172" y1="73" x2="148" y2="97" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/>'
      ) +
      '<rect x="20" y="15" width="280" height="24" fill="rgba(0,0,0,0.55)" rx="3"/>' +
      '<text x="160" y="31" fill="#FFFFFF" font-size="10" font-weight="700" text-anchor="middle" letter-spacing="0.5">' + text + '</text>' +
    '</svg>';
  }
  function renderDocViewer() {
    if (!window.SPT_DATA) return;
    var docs = window.SPT_DATA.DOCS_BEFORE_AFTER || [];
    if (docs.length === 0) return;
    var doc = docs[state.currentDocIndex];
    var counterEl = document.getElementById('docCounterText');
    if (counterEl) counterEl.textContent = 'Kasus ' + (state.currentDocIndex + 1) + ' dari ' + docs.length;
    var beforePhotoEl = document.getElementById('docPhotoBefore');
    var afterPhotoEl = document.getElementById('docPhotoAfter');
    var beforeDateEl = document.getElementById('docDateBefore');
    var afterDateEl = document.getElementById('docDateAfter');
    if (beforePhotoEl) beforePhotoEl.innerHTML = getFieldSvg(doc.beforeType, false);
    if (afterPhotoEl) {
      if (doc.isDone) {
        afterPhotoEl.innerHTML = getFieldSvg(doc.afterType, true);
      } else {
        afterPhotoEl.innerHTML = '<div class="photo-pending-card" style="height:100%;min-height:160px;">' +
          '<span class="pending-icon">⏳</span>' +
          '<strong>Foto Sesudah Belum Tersedia</strong>' +
          '<p>Pekerjaan fisik masih berlangsung di lapangan (' + doc.statusVerifikasi + '). Target penyelesaian: ' + doc.tglFollowUp + '.</p>' +
        '</div>';
      }
    }
    if (beforeDateEl) beforeDateEl.textContent = doc.tglIdentifikasi + ' WITA';
    if (afterDateEl) {
      afterDateEl.textContent = doc.isDone ? (doc.tglFollowUp + ' WITA') : ('Belum Selesai (Target: ' + doc.tglFollowUp + ')');
    }
    var locEl = document.getElementById('docLocationText');
    var probEl = document.getElementById('docProblemText');
    var actEl = document.getElementById('docActionText');
    var statusEl = document.getElementById('docStatusBadge');
    var noteEl = document.getElementById('docVerifierNote');
    if (locEl) locEl.textContent = doc.estate + ' · ' + doc.divisi + ' · Blok ' + doc.blok;
    if (probEl) probEl.textContent = doc.problem;
    if (actEl) actEl.textContent = doc.action;
    if (statusEl) {
      statusEl.textContent = doc.statusVerifikasi;
      statusEl.className = 'badge-status-lg ' + doc.statusBadgeClass;
    }
    if (noteEl) noteEl.textContent = doc.catatan;
  }
  function bindMockExportButtons() {
    var btnExp = document.getElementById('btnExportBccr');
    var btnPrt = document.getElementById('btnPrintBccr');
    if (btnExp) {
      btnExp.addEventListener('click', function () {
        exportBccrCsv();
      });
    }
    if (btnPrt) {
      btnPrt.addEventListener('click', function () {
        window.print();
      });
    }
  }
  // =========================================================================
  // VIEW 8: ASESMEN BLOK & VERIFIKASI ASKEP / MANAGER
  // =========================================================================
  var cachedAsesmenData = null;
  function getAsesmenDataset() {
    if (cachedAsesmenData) return cachedAsesmenData;
    var allBlocks = (window.SPT_DATA && window.SPT_DATA.ALL_BLOCKS) ? window.SPT_DATA.ALL_BLOCKS.slice() : [];
    if (allBlocks.length === 0) return [];
    var divMap = {
      'DIVISI 1': { asisten: 'Wahyu Pratama (Asisten Agronomi)', askep: 'Ir. Sudirman (Askep Rayon A)', blocks: [] },
      'DIVISI 2': { asisten: 'Dedy Kurniawan (Asisten Divisi 2)', askep: 'Ir. Sudirman (Askep Rayon A)', blocks: [] },
      'DIVISI 3': { asisten: 'Bambang S. (Asisten Divisi 3)', askep: 'H. Prasetyo Utomo (Askep Rayon B)', blocks: [] },
      'DIVISI 4': { asisten: 'Hendra Budiono (Asisten Divisi 4)', askep: 'H. Prasetyo Utomo (Askep Rayon B)', blocks: [] },
      'DIVISI 5': { asisten: 'Rian Hidayat (Asisten Divisi 5)', askep: 'H. Prasetyo Utomo (Askep Rayon B)', blocks: [] }
    };
    allBlocks.forEach(function (b) {
      if (divMap[b.divisi]) {
        divMap[b.divisi].blocks.push(b);
      }
    });
    var divSpecs = {
      'DIVISI 1': { approved: 14, pending: 3, revision: 1, progress: 4, outstanding: 2 },
      'DIVISI 2': { approved: 12, pending: 3, revision: 1, progress: 4, outstanding: 3 },
      'DIVISI 3': { approved: 13, pending: 2, revision: 2, progress: 3, outstanding: 2 },
      'DIVISI 4': { approved: 8,  pending: 3, revision: 1, progress: 4, outstanding: 4 },
      'DIVISI 5': { approved: 6,  pending: 3, revision: 2, progress: 4, outstanding: 5 }
    };
    var dataset = [];
    var findings = (state.allFindings && state.allFindings.length > 0)
      ? state.allFindings
      : (window.SPT_DATA ? window.SPT_DATA.ACTION_PLANS || [] : []);
    Object.keys(divMap).forEach(function (divName) {
      var dObj = divMap[divName];
      var spec = divSpecs[divName];
      var blist = dObj.blocks;
      blist.sort(function (a, b) {
        return a.blok.localeCompare(b.blok, undefined, { numeric: true });
      });
      var idx = 0;
      blist.forEach(function (b) {
        var statusAsisten = 'Sudah Diases';
        var verifAskep = 'Approved';
        var luasHa = (b.luas !== undefined && b.luas !== null) ? Number(b.luas) : 24.5;
        // Proporsi Pasar Pikul: ~2,2 Pasar Pikul per 1 Hektar (contoh: 10 Ha = 22 PP)
        var ppTotal = Math.max(1, Math.round(luasHa * 2.2));
        var ppCovered = ppTotal;
        var tglAsesmen = '10 Agu 2026';
        var samplingPP = Math.max(1, Math.ceil(ppTotal * 0.2)); // Standar Uji Petik Askep/Manager min. 20% PP
        var samplingPct = Math.round((samplingPP / ppTotal) * 100);
        var catatanAskep = '';
        if (idx < spec.approved) {
          statusAsisten = 'Sudah Diases';
          verifAskep = 'Approved';
          ppCovered = ppTotal;
          var day = 4 + (idx % 8);
          tglAsesmen = (day < 10 ? '0' : '') + day + ' Agu 2026';
          catatanAskep = 'Uji petik ' + samplingPct + '% PP (' + samplingPP + '/' + ppTotal + ' PP) valid · Seluruh temuan di blok disetujui otomatis (Cascade Approved).';
        } else if (idx < spec.approved + spec.pending) {
          statusAsisten = 'Sudah Diases';
          verifAskep = 'Pending';
          ppCovered = ppTotal;
          var day = 15 + (idx % 4);
          tglAsesmen = day + ' Agu 2026';
          samplingPP = 0;
          samplingPct = 0;
          var targetSampling = Math.max(1, Math.ceil(ppTotal * 0.2));
          catatanAskep = 'Asesmen tuntas 100% oleh Asisten (' + ppTotal + ' PP). Menunggu antrean jadwal uji petik lapangan Askep/Manager (target sampling min. 20% / ' + targetSampling + ' PP).';
        } else if (idx < spec.approved + spec.pending + spec.revision) {
          statusAsisten = 'Sudah Diases';
          verifAskep = 'Revision';
          ppCovered = Math.max(1, Math.round(ppTotal * 0.85));
          tglAsesmen = '14 Agu 2026';
          catatanAskep = 'Uji petik ' + samplingPct + '% PP (' + samplingPP + '/' + ppTotal + ' PP): 1 tagging (#02 Underpruning) perlu revisi volume fisik · Temuan lainnya valid disetujui.';
        } else if (idx < spec.approved + spec.pending + spec.revision + spec.progress) {
          statusAsisten = 'Dalam Pengerjaan';
          verifAskep = 'None';
          ppCovered = Math.max(1, Math.round(ppTotal * 0.45));
          tglAsesmen = 'Sedang berjalan';
          samplingPP = 0;
          samplingPct = 0;
          catatanAskep = 'Tim Asisten sedang melakukan tagging pasar pikul bertahap di lapangan (' + ppCovered + '/' + ppTotal + ' PP).';
        } else {
          statusAsisten = 'Outstanding';
          verifAskep = 'None';
          ppCovered = 0;
          tglAsesmen = 'Belum diases';
          samplingPP = 0;
          samplingPct = 0;
          catatanAskep = 'Belum dilakukan asesmen (terjadwal pada rotasi minggu depan · estimasi ' + ppTotal + ' PP).';
        }
        idx++;
        var blkIssues = findings.filter(function (f) { return f.blok === b.blok; });
        var majorCount = 0;
        var minorCount = 0;
        blkIssues.forEach(function (f) {
          if (f.sensitivity === 'Major') majorCount++;
          else minorCount++;
        });
        if (statusAsisten === 'Outstanding') {
          majorCount = 0;
          minorCount = 0;
        }
        dataset.push({
          estate: b.estate || 'SKDE',
          divisi: b.divisi,
          blok: b.blok,
          luas: luasHa,
          lat: b.lat,
          lng: b.lng,
          statusAsisten: statusAsisten,
          verifAskep: verifAskep,
          asistenPic: dObj.asisten,
          askepPic: dObj.askep,
          tglAsesmen: tglAsesmen,
          ppCovered: ppCovered,
          ppTotal: ppTotal,
          ppPct: Math.round((ppCovered / ppTotal) * 100),
          samplingPP: samplingPP,
          samplingPct: samplingPct,
          majorCount: majorCount,
          minorCount: minorCount,
          totalIssues: majorCount + minorCount,
          catatanAskep: catatanAskep
        });
      });
    });
    cachedAsesmenData = dataset;
    return dataset;
  }
  function renderAsesmenView() {
    var allData = getAsesmenDataset();
    if (!allData || allData.length === 0) return;
    // Connect seamlessly with top header filters
    var activeDivision = state.division || 'all';
    var activeBlock = state.block || 'all';
    // Synchronize in-page division select dropdown
    var divSelect = document.getElementById('asesmenDivFilter');
    if (divSelect && divSelect.value !== activeDivision) {
      divSelect.value = activeDivision;
    }
    state.asesmenFilterDivision = activeDivision;
    var statFilter = state.asesmenFilterStatus || 'all';
    var verifFilter = state.asesmenFilterVerif || 'all';
    var search = (state.asesmenSearchQuery || '').toLowerCase().trim();
    var filtered = allData.filter(function (item) {
      if (activeDivision !== 'all' && item.divisi !== activeDivision) return false;
      if (activeBlock !== 'all' && item.blok !== activeBlock) return false;
      if (statFilter !== 'all' && item.statusAsisten !== statFilter) return false;
      if (verifFilter !== 'all' && item.verifAskep !== verifFilter) return false;
      if (search) {
        var str = (item.divisi + ' ' + item.blok + ' ' + item.asistenPic + ' ' + item.catatanAskep + ' ' + item.verifAskep).toLowerCase();
        if (str.indexOf(search) === -1) return false;
      }
      return true;
    });
    var totalBlocks = filtered.length;
    var assessedCount = 0;
    var progressCount = 0;
    var outstandingCount = 0;
    var approvedCount = 0;
    var pendingCount = 0;
    var revisionCount = 0;
    var totalPP = 0;
    var coveredPP = 0;
    var totalHa = 0;
    var assessedHa = 0;
    var totalIssues = 0;
    filtered.forEach(function (item) {
      totalHa += item.luas;
      totalPP += item.ppTotal;
      coveredPP += item.ppCovered;
      totalIssues += item.totalIssues;
      if (item.statusAsisten === 'Sudah Diases') {
        assessedCount++;
        assessedHa += item.luas;
        if (item.verifAskep === 'Approved') approvedCount++;
        else if (item.verifAskep === 'Pending') pendingCount++;
        else if (item.verifAskep === 'Revision') revisionCount++;
      } else if (item.statusAsisten === 'Dalam Pengerjaan') {
        progressCount++;
      } else {
        outstandingCount++;
      }
    });
    var pctAssessed = totalBlocks > 0 ? ((assessedCount / totalBlocks) * 100).toFixed(1) : '0.0';
    var pctProgress = totalBlocks > 0 ? ((progressCount / totalBlocks) * 100).toFixed(1) : '0.0';
    var pctOutstanding = totalBlocks > 0 ? ((outstandingCount / totalBlocks) * 100).toFixed(1) : '0.0';
    var pctApprovedOfAssessed = assessedCount > 0 ? ((approvedCount / assessedCount) * 100).toFixed(1) : '0.0';
    var pctPP = totalPP > 0 ? ((coveredPP / totalPP) * 100).toFixed(1) : '0.0';
    var pctLuas = totalHa > 0 ? ((assessedHa / totalHa) * 100).toFixed(1) : '0.0';
    var elTotalAssessed = document.getElementById('asesmenKpiTotalAssessed');
    var elPctAssessed = document.getElementById('asesmenKpiPctAssessed');
    var elBarAssessed = document.getElementById('asesmenBarAssessed');
    var elBarProgress = document.getElementById('asesmenBarProgress');
    var elBarOutstanding = document.getElementById('asesmenBarOutstanding');
    var elSubAssessed = document.getElementById('asesmenKpiSubAssessed');
    if (elTotalAssessed) elTotalAssessed.textContent = assessedCount;
    if (elPctAssessed) elPctAssessed.textContent = pctAssessed + '%';
    if (elBarAssessed) elBarAssessed.style.width = pctAssessed + '%';
    if (elBarProgress) elBarProgress.style.width = pctProgress + '%';
    if (elBarOutstanding) elBarOutstanding.style.width = pctOutstanding + '%';
    if (elSubAssessed) elSubAssessed.textContent = progressCount + ' In Progress · ' + outstandingCount + ' Outstanding';
    var elApproved = document.getElementById('asesmenKpiApproved');
    var elApprovedPct = document.getElementById('asesmenKpiApprovedPct');
    var elPillApp = document.getElementById('pillApprovedCount');
    var elPillPen = document.getElementById('pillPendingCount');
    var elPillRev = document.getElementById('pillRevisionCount');
    if (elApproved) elApproved.textContent = approvedCount;
    if (elApprovedPct) elApprovedPct.textContent = pctApprovedOfAssessed + '%';
    if (elPillApp) elPillApp.textContent = '✓ ' + approvedCount + ' Approved';
    if (elPillPen) elPillPen.textContent = '⏳ ' + pendingCount + ' Menunggu';
    if (elPillRev) elPillRev.textContent = '⚠️ ' + revisionCount + ' Revisi';
    var elPP = document.getElementById('asesmenKpiPP');
    var elTotalPP = document.getElementById('asesmenKpiTotalPP');
    var elPPPct = document.getElementById('asesmenKpiPPPct');
    var elBarPP = document.getElementById('asesmenBarPP');
    var elPPSub = document.getElementById('asesmenKpiPPSub');
    if (elPP) elPP.textContent = coveredPP.toLocaleString('id-ID');
    if (elTotalPP) elTotalPP.textContent = totalPP.toLocaleString('id-ID');
    if (elPPPct) elPPPct.textContent = pctPP + '%';
    if (elBarPP) elBarPP.style.width = pctPP + '%';
    if (elPPSub) {
      var sisaPP = totalPP - coveredPP;
      elPPSub.textContent = 'Sisa ' + sisaPP.toLocaleString('id-ID') + ' PP Outstanding · Rasio ~2,2 PP/Ha';
    }
    var elIssues = document.getElementById('asesmenKpiIssues');
    if (elIssues) elIssues.textContent = totalIssues;
    var elLuas = document.getElementById('asesmenKpiLuas');
    var elLuasTotal = document.getElementById('asesmenKpiLuasTotal');
    var elLuasSub = document.getElementById('asesmenKpiLuasSub');
    if (elLuas) elLuas.textContent = assessedHa.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (elLuasTotal) elLuasTotal.textContent = totalHa.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (elLuasSub) {
      elLuasSub.textContent = pctLuas + '% dari total luas areal ' + (activeDivision !== 'all' ? activeDivision : 'konsesi SKDE');
    }
    var elCount = document.getElementById('asesmenResultCount');
    if (elCount) {
      var filterDesc = '';
      if (activeBlock !== 'all') filterDesc = ' (Blok ' + activeBlock + ')';
      else if (activeDivision !== 'all') filterDesc = ' (' + activeDivision + ')';
      elCount.textContent = 'Menampilkan ' + filtered.length + ' dari ' + allData.length + ' Blok' + filterDesc;
    }
    renderAsesmenDivisionCards(allData);
    renderAsesmenTableRows(filtered);
  }
  function renderAsesmenDivisionCards(allData) {
    var container = document.getElementById('asesmenDivisionGrid');
    if (!container) return;
    var divs = ['DIVISI 1', 'DIVISI 2', 'DIVISI 3', 'DIVISI 4', 'DIVISI 5'];
    var currentFilter = state.division || 'all';
    var html = '';
    divs.forEach(function (divName) {
      var dItems = allData.filter(function (x) { return x.divisi === divName; });
      var totalBlk = dItems.length;
      var assessed = 0;
      var approved = 0;
      var pending = 0;
      var revision = 0;
      var ppCovered = 0;
      var ppTotal = 0;
      var pic = dItems.length > 0 ? dItems[0].asistenPic.split(' ')[0] + ' ' + dItems[0].asistenPic.split(' ')[1] : '-';
      dItems.forEach(function (x) {
        ppTotal += x.ppTotal;
        ppCovered += x.ppCovered;
        if (x.statusAsisten === 'Sudah Diases') {
          assessed++;
          if (x.verifAskep === 'Approved') approved++;
          else if (x.verifAskep === 'Pending') pending++;
          else if (x.verifAskep === 'Revision') revision++;
        }
      });
      var ppPct = ppTotal > 0 ? Math.round((ppCovered / ppTotal) * 100) : 0;
      var assessedPct = totalBlk > 0 ? Math.round((assessed / totalBlk) * 100) : 0;
      var isSelected = currentFilter === divName;
      html += '<div class="asesmen-div-card ' + (isSelected ? 'active-div' : '') + '" onclick="window.SPT_APP.setAsesmenDivFilter(\'' + divName + '\')" title="Klik untuk filter ' + divName + '">' +
        '<div class="div-card-top">' +
          '<span class="div-card-name">' + divName + '</span>' +
          '<span class="div-card-badge">' + ppPct + '% PP</span>' +
        '</div>' +
        '<span class="div-card-pic">' + pic + '</span>' +
        '<div class="asesmen-mini-bar" style="margin:4px 0 2px 0;">' +
          '<div class="bar-fill bar-assessed" style="width:' + assessedPct + '%;"></div>' +
          '<div class="bar-fill bar-outstanding" style="width:' + (100 - assessedPct) + '%;"></div>' +
        '</div>' +
        '<div class="div-card-stats-row">' +
          '<span>Diases: <strong>' + assessed + '/' + totalBlk + '</strong></span>' +
          '<span>Approved: <strong style="color:var(--status-green);">' + approved + '</strong></span>' +
          '<span>Revisi: <strong style="color:var(--status-orange);">' + revision + '</strong></span>' +
        '</div>' +
      '</div>';
    });
    container.innerHTML = html;
  }
  function renderAsesmenTableRows(items) {
    var tbody = document.getElementById('asesmenTableBody');
    if (!tbody) return;
    if (items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:24px;color:var(--text-muted);font-size:12px;">Tidak ditemukan data asesmen blok yang sesuai filter.</td></tr>';
      return;
    }
    var html = '';
    items.forEach(function (row) {
      var statusBadge = '';
      if (row.statusAsisten === 'Sudah Diases') {
        statusBadge = '<span class="badge-status-diases">✓ Sudah Diases</span>';
      } else if (row.statusAsisten === 'Dalam Pengerjaan') {
        statusBadge = '<span class="badge-status-progress">⏳ Pengerjaan</span>';
      } else {
        statusBadge = '<span class="badge-status-outstanding">○ Outstanding</span>';
      }
      var verifBadge = '';
      if (row.verifAskep === 'Approved') {
        verifBadge = '<div><span class="badge-verif-approved" title="Pimpinan mengesahkan level blok · Seluruh temuan otomatis disetujui">✓ Disetujui (Blok)</span><div style="font-size:9.5px;color:#047857;margin-top:2px;font-weight:600;">Uji Petik ' + row.samplingPct + '% PP · Auto-Approved</div></div>';
      } else if (row.verifAskep === 'Pending') {
        verifBadge = '<div><span class="badge-verif-pending" title="Menunggu jadwal uji petik lapangan oleh Askep/Manager">⏳ Menunggu Verifikasi</span><div style="font-size:9.5px;color:#1D4ED8;margin-top:2px;">Target Uji Petik ≥20% PP</div></div>';
      } else if (row.verifAskep === 'Revision') {
        verifBadge = '<div><span class="badge-verif-revision" title="Ditemukan ketidaksesuaian spesifik pada tagging temuan saat uji petik">⚠️ Perlu Revisi</span><div style="font-size:9.5px;color:#B45309;margin-top:2px;font-weight:600;">Uji Petik ' + row.samplingPct + '% · Flag Revisi</div></div>';
      } else {
        verifBadge = '<span class="badge-verif-none">-</span>';
      }
      var ppBarColor = row.ppPct >= 80 ? '#10B981' : (row.ppPct >= 40 ? '#3B82F6' : '#94A3B8');
      html += '<tr>' +
        '<td style="font-weight:700;color:var(--text-secondary);">' + row.divisi + '</td>' +
        '<td style="font-weight:800;color:var(--primary-red);">' + row.blok + '</td>' +
        '<td style="text-align:right;">' + (row.luas ? row.luas.toFixed(2) : '-') + '</td>' +
        '<td>' + statusBadge + '</td>' +
        '<td>' + verifBadge + '</td>' +
        '<td><div style="font-weight:600;font-size:11px;">' + row.asistenPic.split(' (')[0] + '</div><div style="font-size:9.5px;color:var(--text-muted);">' + row.tglAsesmen + '</div></td>' +
        '<td>' +
          '<div class="pp-progress-cell">' +
            '<div class="pp-progress-text"><strong>' + row.ppCovered + '/' + row.ppTotal + ' PP</strong><span style="color:var(--text-muted);">' + row.ppPct + '%</span></div>' +
            '<div class="pp-bar-track"><div class="pp-bar-fill" style="width:' + row.ppPct + '%;background:' + ppBarColor + ';"></div></div>' +
          '</div>' +
        '</td>' +
        '<td style="text-align:center;">' +
          (row.totalIssues > 0
            ? '<span class="summary-pill major" style="font-size:9.5px;padding:1px 5px;">M ' + row.majorCount + '</span> <span class="summary-pill minor" style="font-size:9.5px;padding:1px 5px;">m ' + row.minorCount + '</span>'
            : '<span style="color:var(--text-muted);font-size:10px;">-</span>') +
        '</td>' +
        '<td style="font-size:11px;color:var(--text-secondary);line-height:1.3;">' + row.catatanAskep + '</td>' +
        '<td style="text-align:center;white-space:nowrap;">' +
          '<button type="button" class="btn-table-action btn-action-map" onclick="window.SPT_APP.jumpToBlockMap(\'' + row.divisi + '\', \'' + row.blok + '\')" title="Lihat di Peta Permasalahan">🗺️ Peta</button> ' +
          '<a href="tagging_blok.html?blok=' + row.blok + '" class="btn-table-action btn-action-sim" title="Buka Simulasi Pasar Pikul">📋 Simulasi</a>' +
        '</td>' +
      '</tr>';
    });
    tbody.innerHTML = html;
  }
  function exportAsesmenCsv() {
    var allData = getAsesmenDataset();
    var activeDivision = state.division || 'all';
    var activeBlock = state.block || 'all';
    var statFilter = state.asesmenFilterStatus || 'all';
    var verifFilter = state.asesmenFilterVerif || 'all';
    var search = (state.asesmenSearchQuery || '').toLowerCase().trim();
    var filtered = allData.filter(function (item) {
      if (activeDivision !== 'all' && item.divisi !== activeDivision) return false;
      if (activeBlock !== 'all' && item.blok !== activeBlock) return false;
      if (statFilter !== 'all' && item.statusAsisten !== statFilter) return false;
      if (verifFilter !== 'all' && item.verifAskep !== verifFilter) return false;
      if (search) {
        var str = (item.divisi + ' ' + item.blok + ' ' + item.asistenPic + ' ' + item.catatanAskep + ' ' + item.verifAskep).toLowerCase();
        if (str.indexOf(search) === -1) return false;
      }
      return true;
    });
    var csv = '\uFEFF';
    csv += 'Estate,Divisi,Blok,Luas_Ha,Status_Asisten,Verifikasi_Askep_Manager,Asisten_PIC,Askep_PIC,Tanggal_Asesmen,PP_Terases,Total_PP,Persen_PP,Temuan_Major,Temuan_Minor,Catatan_Verifikasi\r\n';
    filtered.forEach(function (r) {
      var row = [
        r.estate,
        r.divisi,
        r.blok,
        r.luas,
        '"' + r.statusAsisten + '"',
        '"' + (r.verifAskep === 'Approved' ? 'Disetujui' : (r.verifAskep === 'Pending' ? 'Menunggu Verifikasi' : (r.verifAskep === 'Revision' ? 'Perlu Revisi' : '-'))) + '"',
        '"' + r.asistenPic + '"',
        '"' + r.askepPic + '"',
        '"' + r.tglAsesmen + '"',
        r.ppCovered,
        r.ppTotal,
        r.ppPct + '%',
        r.majorCount,
        r.minorCount,
        '"' + r.catatanAskep.replace(/"/g, '""') + '"'
      ];
      csv += row.join(',') + '\r\n';
    });
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'rekap_asesmen_blok_skde_' + (new Date().toISOString().slice(0, 10)) + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Berhasil mengekspor data ' + filtered.length + ' blok ke CSV');
  }
  function bindAsesmenControls() {
    var divSelect = document.getElementById('asesmenDivFilter');
    var statusSelect = document.getElementById('asesmenStatusFilter');
    var verifSelect = document.getElementById('asesmenVerifFilter');
    var searchInput = document.getElementById('asesmenSearchInput');
    var clearBtn = document.getElementById('btnResetAsesmenFilter');
    var exportBtn = document.getElementById('btnExportAsesmenCsv');
    if (divSelect) {
      divSelect.addEventListener('change', function () {
        var val = divSelect.value;
        state.division = val;
        state.block = 'all';
        var topDiv = document.getElementById('divisionFilter');
        if (topDiv) topDiv.value = val;
        populateBlockFilter();
        onFilterChanged();
      });
    }
    if (statusSelect) {
      statusSelect.addEventListener('change', function () {
        state.asesmenFilterStatus = statusSelect.value;
        renderAsesmenView();
      });
    }
    if (verifSelect) {
      verifSelect.addEventListener('change', function () {
        state.asesmenFilterVerif = verifSelect.value;
        renderAsesmenView();
      });
    }
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.asesmenSearchQuery = searchInput.value;
        if (clearBtn) {
          clearBtn.style.display = searchInput.value ? 'block' : 'none';
        }
        renderAsesmenView();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (searchInput) searchInput.value = '';
        state.asesmenSearchQuery = '';
        state.division = 'all';
        state.block = 'all';
        state.asesmenFilterStatus = 'all';
        state.asesmenFilterVerif = 'all';
        var topDiv = document.getElementById('divisionFilter');
        if (topDiv) topDiv.value = 'all';
        populateBlockFilter();
        var inDiv = document.getElementById('asesmenDivFilter');
        if (inDiv) inDiv.value = 'all';
        var inStat = document.getElementById('asesmenStatusFilter');
        if (inStat) inStat.value = 'all';
        var inVerif = document.getElementById('asesmenVerifFilter');
        if (inVerif) inVerif.value = 'all';
        clearBtn.style.display = 'none';
        onFilterChanged();
      });
    }
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        exportAsesmenCsv();
      });
    }
  }
  function triggerMapsResize() {
    setTimeout(function () {
      if (state.mapAssessment) {
        state.mapAssessment.invalidateSize();
      }
      if (state.mapBccr && state.mapBccr !== state.mapAssessment) {
        state.mapBccr.invalidateSize();
      }
      if (state.mapProblem && state.mapProblem !== state.mapAssessment) {
        state.mapProblem.invalidateSize();
      }
    }, 100);
  }
  function onLoginSuccess() {
    setTimeout(function () {
      if (!state.mapsInitialized) {
        initMaps();
      } else {
        triggerMapsResize();
      }
    }, 150);
  }
    function updateMapZoomClasses() {
    if (!state.mapAssessment) return;
    try {
      var mapEl = state.mapAssessment.getContainer();
      if (!mapEl) return;
      var z = state.mapAssessment.getZoom();
      mapEl.classList.remove('zoom-estate', 'zoom-divisi', 'zoom-blok');
      if (z < 14) {
        mapEl.classList.add('zoom-estate');
      } else if (z >= 14 && z < 16) {
        mapEl.classList.add('zoom-divisi');
      } else {
        mapEl.classList.add('zoom-blok');
      }
    } catch (e) {}
  }
  
  // =========================================================================
  // SMART PROBLEM TAGGING - 16-CATEGORY ANALYTICS & DUAL-MODE ENGINE
  // =========================================================================
  var PROBLEM_WORKFLOW_COLORS = {
    no_tagging: '#A3A3A3',
    belum_ada_action_plan: '#EF4444',
    on_progress: '#F2C94C',
    closed: '#39A66B'
  };

  function getPolygonRingsForContain(feature) {
    var g = feature && feature.geometry;
    if (!g || !g.coordinates) return [];
    if (g.type === 'Polygon') return g.coordinates[0] ? [g.coordinates[0]] : [];
    if (g.type === 'MultiPolygon') {
      return g.coordinates.map(function (poly) { return poly && poly[0]; }).filter(Boolean);
    }
    return [];
  }

  function isPointInBlockFeature(lng, lat, feature) {
    var rings = getPolygonRingsForContain(feature);
    for (var i = 0; i < rings.length; i++) {
      if (pointInPolygon([lng, lat], rings[i])) return true;
    }
    return false;
  }

  function buildSyncedProblemMapData(tnkePolygons, rawTagGeojson) {
    if (!window.SPT_SELECTORS || !window.SPT_SELECTORS.getDashboardSelectors || !tnkePolygons) {
      return null;
    }
    var dash = window.SPT_SELECTORS.getDashboardSelectors({
      estate: 'TNKE',
      division: 'all',
      block: 'all',
      period: state.period || 'September 2026'
    });
    if (!dash || !dash.problems || !Array.isArray(dash.problems.records)) return null;

    var problems = dash.problems.records;
    var actionPlans = (dash.actionPlans && Array.isArray(dash.actionPlans.records)) ? dash.actionPlans.records : [];
    var apById = {};
    actionPlans.forEach(function (ap) { apById[ap.id] = ap; });

    // Index polygon features by composite key and by block code
    var polyFeatures = (tnkePolygons && tnkePolygons.data && tnkePolygons.data.features) || (tnkePolygons && tnkePolygons.features) || [];
    var polyByKey = {};
    var polyByBlock = {};
    polyFeatures.forEach(function (f) {
      var fp = f.properties || {};
      if (!fp.blok || fp.blok === '-') return;
      var k = (fp.estate || 'TNKE') + '|' + (fp.divisi || 'DIVISI 1') + '|' + fp.blok;
      polyByKey[k] = f;
      if (!polyByBlock[fp.blok]) polyByBlock[fp.blok] = f;
    });

    // Pool tracking line sample points by block (so problem pins snap directly to tracking paths!)
    var trackPoolByBlock = {};
    var trackGeo = state.trackingGeoJson || window.TNKE_TRACKING_GEOJSON;
    var trackFeats = (trackGeo && Array.isArray(trackGeo.features)) ? trackGeo.features : [];
    trackFeats.forEach(function (tf) {
      var tp = tf.properties || {};
      var tg = tf.geometry;
      if (!tp.blok || !tg || !tg.coordinates) return;
      var lineCoords = tg.type === 'LineString'
        ? tg.coordinates
        : (tg.type === 'MultiLineString' && tg.coordinates[0] ? tg.coordinates[0] : null);
      if (!lineCoords || lineCoords.length < 2) return;
      if (!trackPoolByBlock[tp.blok]) trackPoolByBlock[tp.blok] = [];
      // Pick 3 evenly spaced points along each tracking line (25%, 50%, 75%)
      [0.25, 0.5, 0.75].forEach(function (t) {
        var idxF = t * (lineCoords.length - 1);
        var i0 = Math.floor(idxF);
        var i1 = Math.min(lineCoords.length - 1, i0 + 1);
        var frac = idxF - i0;
        var lng = lineCoords[i0][0] + (lineCoords[i1][0] - lineCoords[i0][0]) * frac;
        var lat = lineCoords[i0][1] + (lineCoords[i1][1] - lineCoords[i0][1]) * frac;
        trackPoolByBlock[tp.blok].push({
          coords: [lng, lat],
          trackId: tp.track_id || tf.id || '',
          activityName: tp.activity_name || '',
          trackDate: tp.date || '',
          used: false
        });
      });
    });

    function takeTrackingCoord(blok) {
      var pool = trackPoolByBlock[blok];
      if (!pool || !pool.length) return null;
      // Spread across different tracking lines first (every 3rd item is a distinct track)
      for (var pass = 0; pass < 3; pass++) {
        for (var i = pass; i < pool.length; i += 3) {
          if (!pool[i].used) {
            pool[i].used = true;
            return pool[i];
          }
        }
      }
      return null;
    }

    // Pool valid existing coordinates from original GeoJSON (read-only, never mutated)
    var coordPoolByBlock = {};
    var rawFeats = (rawTagGeojson && Array.isArray(rawTagGeojson.features)) ? rawTagGeojson.features : [];
    rawFeats.forEach(function (f) {
      var fp = f.properties || {};
      var coords = f.geometry && f.geometry.coordinates;
      if (!fp.blok || !coords || coords.length < 2) return;
      if (!coordPoolByBlock[fp.blok]) coordPoolByBlock[fp.blok] = [];
      coordPoolByBlock[fp.blok].push({
        coords: [coords[0], coords[1]],
        normProb: String(fp.problem_normalized || fp.problem || '').trim().toLowerCase(),
        used: false
      });
    });

    function takeReusedCoord(blok, catNameLower) {
      var pool = coordPoolByBlock[blok];
      if (!pool || !pool.length) return null;
      // 1) Prefer unused coordinate with matching category
      for (var i = 0; i < pool.length; i++) {
        if (!pool[i].used && pool[i].normProb === catNameLower) {
          pool[i].used = true;
          return pool[i].coords;
        }
      }
      // 2) Otherwise any unused coordinate in the same block
      for (var j = 0; j < pool.length; j++) {
        if (!pool[j].used) {
          pool[j].used = true;
          return pool[j].coords;
        }
      }
      return null;
    }

    function placeDeterministicInPolygon(polyFeat, indexInBlock) {
      var center = getFeatureInteriorPoint(polyFeat); // [lat, lng]
      var cLat = center[0], cLng = center[1];
      if (indexInBlock === 0) return [cLng, cLat];
      // Golden-angle spiral verified inside polygon
      var angle = indexInBlock * 2.399963229728653;
      var radii = [0.00045, 0.00075, 0.00105, 0.00135, 0.00165, 0.00025];
      for (var r = 0; r < radii.length; r++) {
        var radius = radii[r];
        var candLng = cLng + Math.cos(angle) * radius;
        var candLat = cLat + Math.sin(angle) * radius * 0.92;
        if (isPointInBlockFeature(candLng, candLat, polyFeat)) {
          return [candLng, candLat];
        }
      }
      return [cLng, cLat];
    }

    var fallbackCountByBlock = {};
    var features = [];
    var statuses = [];

    problems.forEach(function (p) {
      var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
      var apStatus = !ap
        ? 'belum_ada_action_plan'
        : (ap.stage === 'completed' ? 'closed' : 'on_progress');

      var catNameLower = String(p.categoryName || '').trim().toLowerCase();
      var polyFeat = polyByKey[p.blockKey] || polyByBlock[p.block] || null;

      var trackHit = takeTrackingCoord(p.block);
      var coords = trackHit ? trackHit.coords : takeReusedCoord(p.block, catNameLower);
      var coordSource = trackHit ? 'tracking_line' : 'geojson_reused';
      if (!coords && polyFeat) {
        var fIdx = fallbackCountByBlock[p.block] || 0;
        fallbackCountByBlock[p.block] = fIdx + 1;
        coords = placeDeterministicInPolygon(polyFeat, fIdx);
        coordSource = 'polygon_interior';
      }
      if (!coords) return; // skip only if block has no polygon at all

      var vol = Number(p.volume) || 0;
      var isMaj = String(p.sensitivity || p.severity || '').toLowerCase() === 'major';
      var dateStr = p.identifiedDate || '2026-09-15';
      var dayNum = Number((dateStr.split('-')[2]) || 15);
      var monNum = Number((dateStr.split('-')[1]) || 9);

      features.push({
        type: 'Feature',
        id: p.id,
        properties: {
          id: p.id,
          tag_id: p.id,
          problem: p.categoryName,
          problem_normalized: catNameLower,
          category_id: p.categoryId,
          blok: p.block,
          divisi: p.division,
          estate: p.estate || 'TNKE',
          ringan: isMaj ? 0 : vol,
          sedang: 0,
          berat: isMaj ? vol : 0,
          volume: vol,
          unit: p.unit || 'Unit',
          sensitivity: isMaj ? 'Major' : 'Minor',
          date: dateStr,
          tanggal: dayNum,
          bulan: monNum,
          action_plan_id: ap ? ap.id : null,
          action_plan_status: apStatus,
          action_plan_stage: ap ? ap.stage : null,
          track_id: trackHit ? trackHit.trackId : null,
          track_activity: trackHit ? trackHit.activityName : null,
          source_coord: coordSource,
          synced_from_dashboard: true
        },
        geometry: {
          type: 'Point',
          coordinates: coords
        }
      });

      statuses.push({
        tag_id: p.id,
        action_plan_id: ap ? ap.id : null,
        action_plan_status: apStatus,
        action_plan_stage: ap ? ap.stage : null
      });
    });

    return {
      tagGeojson: {
        type: 'FeatureCollection',
        name: 'tnke_problem_tags_synced',
        metadata: {
          synced_from: 'window.SPT_SELECTORS.getDashboardSelectors',
          total_problems: features.length,
          total_action_plans: actionPlans.length
        },
        features: features
      },
      actionPlanMockup: {
        statuses: statuses
      }
    };
  }

  function syncProblemMapFromDashboard() {
    if (!state.geoJsonData) return false;
    var rawGeo = state.rawProblemTagsGeoJson || window.TNKE_PROBLEM_TAGS_GEOJSON || state.problemTagsGeoJson;
    if (!state.rawProblemTagsGeoJson && rawGeo) {
      state.rawProblemTagsGeoJson = rawGeo;
    }
    var synced = buildSyncedProblemMapData(state.geoJsonData, rawGeo);
    if (!synced) return false;
    state.problemTagsGeoJson = synced.tagGeojson;
    state.actionPlanMockup = synced.actionPlanMockup;
    if (typeof createSPTProblemAnalytics === 'function') {
      state.problemAnalytics = createSPTProblemAnalytics({
        tagGeojson: state.problemTagsGeoJson,
        tnkePolygons: state.geoJsonData,
        problemMaster: state.problemMaster || window.TNKE_SPT_PROBLEM_MASTER_16,
        actionPlanMockup: state.actionPlanMockup
      });
    }
    return true;
  }

  function createSPTProblemAnalytics(opts) {
    var tagGeojson = opts.tagGeojson;
    var tnkePolygons = opts.tnkePolygons;
    var problemMaster = opts.problemMaster;
    var actionPlanMockup = opts.actionPlanMockup;

    var categories = (problemMaster && problemMaster.categories) ? problemMaster.categories : [];
    var ALL_VALUES = { '': true, 'all': true, 'semua': true, 'semua blok': true, 'semua divisi': true, 'semua permasalahan': true, '*': true };
    function isAll(val) {
      if (val == null) return true;
      var s = String(val).trim().toLowerCase();
      return !!ALL_VALUES[s];
    }
    function normStr(v) {
      return String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, ' ');
    }
    function normProb(v) {
      var n = normStr(v);
      if (n === 'uderpruning') return 'underpruning';
      if (n === 'areal banjir') return 'areal banjir / tergenang';
      return n;
    }
    function safeNum(v) {
      var n = Number(v);
      return Number.isFinite(n) ? n : 0;
    }
    function volumeOf(p) {
      return safeNum(p.ringan) + safeNum(p.sedang) + safeNum(p.berat);
    }

    var byCanonicalName = {};
    var byCategoryId = {};
    categories.forEach(function (c) {
      byCanonicalName[normStr(c.name)] = c;
      byCategoryId[c.id.toLowerCase()] = c;
    });

    var allPolygons = (tnkePolygons && tnkePolygons.data && tnkePolygons.data.features) || (tnkePolygons && tnkePolygons.features) || [];
    var areaByBlock = {};
    allPolygons.forEach(function (feature) {
      var p = feature.properties || {};
      if (!p.blok || p.blok === '-') return;
      areaByBlock[p.blok] = { estate: p.estate || 'TNKE', divisi: p.divisi || 'DIVISI 1', blok: p.blok };
    });

    var statuses = (actionPlanMockup && actionPlanMockup.statuses) ? actionPlanMockup.statuses : [];
    var byStatusId = {};
    statuses.forEach(function (s) {
      byStatusId[s.tag_id] = s;
    });

    var allowedStatuses = { 'belum_ada_action_plan': true, 'on_progress': true, 'closed': true };
    var ptFeatures = (tagGeojson && tagGeojson.features) ? tagGeojson.features : [];
    var data = [];

    ptFeatures.forEach(function (feature) {
      var p = feature.properties || {};
      var tagId = p.tag_id || feature.id;
      var rawP = p.problem_normalized || p.problem;
      var cat = byCanonicalName[normProb(rawP)] || byCategoryId[normStr(rawP)];
      if (!cat) return;
      var area = areaByBlock[p.blok];
      if (!area) return;
      var actionPlan = byStatusId[tagId];
      var status = (actionPlan && allowedStatuses[actionPlan.action_plan_status]) ? actionPlan.action_plan_status : 'belum_ada_action_plan';
      data.push({
        tagId: tagId,
        source: feature,
        estate: area.estate,
        divisi: area.divisi,
        blok: area.blok,
        categoryId: cat.id,
        categoryName: cat.name,
        unit: cat.unit,
        quantity: volumeOf(p),
        ringan: safeNum(p.ringan),
        sedang: safeNum(p.sedang),
        berat: safeNum(p.berat),
        status: status,
        actionPlan: actionPlan,
        date: String(p.date || '')
      });
    });

    function filterRecords(filters) {
      filters = filters || {};
      var est = filters.estate || 'TNKE';
      var div = filters.divisi || 'All';
      var blk = filters.blok || 'All';
      var catId = filters.categoryId || 'All';
      var yr = filters.year != null ? Number(filters.year) : null;
      var mo = filters.month != null ? Number(filters.month) : null;
      var catObj = null;
      if (!isAll(catId)) {
        catObj = byCategoryId[normStr(catId)] || byCanonicalName[normProb(catId)];
      }

      return data.filter(function (t) {
        if (!isAll(est) && t.estate !== est) return false;
        if (!isAll(div) && t.divisi !== div) return false;
        if (!isAll(blk) && t.blok !== blk) return false;
        if (catObj && t.categoryId !== catObj.id) return false;
        if (yr != null || mo != null) {
          var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t.date);
          if (!parts) return false;
          if (yr != null && Number(parts[1]) !== yr) return false;
          if (mo != null && Number(parts[2]) !== mo) return false;
        }
        return true;
      });
    }

    function getMapMetrics(filters) {
      filters = filters || {};
      var selected = filterRecords(filters);
      var catObj = null;
      if (!isAll(filters.categoryId)) {
        catObj = byCategoryId[normStr(filters.categoryId)] || byCanonicalName[normProb(filters.categoryId)];
      }
      var denominator = catObj ? selected.reduce(function (n, t) { return n + t.quantity; }, 0) : null;
      var byBlock = {};
      selected.forEach(function (item) {
        var k = item.estate + '|' + item.divisi + '|' + item.blok;
        if (!byBlock[k]) byBlock[k] = [];
        byBlock[k].push(item);
      });

      var metrics = {};
      allPolygons.forEach(function (polygon) {
        var p = polygon.properties || {};
        if (!p.blok || p.blok === '-') return;
        if (!isAll(filters.estate) && p.estate !== filters.estate) return;
        if (!isAll(filters.divisi) && p.divisi !== filters.divisi) return;
        if (!isAll(filters.blok) && p.blok !== filters.blok) return;
        var k = (p.estate || 'TNKE') + '|' + (p.divisi || 'DIVISI 1') + '|' + p.blok;
        var tags = byBlock[k] || [];
        var status = 'no_tagging';
        if (tags.length > 0) {
          if (tags.some(function (t) { return t.status === 'belum_ada_action_plan'; })) {
            status = 'belum_ada_action_plan';
          } else if (tags.some(function (t) { return t.status === 'on_progress'; })) {
            status = 'on_progress';
          } else {
            status = 'closed';
          }
        }
        var quantity = catObj ? tags.reduce(function (n, t) { return n + t.quantity; }, 0) : null;
        var contributionPct = (catObj && denominator > 0) ? (quantity / denominator * 100) : null;
        var label = '';
        if (catObj) {
          var pctStr = (contributionPct == null) ? '—' : (contributionPct.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%');
          label = p.blok + '\n' + pctStr;
        } else {
          label = p.blok + '\n' + tags.length + ' tagging';
        }
        metrics[k] = {
          blok: p.blok,
          estate: p.estate,
          divisi: p.divisi,
          status: status,
          color: PROBLEM_WORKFLOW_COLORS[status],
          tagCount: tags.length,
          quantity: quantity,
          unit: catObj ? catObj.unit : null,
          contributionPct: contributionPct,
          denominator: denominator,
          label: label,
          tags: tags
        };
      });

      return {
        visibleTagging: selected,
        metrics: {
          get: function (k) { return metrics[k]; },
          all: metrics
        },
        category: catObj,
        denominator: denominator
      };
    }

    return {
      categories: categories,
      taggingRecords: data,
      filterRecords: filterRecords,
      getMapMetrics: getMapMetrics
    };
  }

  function switchMapMode(mode) {
    state.mapMode = mode === 'problem' ? 'problem' : 'coverage';
    if (state.geoJsonData) {
      syncProblemMapFromDashboard();
    } else if (!state.problemAnalytics && typeof createSPTProblemAnalytics === 'function' && state.problemTagsGeoJson && state.geoJsonData) {
      state.problemAnalytics = createSPTProblemAnalytics({
        tagGeojson: state.problemTagsGeoJson,
        tnkePolygons: state.geoJsonData,
        problemMaster: state.problemMaster || window.TNKE_SPT_PROBLEM_MASTER_16,
        actionPlanMockup: state.actionPlanMockup || window.TNKE_ACTION_PLAN_MOCKUP
      });
    }
    var toggleGroup = document.getElementById('mapModeToggleGroup');
    var btnCov = document.getElementById('btnMapModeCoverage');
    var btnPrb = document.getElementById('btnMapModeProblem');
    var catWrap = document.getElementById('problemCategoryMapWrap');
    var bccrWrap = document.getElementById('bccrMonthMapWrap');
    var titleEl = document.getElementById('mapTitleText');
    var subEl = document.getElementById('mapSubtitleText');
    var covTabs = document.getElementById('legendTabsWrap');
    var prbHeader = document.getElementById('problemLegendHeaderTitle');
    var covLegend = document.getElementById('legendContentBody');
    var prbLegend = document.getElementById('problemLegendBody');

    if (state.mapMode === 'problem') {
      if (toggleGroup) toggleGroup.classList.add('problem-active');
      if (btnCov) {
        btnCov.classList.remove('active', 'coverage-active');
        btnCov.setAttribute('aria-selected', 'false');
      }
      if (btnPrb) {
        btnPrb.classList.add('active', 'problem-active');
        btnPrb.setAttribute('aria-selected', 'true');
      }
      if (catWrap) catWrap.style.display = 'inline-flex';
      if (bccrWrap) bccrWrap.style.display = 'none';
      if (titleEl) titleEl.textContent = 'Peta Status Permasalahan & Action Plan';
      if (subEl) subEl.textContent = 'Status masalah dan tindak lanjut per blok (Belum ada > On Progress > Closed)';
      if (covTabs) covTabs.style.display = 'none';
      if (prbHeader) prbHeader.style.display = 'flex';
      if (covLegend) covLegend.style.display = 'none';
      if (prbLegend) prbLegend.style.display = 'flex';
    } else {
      if (toggleGroup) toggleGroup.classList.remove('problem-active');
      if (btnCov) {
        btnCov.classList.add('active', 'coverage-active');
        btnCov.setAttribute('aria-selected', 'true');
      }
      if (btnPrb) {
        btnPrb.classList.remove('active', 'problem-active');
        btnPrb.setAttribute('aria-selected', 'false');
      }
      if (catWrap) catWrap.style.display = 'none';
      if (bccrWrap) bccrWrap.style.display = 'inline-flex';
      var isBccrFill = ((state.mapColorMetric || 'bccr') === 'bccr');
      if (titleEl) titleEl.textContent = isBccrFill ? 'Peta BCCR & Coverage Observasi Blok' : 'Peta Coverage Observasi & BCCR Blok';
      if (subEl) subEl.textContent = isBccrFill
        ? 'Warna blok = BCCR produksi · Angka label = Coverage observasi'
        : 'Warna blok = Coverage observasi · Angka label = Obs & BCCR';
      if (covTabs) covTabs.style.display = 'flex';
      if (prbHeader) prbHeader.style.display = 'none';
      if (covLegend) covLegend.style.display = 'flex';
      if (prbLegend) prbLegend.style.display = 'none';
    }

    if (state.geoJsonData) {
      renderGeoJsonLayers(state.geoJsonData);
    }
    renderProblemTagMarkers();
  }

  function changeProblemCategory(catId) {
    state.problemCategory = catId || 'all';
    var selMap = document.getElementById('selProblemCategoryMap');
    if (selMap && selMap.value !== state.problemCategory) {
      selMap.value = state.problemCategory;
    }
    if (state.geoJsonData) {
      renderGeoJsonLayers(state.geoJsonData);
    }
    renderProblemTagMarkers();
    if (state.isDrawerOpen && state.selectedBlockKey) {
      var parts = state.selectedBlockKey.split('|');
      var bData = window.tnkeStore ? window.tnkeStore.getBlockData(parts[0], parts[1], parts[2], state.activeActivityFilter) : null;
      if (bData) populateDrawer(bData);
    }
  }

  function populateProblemCategoryDropdowns() {
    var categories = (state.problemMaster && state.problemMaster.categories) ||
                     (window.TNKE_SPT_PROBLEM_MASTER_16 && window.TNKE_SPT_PROBLEM_MASTER_16.categories) ||
                     [];
    var selMap = document.getElementById('selProblemCategoryMap');
    if (selMap) {
      selMap.innerHTML = '<option value="all">Semua Permasalahan</option>';
      categories.forEach(function (c) {
        var opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name + ' (' + c.unit + ')';
        selMap.appendChild(opt);
      });
      selMap.value = state.problemCategory || 'all';
    }

    var selProb = document.getElementById('filterProblem');
    if (selProb) {
      var currentProbVal = selProb.value;
      selProb.innerHTML = '<option value="all">Semua Problem (16)</option>';
      categories.forEach(function (c) {
        var opt = document.createElement('option');
        opt.value = c.name;
        opt.textContent = c.name + ' (' + c.unit + ')';
        selProb.appendChild(opt);
      });
      if (currentProbVal && currentProbVal !== 'all') selProb.value = currentProbVal;
    }

    var selAct = document.getElementById('filterProblemAction');
    if (selAct) {
      var currentActVal = selAct.value;
      selAct.innerHTML = '<option value="all">Semua Problem (16)</option>';
      categories.forEach(function (c) {
        var opt = document.createElement('option');
        opt.value = c.name;
        opt.textContent = c.name + ' (' + c.unit + ')';
        selAct.appendChild(opt);
      });
      if (currentActVal && currentActVal !== 'all') selAct.value = currentActVal;
    }
  }

  async function initMaps() {
    if (state.mapsInitialized) {
      triggerMapsResize();
      return;
    }
    if (typeof L === 'undefined') {
      console.warn('Leaflet not loaded');
      return;
    }
    var defaultCenter = [0.5317, 111.7834]; // TNKE Bounding Box Center
    var defaultZoom = 12;
    var tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    var tileOptions = {
      maxZoom: 18,
      attribution: 'OpenStreetMap'
    };
    try {
      var mapEl = document.getElementById('mapAssessment') || document.getElementById('mapBCCR') || document.getElementById('mapProblem');
      if (mapEl) {
        state.mapAssessment = L.map(mapEl.id, {
          center: defaultCenter,
          zoom: defaultZoom,
          zoomControl: false,
          attributionControl: false,
          preferCanvas: true
        });
        state.mapBccr = state.mapAssessment;
        state.mapProblem = state.mapAssessment;
        // Dual basemap options: OpenStreetMap & ArcGIS World Imagery
        state.basemapOsm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors'
        });
        state.basemapArcgis = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 19,
          attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
        });
        
        // Default to ArcGIS satellite imagery as requested
        state.activeBasemap = 'arcgis';
        try {
          state.basemapArcgis.addTo(state.mapAssessment);
        } catch (tileErr) {
          console.warn('ArcGIS tile layer error, fallback to OSM:', tileErr);
          state.basemapOsm.addTo(state.mapAssessment);
          state.activeBasemap = 'osm';
        }
        try {
          L.control.zoom({ position: 'topleft' }).addTo(state.mapAssessment);
        } catch (zErr) {}
        updateMapZoomClasses();
        state.mapAssessment.on('zoomend', function () {
          updateMapZoomClasses();
          renderTrackingLayers();
        });
      }
      state.mapsInitialized = true;
      await loadGeoJsonData();
    } catch (err) {
      console.error('Map initialization failed:', err);
    }
  }

  function setBasemapLayer(layerType) {
    state.activeBasemap = layerType || 'arcgis';
    if (!state.mapAssessment) return;
    try {
      if (state.basemapOsm && state.mapAssessment.hasLayer(state.basemapOsm)) {
        state.mapAssessment.removeLayer(state.basemapOsm);
      }
      if (state.basemapArcgis && state.mapAssessment.hasLayer(state.basemapArcgis)) {
        state.mapAssessment.removeLayer(state.basemapArcgis);
      }
      if (state.activeBasemap === 'arcgis') {
        if (!state.basemapArcgis) {
          state.basemapArcgis = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            maxZoom: 19,
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
          });
        }
        state.basemapArcgis.addTo(state.mapAssessment);
        if (state.basemapArcgis.bringToBack) state.basemapArcgis.bringToBack();
      } else {
        if (!state.basemapOsm) {
          state.basemapOsm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors'
          });
        }
        state.basemapOsm.addTo(state.mapAssessment);
        if (state.basemapOsm.bringToBack) state.basemapOsm.bringToBack();
      }
      var btnOsm = document.getElementById('btnBasemapOsm');
      var btnArcgis = document.getElementById('btnBasemapArcgis');
      if (btnOsm) {
        if (state.activeBasemap === 'osm') {
          btnOsm.classList.add('active');
          btnOsm.setAttribute('aria-pressed', 'true');
        } else {
          btnOsm.classList.remove('active');
          btnOsm.setAttribute('aria-pressed', 'false');
        }
      }
      if (btnArcgis) {
        if (state.activeBasemap === 'arcgis') {
          btnArcgis.classList.add('active');
          btnArcgis.setAttribute('aria-pressed', 'true');
        } else {
          btnArcgis.classList.remove('active');
          btnArcgis.setAttribute('aria-pressed', 'false');
        }
      }
    } catch (e) {
      console.warn('setBasemapLayer error:', e);
    }
  }
  async function loadGeoJsonData() {
    var bccrLoading = document.getElementById('mapAssessmentLoading') || document.getElementById('mapBccrLoading');
    function hideLoaders() {
      if (bccrLoading) {
        bccrLoading.classList.add('hidden');
        bccrLoading.style.display = 'none';
      }
    }
    try {
      var geojson = null;
      if (window.TNKE_GEOJSON && window.TNKE_GEOJSON.features && window.TNKE_GEOJSON.features.length > 0) {
        geojson = window.TNKE_GEOJSON;
      } else {
        var response = await fetch('./TNKE.json');
        if (!response.ok) throw new Error('HTTP status ' + response.status);
        var payload = await response.json();
        geojson = payload.data ?? payload;
      }
      if (!geojson || geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) {
        throw new Error('Format GeoJSON TNKE tidak valid');
      }
      window.TNKE_GEOJSON = geojson;
      if (window.tnkeStore) {
        window.tnkeStore.ensureInitialized(geojson);
      }
      state.geoJsonData = geojson;
      // Load tracking GeoJSON (fetch ./tracking/tnke_tracking.geojson, fallback to window.TNKE_TRACKING_GEOJSON)
      try {
        var trackingResp = await fetch('./tracking/tnke_tracking.geojson');
        if (trackingResp.ok) {
          state.trackingGeoJson = await trackingResp.json();
          window.TNKE_TRACKING_GEOJSON = state.trackingGeoJson;
        } else if (window.TNKE_TRACKING_GEOJSON && window.TNKE_TRACKING_GEOJSON.features) {
          state.trackingGeoJson = window.TNKE_TRACKING_GEOJSON;
        }
      } catch (tErr) {
        if (window.TNKE_TRACKING_GEOJSON && window.TNKE_TRACKING_GEOJSON.features) {
          state.trackingGeoJson = window.TNKE_TRACKING_GEOJSON;
        } else {
          console.warn('Could not load tracking geojson:', tErr);
        }
      }
      // Load problem tags GeoJSON (fetch ./tracking/tnke_problem_tags.geojson, fallback to window.TNKE_PROBLEM_TAGS_GEOJSON)
      try {
        var tagsResp = await fetch('./tracking/tnke_problem_tags.geojson');
        if (tagsResp.ok) {
          state.problemTagsGeoJson = await tagsResp.json();
          window.TNKE_PROBLEM_TAGS_GEOJSON = state.problemTagsGeoJson;
        } else if (window.TNKE_PROBLEM_TAGS_GEOJSON && window.TNKE_PROBLEM_TAGS_GEOJSON.features) {
          state.problemTagsGeoJson = window.TNKE_PROBLEM_TAGS_GEOJSON;
        }
      } catch (ptErr) {
        if (window.TNKE_PROBLEM_TAGS_GEOJSON && window.TNKE_PROBLEM_TAGS_GEOJSON.features) {
          state.problemTagsGeoJson = window.TNKE_PROBLEM_TAGS_GEOJSON;
        } else {
          console.warn('Could not load problem tags geojson:', ptErr);
        }
      }
      // Load problem master 16 (fetch ./tnke_spt_problem_master_16.json, fallback to window.TNKE_SPT_PROBLEM_MASTER_16)
      try {
        var pmResp = await fetch('./tnke_spt_problem_master_16.json');
        if (pmResp.ok) {
          state.problemMaster = await pmResp.json();
        } else if (window.TNKE_SPT_PROBLEM_MASTER_16) {
          state.problemMaster = window.TNKE_SPT_PROBLEM_MASTER_16;
        }
      } catch (pmErr) {
        if (window.TNKE_SPT_PROBLEM_MASTER_16) {
          state.problemMaster = window.TNKE_SPT_PROBLEM_MASTER_16;
        }
      }

      // Load action plan mockup (fetch ./tnke_action_plan_mockup.json, fallback to window.TNKE_ACTION_PLAN_MOCKUP)
      try {
        var apResp = await fetch('./tnke_action_plan_mockup.json');
        if (apResp.ok) {
          state.actionPlanMockup = await apResp.json();
        } else if (window.TNKE_ACTION_PLAN_MOCKUP) {
          state.actionPlanMockup = window.TNKE_ACTION_PLAN_MOCKUP;
        }
      } catch (apErr) {
        if (window.TNKE_ACTION_PLAN_MOCKUP) {
          state.actionPlanMockup = window.TNKE_ACTION_PLAN_MOCKUP;
        }
      }

      // Save raw GeoJSON coordinates (read-only pool) before syncing with Dashboard
      if (!state.rawProblemTagsGeoJson && state.problemTagsGeoJson) {
        state.rawProblemTagsGeoJson = state.problemTagsGeoJson;
      }
      // Initialize synced problem map data (Opsi A: Dashboard SPT_SELECTORS -> Map)
      if (!syncProblemMapFromDashboard()) {
        if (typeof createSPTProblemAnalytics === 'function' && state.problemTagsGeoJson && geojson) {
          state.problemAnalytics = createSPTProblemAnalytics({
            tagGeojson: state.problemTagsGeoJson,
            tnkePolygons: geojson,
            problemMaster: state.problemMaster || window.TNKE_SPT_PROBLEM_MASTER_16,
            actionPlanMockup: state.actionPlanMockup || window.TNKE_ACTION_PLAN_MOCKUP
          });
        }
      }
      populateProblemCategoryDropdowns();

      // Bind layer toggle checkbox
      var chkTags = document.getElementById('chkToggleProblemTags');
      if (chkTags) {
        chkTags.onchange = function () {
          state.showProblemTags = chkTags.checked;
          renderProblemTagMarkers();
        };
      }
      populateBlockFilter();
      renderGeoJsonLayers(geojson);
      hideLoaders();
      triggerMapsResize();
      updateAssessmentSummaryCards();
    } catch (err) {
      console.error('Gagal memuat TNKE.json:', err);
      hideLoaders();
      showToast('⚠️ Gagal memuat TNKE.json: ' + err.message, 5000);
    }
  }
  // =========================================================================
  // MAPS & GEOSPATIAL CONTROLLER (BCCR CHOROPLETH & TRABAS SEBARAN MASALAH)
  // =========================================================================
  function bindMapFullscreenControls() {
    // 1. Fullscreen BCCR Map (Icon button & Exit button)
    var btnFsBccr = document.getElementById('btnFullscreenBccr');
    var btnExitFsBccr = document.getElementById('btnExitFullscreenBccr');
    if (btnFsBccr) {
      btnFsBccr.onclick = function (e) {
        if (e) e.stopPropagation();
        toggleFullscreenBccr();
      };
    }
    if (btnExitFsBccr) {
      btnExitFsBccr.onclick = function (e) {
        if (e) e.stopPropagation();
        toggleFullscreenBccr(false);
      };
    }
    // 2. Fullscreen Problem Map (Icon button, floating map button & Exit button)
    var btnFsProb = document.getElementById('btnFullscreenProblem');
    var btnFloatFsProb = document.getElementById('btnFloatFullscreenProblem');
    var btnExitFsProb = document.getElementById('btnExitFullscreenProblem');
    if (btnFsProb) {
      btnFsProb.onclick = function (e) {
        if (e) e.stopPropagation();
        toggleFullscreenProblem();
      };
    }
    if (btnFloatFsProb) {
      btnFloatFsProb.onclick = function (e) {
        if (e) e.stopPropagation();
        toggleFullscreenProblem();
      };
    }
    if (btnExitFsProb) {
      btnExitFsProb.onclick = function (e) {
        if (e) e.stopPropagation();
        toggleFullscreenProblem(false);
      };
    }
    // 3. Toggle 16 Categories Legend Drawer
    var btnLegProb = document.getElementById('btnToggleLegendProblem');
    var btnLegHud = document.getElementById('btnToggleLegendHud');
    var btnCloseLeg = document.getElementById('btnCloseLegendDrawer');
    var legDrawer = document.getElementById('mapProblemLegendDrawer');
    function toggleLegendDrawer(force) {
      if (!legDrawer) return;
      var isOpen = legDrawer.style.display !== 'none';
      var willOpen = force !== undefined ? force : !isOpen;
      legDrawer.style.display = willOpen ? 'flex' : 'none';
      if (btnLegProb) btnLegProb.classList.toggle('active', willOpen);
      if (btnLegHud) btnLegHud.classList.toggle('active', willOpen);
    }
    if (btnLegProb) btnLegProb.addEventListener('click', function () { toggleLegendDrawer(); });
    if (btnLegHud) btnLegHud.addEventListener('click', function () { toggleLegendDrawer(); });
    if (btnCloseLeg) btnCloseLeg.addEventListener('click', function () { toggleLegendDrawer(false); });
    // 4. Keyboard Escape to exit Fullscreen, Add Mode, or Legend
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) {
        if (state.addFindingMode) {
          cancelAddFindingMode();
          return;
        }
        if (legDrawer && legDrawer.style.display !== 'none') {
          toggleLegendDrawer(false);
          return;
        }
        if (state.isFullscreenProblem) toggleFullscreenProblem(false);
        if (state.isFullscreenBccr) toggleFullscreenBccr(false);
      }
    });
    // 5. Native Fullscreen API Event Listener
    document.addEventListener('fullscreenchange', function () {
      var fsEl = document.fullscreenElement;
      if (!fsEl) {
        if (state.isFullscreenBccr) {
          state.isFullscreenBccr = false;
          var pBccr = document.getElementById('panelMapBccr');
          if (pBccr) pBccr.classList.remove('panel-fullscreen');
          var hudBccr = document.getElementById('hudMapBccr');
          if (hudBccr) hudBccr.style.display = 'none';
          if (state.mapBccr) state.mapBccr.invalidateSize();
        }
        if (state.isFullscreenProblem) {
          state.isFullscreenProblem = false;
          var pProb = document.getElementById('panelMapProblem');
          if (pProb) pProb.classList.remove('panel-fullscreen');
          var hudProb = document.getElementById('hudMapProblem');
          if (hudProb) hudProb.style.display = 'none';
          var exitBtn = document.getElementById('btnExitFullscreenProblem');
          if (exitBtn) exitBtn.style.display = 'none';
          if (state.mapProblem) {
            state.mapProblem.invalidateSize();
            updateProblemMapSemanticZoom();
          }
        }
        document.body.classList.remove('has-fullscreen-map');
      }
    });
  }
  function toggleFullscreenBccr(forceState) {
    var panel = document.getElementById('panelMapBccr');
    var hud = document.getElementById('hudMapBccr');
    if (!panel) return;
    var willBeFull = forceState !== undefined ? forceState : !state.isFullscreenBccr;
    state.isFullscreenBccr = willBeFull;
    if (willBeFull) {
      if (state.isFullscreenProblem) toggleFullscreenProblem(false);
      panel.classList.add('panel-fullscreen');
      document.body.classList.add('has-fullscreen-map');
      if (hud) hud.style.display = 'flex';
      syncBccrHudFilters();
      try {
        if (!document.fullscreenElement && panel.requestFullscreen) {
          panel.requestFullscreen().catch(function () {});
        }
      } catch (e) {}
      showToast('Mode Layar Penuh Peta BCCR aktif [Tekan Esc untuk keluar]');
    } else {
      panel.classList.remove('panel-fullscreen');
      document.body.classList.remove('has-fullscreen-map');
      if (hud) hud.style.display = 'none';
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        }
      } catch (e) {}
    }
    setTimeout(function () {
      if (state.mapBccr) state.mapBccr.invalidateSize();
    }, 60);
    setTimeout(function () {
      if (state.mapBccr) state.mapBccr.invalidateSize();
    }, 220);
  }
  function toggleFullscreenProblem(forceState) {
    var panel = document.getElementById('panelMapProblem');
    var hud = document.getElementById('hudMapProblem');
    var exitBtn = document.getElementById('btnExitFullscreenProblem');
    if (!panel) return;
    var willBeFull = forceState !== undefined ? forceState : !state.isFullscreenProblem;
    state.isFullscreenProblem = willBeFull;
    if (willBeFull) {
      if (state.isFullscreenBccr) toggleFullscreenBccr(false);
      panel.classList.add('panel-fullscreen');
      document.body.classList.add('has-fullscreen-map');
      if (hud) hud.style.display = 'flex';
      if (exitBtn) exitBtn.style.display = 'inline-flex';
      syncHudFilters();
      try {
        if (!document.fullscreenElement && panel.requestFullscreen) {
          panel.requestFullscreen().catch(function () {});
        }
      } catch (e) {}
      showToast('Mode Layar Penuh Peta Sebaran Masalah aktif');
    } else {
      panel.classList.remove('panel-fullscreen');
      document.body.classList.remove('has-fullscreen-map');
      if (hud) hud.style.display = 'none';
      if (exitBtn) exitBtn.style.display = 'none';
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        }
      } catch (e) {}
    }
    setTimeout(function () {
      if (state.mapProblem) {
        state.mapProblem.invalidateSize();
        updateProblemMapSemanticZoom();
      }
    }, 60);
    setTimeout(function () {
      if (state.mapProblem) {
        state.mapProblem.invalidateSize();
        updateProblemMapSemanticZoom();
      }
    }, 220);
  }
  function syncHudFilters() {
    var hudDiv = document.getElementById('hudFilterDivision');
    if (hudDiv) hudDiv.value = state.division || 'all';
    populateHudBlockFilter(state.division);
    var hudBlk = document.getElementById('hudFilterBlock');
    if (hudBlk) hudBlk.value = state.block || 'all';
    var hudCat = document.getElementById('hudFilterCategory');
    if (hudCat) hudCat.value = state.problemFilterCategory || 'all';
    var hudSens = document.getElementById('hudFilterSensitivity');
    if (hudSens) hudSens.value = state.problemFilterSensitivity || 'all';
    var hudStat = document.getElementById('hudFilterStatus');
    if (hudStat) hudStat.value = state.problemFilterStatus || 'all';
    var hudTf = document.getElementById('hudFilterTimeframe');
    if (hudTf) hudTf.value = state.problemFilterTimeframe || 'all';
    syncResetManualButton();
  }
  function syncBccrHudFilters() {
    var hudDiv = document.getElementById('hudBccrFilterDivision');
    if (hudDiv) hudDiv.value = state.division || 'all';
    populateBccrHudBlockFilter(state.division);
    var hudBlk = document.getElementById('hudBccrFilterBlock');
    if (hudBlk) hudBlk.value = state.block || 'all';
    var hudRange = document.getElementById('hudBccrFilterRange');
    if (hudRange) hudRange.value = state.bccrFilterRange || 'all';
  }
  function populateHudBlockFilter(selectedDiv) {
    var blkSelect = document.getElementById('hudFilterBlock');
    if (!blkSelect || !window.SPT_DATA) return;
    var allBlks = window.SPT_DATA.ALL_BLOCKS || [];
    var filteredBlks = allBlks;
    if (selectedDiv && selectedDiv !== 'all') {
      filteredBlks = allBlks.filter(function (b) { return b.divisi === selectedDiv; });
    }
    var blkHtml = '<option value="all">Semua Blok (' + filteredBlks.length + ')</option>';
    filteredBlks.forEach(function (b) {
      blkHtml += '<option value="' + b.blok + '">' + b.blok + ' (' + b.openProblems + ' temuan)</option>';
    });
    blkSelect.innerHTML = blkHtml;
    blkSelect.value = state.block && filteredBlks.some(function(b){ return b.blok === state.block; }) ? state.block : 'all';
  }
  function populateBccrHudBlockFilter(selectedDiv) {
    var blkSelect = document.getElementById('hudBccrFilterBlock');
    if (!blkSelect || !window.SPT_DATA) return;
    var allBlks = window.SPT_DATA.ALL_BLOCKS || [];
    var filteredBlks = allBlks;
    if (selectedDiv && selectedDiv !== 'all') {
      filteredBlks = allBlks.filter(function (b) { return b.divisi === selectedDiv; });
    }
    var blkHtml = '<option value="all">Semua Blok (' + filteredBlks.length + ')</option>';
    filteredBlks.forEach(function (b) {
      blkHtml += '<option value="' + b.blok + '">' + b.blok + ' (' + b.bccrYTD + '%)</option>';
    });
    blkSelect.innerHTML = blkHtml;
    blkSelect.value = state.block && filteredBlks.some(function(b){ return b.blok === state.block; }) ? state.block : 'all';
  }
  function syncResetManualButton() {
    var btnReset = document.getElementById('btnResetManualFindings');
    if (!btnReset || !window.SPT_DATA) return;
    var manuals = window.SPT_DATA.getManualFindings();
    if (manuals.length > 0) {
      btnReset.style.display = 'inline-flex';
      btnReset.title = 'Reset ' + manuals.length + ' temuan manual lokal';
    } else {
      btnReset.style.display = 'none';
    }
  }
  function bindMapBccrFilters() {
    var divSelect = document.getElementById('hudBccrFilterDivision');
    var blkSelect = document.getElementById('hudBccrFilterBlock');
    var rangeSelect = document.getElementById('hudBccrFilterRange');
    var fitBtn = document.getElementById('btnBccrFitBounds');
    var resetBtn = document.getElementById('btnBccrResetFilter');
    if (divSelect) {
      divSelect.addEventListener('change', function () {
        state.division = divSelect.value;
        state.block = 'all';
        var mainDiv = document.getElementById('divisionFilter');
        if (mainDiv) mainDiv.value = divSelect.value;
        populateBlockFilter();
        populateBccrHudBlockFilter(divSelect.value);
        onFilterChanged();
        updateMapHighlight();
      });
    }
    if (blkSelect) {
      blkSelect.addEventListener('change', function () {
        state.block = blkSelect.value;
        var mainBlk = document.getElementById('blockFilter');
        if (mainBlk) mainBlk.value = blkSelect.value;
        onFilterChanged();
        updateMapHighlight();
        if (state.block !== 'all' && state.mapBccr && state.bccrGeoJsonLayer) {
          state.bccrGeoJsonLayer.eachLayer(function (layer) {
            var p = layer.feature ? layer.feature.properties : {};
            if (p.blok === state.block) {
              state.mapBccr.fitBounds(layer.getBounds(), { maxZoom: 16, padding: [30, 30] });
            }
          });
        }
      });
    }
    if (rangeSelect) {
      rangeSelect.addEventListener('change', function () {
        state.bccrFilterRange = rangeSelect.value;
        updateMapHighlight();
      });
    }
    if (fitBtn) {
      fitBtn.addEventListener('click', function () {
        if (state.mapBccr && state.bccrGeoJsonLayer) {
          state.mapBccr.fitBounds(state.bccrGeoJsonLayer.getBounds(), { padding: [20, 20] });
        }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.division = 'all';
        state.block = 'all';
        state.bccrFilterRange = 'all';
        if (divSelect) divSelect.value = 'all';
        if (blkSelect) blkSelect.value = 'all';
        if (rangeSelect) rangeSelect.value = 'all';
        var mainDiv = document.getElementById('divisionFilter');
        if (mainDiv) mainDiv.value = 'all';
        populateBlockFilter();
        populateBccrHudBlockFilter('all');
        onFilterChanged();
        if (state.mapBccr && state.bccrGeoJsonLayer) {
          state.mapBccr.fitBounds(state.bccrGeoJsonLayer.getBounds(), { padding: [20, 20] });
        }
        showToast('Filter BCCR direset ke seluruh estate');
      });
    }
  }
  function bindMapProblemFilters() {
    // 1. Division Select in HUD
    var hudDiv = document.getElementById('hudFilterDivision');
    if (hudDiv) {
      hudDiv.value = state.division || 'DIVISI 3';
      hudDiv.addEventListener('change', function () {
        state.division = hudDiv.value;
        state.problemFilterDivision = hudDiv.value;
        state.block = 'all';
        state.problemFilterBlock = 'all';
        state.focusedBlock = null;
        var mainDiv = document.getElementById('divisionFilter');
        if (mainDiv) mainDiv.value = hudDiv.value;
        populateBlockFilter();
        populateHudBlockFilter(hudDiv.value);
        onFilterChanged();
        var locText = document.getElementById('hudProblemLocationText');
        if (locText) {
          locText.textContent = hudDiv.value === 'all' ? 'Estate SKDE · Semua Divisi' : ('Estate SKDE · ' + hudDiv.value);
        }
        updateProblemMapSemanticZoom();
        showToast('Filter Divisi: ' + (hudDiv.value === 'all' ? 'Semua Divisi' : hudDiv.value));
      });
    }
    // 2. Block select in HUD
    populateHudBlockFilter(state.division || 'DIVISI 3');
    var blkSelect = document.getElementById('hudFilterBlock');
    if (blkSelect) {
      blkSelect.addEventListener('change', function () {
        var blk = blkSelect.value;
        state.problemFilterBlock = blk;
        state.block = blk;
        state.focusedBlock = blk === 'all' ? null : blk;
        var mainBlk = document.getElementById('blockFilter');
        if (mainBlk) mainBlk.value = blk;
        var locText = document.getElementById('hudProblemLocationText');
        if (locText) {
          locText.textContent = blk === 'all'
            ? ('Estate SKDE · ' + (state.division === 'all' ? 'Semua Divisi' : state.division))
            : ('Estate SKDE · ' + (state.division === 'all' ? '' : state.division + ' · ') + 'Blok ' + blk);
        }
        updateProblemMapSemanticZoom();
        if (blk !== 'all' && state.mapProblem && state.problemGeoJsonLayer) {
          state.problemGeoJsonLayer.eachLayer(function (layer) {
            var p = layer.feature ? layer.feature.properties : {};
            if (p.blok === blk) {
              state.mapProblem.flyToBounds(layer.getBounds(), { maxZoom: 16, padding: [40, 40] });
            }
          });
        }
      });
    }
    // 3. Category select (16 master problems)
    var catSelect = document.getElementById('hudFilterCategory');
    if (catSelect && window.SPT_DATA) {
      var probs = window.SPT_DATA.MASTER_PROBLEMS || [];
      var catHtml = '<option value="all">Semua Permasalahan (16)</option>';
      probs.forEach(function (p) {
        catHtml += '<option value="' + p.problem + '">' + p.no + '. ' + p.problem + '</option>';
      });
      catSelect.innerHTML = catHtml;
      catSelect.addEventListener('change', function () {
        state.problemFilterCategory = catSelect.value;
        updateProblemMapSemanticZoom();
        showToast('Filter Masalah: ' + (catSelect.value === 'all' ? 'Semua (16)' : catSelect.value));
      });
    }
    // 4. Sensitivity Select
    var sensSelect = document.getElementById('hudFilterSensitivity');
    if (sensSelect) {
      sensSelect.addEventListener('change', function () {
        state.problemFilterSensitivity = sensSelect.value;
        updateProblemMapSemanticZoom();
      });
    }
    // 5. Status Select
    var statusSelect = document.getElementById('hudFilterStatus');
    if (statusSelect) {
      statusSelect.addEventListener('change', function () {
        state.problemFilterStatus = statusSelect.value;
        updateProblemMapSemanticZoom();
      });
    }
    // 6. Timeframe Select
    var tfSelect = document.getElementById('hudFilterTimeframe');
    if (tfSelect) {
      tfSelect.addEventListener('change', function () {
        state.problemFilterTimeframe = tfSelect.value;
        updateProblemMapSemanticZoom();
      });
    }
    // 7. Fit Wilayah
    var fitBtn = document.getElementById('btnProblemFitBounds');
    if (fitBtn) {
      fitBtn.addEventListener('click', function () {
        if (state.mapProblem && state.problemGeoJsonLayer) {
          state.mapProblem.fitBounds(state.problemGeoJsonLayer.getBounds(), { padding: [20, 20] });
        }
      });
    }
    // 8. Reset Filter
    var resetBtn = document.getElementById('btnProblemResetFilter');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.problemFilterDivision = 'all';
        state.division = 'all';
        state.problemFilterBlock = 'all';
        state.block = 'all';
        state.problemFilterCategory = 'all';
        state.problemFilterSensitivity = 'all';
        state.problemFilterStatus = 'all';
        state.problemFilterTimeframe = 'all';
        state.focusedBlock = null;
        if (hudDiv) hudDiv.value = 'all';
        if (blkSelect) blkSelect.value = 'all';
        if (catSelect) catSelect.value = 'all';
        if (sensSelect) sensSelect.value = 'all';
        if (statusSelect) statusSelect.value = 'all';
        if (tfSelect) tfSelect.value = 'all';
        var mainDiv = document.getElementById('divisionFilter');
        if (mainDiv) mainDiv.value = 'all';
        populateBlockFilter();
        populateHudBlockFilter('all');
        onFilterChanged();
        if (state.mapProblem && state.problemGeoJsonLayer) {
          state.mapProblem.fitBounds(state.problemGeoJsonLayer.getBounds(), { padding: [20, 20] });
        }
        updateProblemMapSemanticZoom();
        showToast('Filter Peta Masalah direset');
      });
    }
  }
  function renderProblemLegendDrawer() {
    var container = document.getElementById('legendCategoriesGrid');
    if (!container || !window.SPT_DATA) return;
    var probs = window.SPT_DATA.MASTER_PROBLEMS || [];
    var html = '';
    probs.forEach(function (p) {
      var sensClass = p.sensitivity === 'Major' ? 'badge-major' : 'badge-minor';
      var pinSymbolIcon = p.pinType === 'drop' ? '💧' : '📍';
      html += '<div class="legend-category-row" data-category="' + p.problem + '" title="Klik untuk filter kategori ' + p.problem + '">' +
        '<div class="legend-cat-left">' +
          '<span class="legend-pin-sample" style="background:' + p.color + ';"></span>' +
          '<span class="legend-cat-name">' + p.no + '. ' + p.problem + ' <small style="color:var(--text-muted);">(' + (p.pinType === 'drop' ? 'Drop' : 'Klasik') + ')</small></span>' +
        '</div>' +
        '<span class="legend-cat-badge ' + sensClass + '">' + p.sensitivity + ' · ' + p.unit + '</span>' +
      '</div>';
    });
    container.innerHTML = html;
    var rows = container.querySelectorAll('.legend-category-row');
    rows.forEach(function (r) {
      r.addEventListener('click', function () {
        var cat = r.getAttribute('data-category');
        var sel = document.getElementById('hudFilterCategory');
        if (sel) {
          sel.value = cat;
          state.problemFilterCategory = cat;
          updateProblemMapSemanticZoom();
          showToast('Filter Kategori: ' + cat);
        }
      });
    });
  }
  function updateBccrLabelsVisibility() {
    if (!state.mapBccr || !state.bccrLabelsLayer) return;
    var zoom = state.mapBccr.getZoom();
    if (zoom >= CONFIG.LABEL_ZOOM_THRESHOLD) {
      if (!state.mapBccr.hasLayer(state.bccrLabelsLayer)) {
        state.mapBccr.addLayer(state.bccrLabelsLayer);
      }
    } else {
      if (state.mapBccr.hasLayer(state.bccrLabelsLayer)) {
        state.mapBccr.removeLayer(state.bccrLabelsLayer);
      }
    }
  }
  function getFilteredFindings() {
    var all = (state.allFindings && state.allFindings.length > 0)
      ? state.allFindings
      : (window.SPT_DATA ? window.SPT_DATA.ACTION_PLANS || [] : []);
    var activeDiv = state.problemFilterDivision || state.division;
    var activeBlk = state.problemFilterBlock || state.block;
    var cat = state.problemFilterCategory;
    var sens = state.problemFilterSensitivity;
    var stat = state.problemFilterStatus;
    var tf = state.problemFilterTimeframe;
    return all.filter(function (iss) {
      if (activeDiv && activeDiv !== 'all' && iss.divisi !== activeDiv) return false;
      if (activeBlk && activeBlk !== 'all' && iss.blok !== activeBlk) return false;
      if (cat && cat !== 'all' && iss.problem !== cat && iss.category !== cat) return false;
      if (sens && sens !== 'all' && iss.sensitivity !== sens) return false;
      if (stat && stat !== 'all') {
        if (stat === 'Belum Ditangani' && (iss.status === 'Belum Ditangani' || iss.status === 'Belum Dikerjakan' || iss.status === 'Open')) {
          // match
        } else if (iss.status !== stat) {
          return false;
        }
      }
      if (tf && tf !== 'all' && iss.timeframe !== tf) return false;
      return true;
    });
  }
  /**
   * SEMANTIC ZOOM & VIEWPORT CULLING CONTROLLER
   * Hard Rule: Overview / Non-fullscreen shows dual Major/Minor summary badges per block.
   * Fullscreen AND Zoom >= 15 shows individual micro placemarks with viewport culling.
   * Summary markers and individual pins NEVER appear simultaneously.
   */
  function updateProblemMapSemanticZoom() {
    if (!state.mapProblem) return;
    var zoom = state.mapProblem.getZoom();
    var isMicroMode = state.isFullscreenProblem && zoom >= CONFIG.BLOCK_ZOOM_THRESHOLD;
    if (isMicroMode) {
      // 1. Remove and clear summary markers layer completely
      if (state.mapProblemSummaryLayer) {
        state.mapProblemSummaryLayer.clearLayers();
        if (state.mapProblem.hasLayer(state.mapProblemSummaryLayer)) {
          state.mapProblem.removeLayer(state.mapProblemSummaryLayer);
        }
      }
      // 2. Add micro markers layer if not present
      if (state.problemMicroMarkersLayer && !state.mapProblem.hasLayer(state.problemMicroMarkersLayer)) {
        state.mapProblem.addLayer(state.problemMicroMarkersLayer);
      }
      // 3. Render viewport culled individual placemarks
      updateViewportCulledPins();
    } else {
      // 1. Remove and clear micro markers layer completely
      if (state.problemMicroMarkersLayer) {
        state.problemMicroMarkersLayer.clearLayers();
        if (state.mapProblem.hasLayer(state.problemMicroMarkersLayer)) {
          state.mapProblem.removeLayer(state.problemMicroMarkersLayer);
        }
      }
      // 2. Add summary markers layer if not present
      if (state.mapProblemSummaryLayer && !state.mapProblem.hasLayer(state.mapProblemSummaryLayer)) {
        state.mapProblem.addLayer(state.mapProblemSummaryLayer);
      }
      // 3. Render single Major/Minor summary badge per block
      renderSummaryMarkers();
    }
    // Block labels visibility based on zoom threshold 14
    if (zoom >= CONFIG.LABEL_ZOOM_THRESHOLD) {
      if (state.problemLabelsLayer && !state.mapProblem.hasLayer(state.problemLabelsLayer)) {
        state.mapProblem.addLayer(state.problemLabelsLayer);
      }
    } else {
      if (state.problemLabelsLayer && state.mapProblem.hasLayer(state.problemLabelsLayer)) {
        state.mapProblem.removeLayer(state.problemLabelsLayer);
      }
    }
    // Floating status readout
    var indText = document.getElementById('mapFloatingText');
    if (indText) {
      if (isMicroMode) {
        indText.textContent = 'Level Blok (Zoom ' + zoom + ') · Mode Layar Penuh: Menampilkan titik temuan individual per blok';
      } else if (state.isFullscreenProblem) {
        indText.textContent = 'Level Ringkasan (Zoom ' + zoom + ') · Perbesar peta ke zoom ≥ ' + CONFIG.BLOCK_ZOOM_THRESHOLD + ' untuk melihat titik individual';
      } else {
        indText.textContent = 'Level Ringkasan Blok · Aktifkan Fullscreen & Zoom In (≥ ' + CONFIG.BLOCK_ZOOM_THRESHOLD + ') untuk analisa titik individual';
      }
    }
  }
  function updateViewportCulledPins() {
    if (!state.mapProblem || !state.problemMicroMarkersLayer) return;
    state.problemMicroMarkersLayer.clearLayers();
    var bounds = state.mapProblem.getBounds().pad(0.12);
    var filtered = getFilteredFindings();
    var visibleCount = 0;
    filtered.forEach(function (iss) {
      if (!iss.lat || !iss.lng) return;
      var latLng = L.latLng(iss.lat, iss.lng);
      if (bounds.contains(latLng)) {
        visibleCount++;
        var marker = createPlacemarkMarker(iss);
        state.problemMicroMarkersLayer.addLayer(marker);
      }
    });
    var countText = document.getElementById('hudCountText');
    if (countText) {
      countText.textContent = visibleCount + ' / ' + filtered.length + ' Titik Terlihat';
    }
  }
  function renderSummaryMarkers() {
    if (!state.mapProblem || !state.mapProblemSummaryLayer || !state.indexedGeoData) return;
    state.mapProblemSummaryLayer.clearLayers();
    var filtered = getFilteredFindings();
    var blockFindings = {};
    filtered.forEach(function (iss) {
      var key = (iss.estate || 'SKDE') + ':' + iss.divisi + ':' + iss.blok;
      if (!blockFindings[key]) {
        blockFindings[key] = { major: 0, minor: 0, total: 0 };
      }
      if (iss.sensitivity === 'Major') blockFindings[key].major++;
      else blockFindings[key].minor++;
      blockFindings[key].total++;
    });
    var blocks = state.indexedGeoData.blocks;
    var activeDiv = state.problemFilterDivision || state.division;
    var activeBlk = state.problemFilterBlock || state.block;
    Object.keys(blocks).forEach(function (key) {
      var blk = blocks[key];
      if (activeDiv && activeDiv !== 'all' && blk.divisi !== activeDiv) return;
      if (activeBlk && activeBlk !== 'all' && blk.blok !== activeBlk) return;
      var counts = blockFindings[key];
      if (!counts || counts.total === 0) return;
      var majorPill = counts.major > 0 ? '<span class="summary-pill major">Major ' + counts.major + '</span>' : '';
      var minorPill = counts.minor > 0 ? '<span class="summary-pill minor">Minor ' + counts.minor + '</span>' : '';
      var cardHtml = '<div class="block-summary-card" data-block="' + blk.blok + '" data-divisi="' + blk.divisi + '">' +
        majorPill + minorPill +
      '</div>';
      var sumIcon = L.divIcon({
        className: 'spt-summary-marker-icon',
        html: cardHtml,
        iconSize: [80, 24],
        iconAnchor: [40, 12]
      });
      var pos = blk.interiorPoint || blk.bounds.getCenter();
      var marker = L.marker([pos.lat, pos.lng], { icon: sumIcon, interactive: true });
      marker.on('click', function () {
        focusBlockOnProblemMap(blk.divisi, blk.blok, blk.bounds);
      });
      state.mapProblemSummaryLayer.addLayer(marker);
    });
    var countText = document.getElementById('hudCountText');
    if (countText) {
      countText.textContent = filtered.length + ' Total Temuan (' + Object.keys(blockFindings).length + ' Blok)';
    }
  }
  function createPlacemarkMarker(iss) {
    var probMaster = (window.SPT_DATA.MASTER_PROBLEMS || []).find(function (m) {
      return m.no === iss.no || m.problem === iss.problem;
    });
    var pinType = (probMaster && probMaster.pinType) ? probMaster.pinType : (iss.pinType || 'classic');
    var color = iss.color || (probMaster ? probMaster.color : '#DC2626');
    var severityClass = iss.sensitivity === 'Major' ? 'major' : 'minor';
    var svgContent = '';
    if (pinType === 'drop') {
      // Pin Drop (Teardrop shape for IDs 11-16)
      svgContent = '<svg width="24" height="32" viewBox="0 0 24 32" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M12 2C7.03 2 3 6.03 3 11C3 17.5 12 30 12 30C12 30 21 17.5 21 11C21 6.03 16.97 2 12 2Z" fill="' + color + '" stroke="#FFFFFF" stroke-width="1.8"/>' +
        '<circle cx="12" cy="11" r="4" fill="#FFFFFF"/>' +
      '</svg>';
    } else {
      // Pin Klasik (Circular head + inner dot + vertical needle for IDs 01-10)
      svgContent = '<svg width="24" height="32" viewBox="0 0 24 32" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="12" cy="11" r="9" fill="' + color + '" stroke="#FFFFFF" stroke-width="2"/>' +
        '<circle cx="12" cy="11" r="3.5" fill="#FFFFFF"/>' +
        '<path d="M12 20 L12 30" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle cx="12" cy="30" r="1.5" fill="#1E293B"/>' +
      '</svg>';
    }
    var pinHtml = '<div class="spt-pin-svg-wrap ' + severityClass + '" id="pin-' + iss.id + '" title="' + iss.no + '. ' + iss.problem + ' (' + iss.sensitivity + ')">' +
      svgContent +
    '</div>';
    var customIcon = L.divIcon({
      className: 'spt-leaflet-placemark-div',
      html: pinHtml,
      iconSize: [24, 32],
      iconAnchor: [12, 30],
      popupAnchor: [0, -30]
    });
    var marker = L.marker([iss.lat, iss.lng], { icon: customIcon });
    // Lazy popup on click
    marker.bindPopup(function () {
      return buildPinPopupHtml(iss);
    });
    return marker;
  }
  function buildPinPopupHtml(iss) {
    var statusBadgeClass = 'status-belum';
    if (iss.status === 'Selesai') statusBadgeClass = 'status-selesai';
    else if (iss.status === 'Dalam Pengerjaan') statusBadgeClass = 'status-pengerjaan';
    else if (iss.status === 'Menunggu Verifikasi') statusBadgeClass = 'status-verifikasi';
    var isDone = iss.status === 'Selesai';
    var photoSection = '<div class="map-popup-photo-row">' +
      '<div class="map-popup-photo-card">' +
        '<div class="thumb-tag" style="background:#FEF3C7;color:#92400E;">FOTO SEBELUM</div>' +
        '<div class="map-popup-photo-thumb">' +
          (iss.customPhoto
            ? '<img src="' + iss.customPhoto + '" style="width:100%;height:100%;object-fit:cover;" alt="Foto Lapangan">'
            : getFieldSvg(iss.problem, false)) +
        '</div>' +
        '<div style="padding:3px 5px;font-size:9px;color:#64748B;">' + (iss.fotoSebelumDate || iss.tanggalLaporText || iss.tanggalIdentifikasi || '02 Agu 2026') + '</div>' +
      '</div>' +
      '<div class="map-popup-photo-card">' +
        '<div class="thumb-tag" style="' + (isDone ? 'background:#D1FAE5;color:#065F46;' : 'background:#F1F5F9;color:#64748B;') + '">' + (isDone ? 'FOTO SESUDAH' : 'FOTO SESUDAH') + '</div>' +
        (isDone
          ? '<div class="map-popup-photo-thumb">' + getFieldSvg(iss.problem, true) + '</div>' +
            '<div style="padding:3px 5px;font-size:9px;color:#059669;font-weight:700;">Selesai ' + (iss.fotoSesudahDate || '24 Agu 2026') + '</div>'
          : '<div style="height:55px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#F8FAFC;padding:4px;text-align:center;color:#64748B;font-size:8.5px;line-height:1.2;"><span>⏳ Belum Tersedia</span><span style="color:#94A3B8;font-size:8px;margin-top:2px;">Target: ' + iss.targetSelesai + '</span></div>'
        ) +
      '</div>' +
    '</div>';
    return '<div class="map-popup-header" style="background:' + iss.color + ';">' +
      '<strong>' + iss.no + '. ' + iss.problem + '</strong>' +
      '<span>' + iss.divisi + ' · Blok ' + iss.blok + ' (' + iss.id + ') · Sumber: ' + (iss.source || 'Trabas') + '</span>' +
    '</div>' +
    '<div class="map-popup-body">' +
      '<div class="popup-metric-row"><span>Sensitivitas:</span><strong style="color:' + (iss.sensitivity === 'Major' ? 'var(--status-red)' : 'var(--status-orange)') + ';">' + iss.sensitivity + ' (' + iss.timeframe + ')</strong></div>' +
      '<div class="popup-metric-row"><span>Rekomendasi:</span><strong>' + iss.actionPlan + '</strong></div>' +
      '<div class="popup-metric-row"><span>Volume Inventarisasi:</span><strong>' + formatNum(iss.volumeInventarisasi, 0) + ' ' + iss.unit + '</strong></div>' +
      '<div class="popup-metric-row"><span>Realisasi Fisik:</span><strong>' + formatNum(iss.realisasiTerverifikasi, 0) + ' ' + iss.unit + ' (' + iss.progress + '%)</strong></div>' +
      '<div class="popup-metric-row"><span>Status:</span><span class="badge-status ' + statusBadgeClass + '" style="font-size:10px;padding:2px 6px;">' + iss.status + '</span></div>' +
      photoSection +
      '<div style="margin-top:6px;"><button class="btn-primary" onclick="window.SPT_APP.openActionDrawer(\'' + iss.id + '\')" style="width:100%;padding:5px;font-size:11px;">Buka Detail &amp; Dokumentasi →</button></div>' +
    '</div>';
  }
        function renderGeoJsonLayers(geojson) {
    if (!state.mapsInitialized || !geojson) return;
    var mapEl = state.mapAssessment || state.mapBccr || state.mapProblem;
    if (!mapEl) return;
    if (state.assessmentGeoJsonLayer) {
      mapEl.removeLayer(state.assessmentGeoJsonLayer);
    }
    if (state.polygonLabelsLayerGroup) {
      mapEl.removeLayer(state.polygonLabelsLayerGroup);
    }
    state.featureLayersByKey = {};
    state.polygonLabelsLayerGroup = L.layerGroup().addTo(mapEl);

    var metricsRes = null;
    if (state.mapMode === 'problem' && state.problemAnalytics) {
      metricsRes = state.problemAnalytics.getMapMetrics({
        estate: state.estate,
        divisi: state.division,
        blok: state.block,
        categoryId: state.problemCategory || 'all',
        month: 9,
        year: 2026
      });
    }
    var bccrApi = window.TNKE_BCCR_DATA || null;
    var activeColorMetric = state.mapColorMetric || 'bccr'; // default: BCCR colors + Coverage % numbers
    var activeBccrMonth = Number(state.bccrMonth) || (bccrApi ? bccrApi.defaultMonth : 8);
    var activeBccrMonthLabel = (bccrApi && bccrApi.monthLabels && bccrApi.monthLabels[activeBccrMonth]) ? bccrApi.monthLabels[activeBccrMonth] : ('Bln ' + activeBccrMonth);

    state.assessmentGeoJsonLayer = L.geoJSON(geojson, {
      style: function (feature) {
        var p = feature.properties || {};
        var est = p.estate || 'TNKE';
        var div = p.divisi || 'DIVISI 1';
        var blk = p.blok || 'ALL';
        if (blk === '-') {
          return {
            fillColor: '#808080',
            weight: 1.0,
            opacity: 0.4,
            color: '#666666',
            fillOpacity: 0.15,
            interactive: false
          };
        }
        var compositeKey = est + '|' + div + '|' + blk;
        var matchDiv = state.division === 'all' || div === state.division;
        var matchBlk = state.block === 'all' || blk === state.block;
        var isSelected = state.selectedBlockKey === compositeKey || (state.block !== 'all' && blk === state.block);

        if (state.mapMode === 'problem') {
          var pMetric = metricsRes ? metricsRes.metrics.get(compositeKey) : null;
          var pColor = pMetric ? pMetric.color : '#A3A3A3';
          var isVisible = matchDiv && matchBlk;
          var fillOpacity = isVisible ? (isSelected ? 0.85 : 0.65) : 0.08;
          var opacity = isVisible ? (isSelected ? 1.0 : 0.85) : 0.15;
          var weight = isSelected ? 3.5 : 1.2;
          var strokeColor = isSelected ? '#1D4ED8' : '#1E293B';
          return {
            fillColor: pColor,
            weight: weight,
            opacity: opacity,
            color: strokeColor,
            fillOpacity: fillOpacity
          };
        }

        // BCCR (default) / Coverage mode
        var bData = window.tnkeStore ? window.tnkeStore.getBlockData(est, div, blk, state.activeActivityFilter) : { coveragePct: 0 };
        var pct = bData.coveragePct;
        var color, matchLegend;
        if (activeColorMetric === 'bccr' && bccrApi) {
          var bVal = bccrApi.getBlockBccr(est, div, blk, activeBccrMonth);
          var bTier = bccrApi.getTier(bVal);
          color = bTier.color;
          matchLegend = bccrApi.matchesFilter(bVal, state.activeLegendFilter);
        } else {
          color = getAssessmentColor(pct);
          matchLegend = matchesLegendFilter(pct, state.activeLegendFilter);
        }
        var isVisible = matchDiv && matchBlk && matchLegend;
        var fillOpacity = isVisible ? (isSelected ? 0.88 : 0.62) : 0.08;
        var opacity = isVisible ? (isSelected ? 1.0 : 0.85) : 0.15;
        var weight = isSelected ? 3.5 : 1.2;
        var strokeColor = isSelected ? '#1D4ED8' : '#1E293B';
        return {
          fillColor: color,
          weight: weight,
          opacity: opacity,
          color: strokeColor,
          fillOpacity: fillOpacity
        };
      },
      onEachFeature: function (feature, layer) {
        var p = feature.properties || {};
        var est = p.estate || 'TNKE';
        var div = p.divisi || 'DIVISI 1';
        var blk = p.blok || 'ALL';
        if (blk === '-') return;
        var compositeKey = est + '|' + div + '|' + blk;
        state.featureLayersByKey[compositeKey] = layer;
        var bData = window.tnkeStore ? window.tnkeStore.getBlockData(est, div, blk, state.activeActivityFilter) : { totalArea: 0, assessedHa: 0, coveragePct: 0, statusText: 'Belum Diobservasi', tagCount: 0 };

        if (state.mapMode === 'problem') {
          var pMetric = metricsRes ? metricsRes.metrics.get(compositeKey) : null;
          var statusLabels = {
            'no_tagging': 'Tidak Ada Temuan',
            'belum_ada_action_plan': 'Belum Ada Action Plan',
            'on_progress': 'Action Plan On Progress',
            'closed': 'Action Plan Closed'
          };
          var statusText = pMetric ? (statusLabels[pMetric.status] || pMetric.status) : 'Tidak Ada Temuan';
          var statusColor = pMetric ? pMetric.color : '#A3A3A3';
          var tagCount = pMetric ? pMetric.tagCount : 0;
          var volText = (pMetric && pMetric.quantity != null) ? (pMetric.quantity + ' ' + pMetric.unit) : '-';
          var contText = (pMetric && pMetric.contributionPct != null) ? (pMetric.contributionPct.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%') : '-';
          var denomText = (pMetric && pMetric.denominator != null) ? (' (dari total ' + pMetric.denominator + ' ' + pMetric.unit + ')') : '';

          var tooltipHtml = '<div style="font-family:sans-serif;font-size:11.5px;line-height:1.4;">' +
            '<strong style="font-size:12.5px;color:#0F172A;">Blok ' + blk + ' · ' + div + '</strong><br/>' +
            '<span>Status Alur Kerja: <strong style="color:' + statusColor + ';">' + statusText + '</strong></span><br/>' +
            '<span>Total Temuan: <strong>' + tagCount + ' titik tagging</strong></span><br/>';
          if (pMetric && pMetric.quantity != null) {
            tooltipHtml += '<span>Volume Masalah: <strong>' + volText + '</strong></span><br/>' +
              '<span>Kontribusi Wilayah: <strong>' + contText + '</strong>' + denomText + '</span>';
          }
          tooltipHtml += '</div>';
          layer.bindTooltip(tooltipHtml, { sticky: true, direction: 'auto' });
        } else {
          var geojsonTags = state.problemTagsGeoJson || window.TNKE_PROBLEM_TAGS_GEOJSON;
          var tagCountDisplay = bData.tagCount || 0;
          if (geojsonTags && geojsonTags.features) {
            var matchedGeoTags = geojsonTags.features.filter(function (f) {
              return f.properties && f.properties.blok === blk;
            });
            if (matchedGeoTags.length > 0) {
              tagCountDisplay = matchedGeoTags.length;
            }
          }
          var bccrTooltipRow = '';
          if (bccrApi) {
            var ttBccrVal = bccrApi.getBlockBccr(est, div, blk, activeBccrMonth);
            var ttBccrTier = bccrApi.getTier(ttBccrVal);
            var ttSeries = bccrApi.getSeries(est, div, blk);
            var ttTrend = (ttSeries && ttSeries.length >= 2)
              ? (' <span style="color:#64748B;font-size:10.5px;">(Jan: ' + ttSeries[0] + '% &rarr; Agu: ' + ttSeries[ttSeries.length - 1] + '%)</span>')
              : '';
            bccrTooltipRow = '<div style="margin:2px 0 3px;padding:3px 6px;border-radius:4px;background:#F8FAFC;border-left:3px solid ' + ttBccrTier.color + ';">' +
              '<span>BCCR (' + activeBccrMonthLabel + '): <strong style="color:' + ttBccrTier.color + ';">' + (ttBccrVal != null ? ttBccrVal + '%' : 'N/A') + '</strong> <small style="color:#475569;">(' + ttBccrTier.label + ' · ' + ttBccrTier.name + ')</small></span>' +
              ttTrend +
            '</div>';
          }
          var tooltipHtml = '<div style="font-family:sans-serif;font-size:11.5px;line-height:1.4;">' +
            '<strong style="font-size:12.5px;color:#0F172A;">Blok ' + blk + ' · ' + div + '</strong>' +
            bccrTooltipRow +
            '<span>Coverage Observasi: <strong style="color:' + getAssessmentColor(bData.coveragePct) + ';">' + formatNum(bData.coveragePct, 1) + '%</strong> (' + bData.statusText + ')</span><br/>' +
            '<span>Sudah Diobservasi: <strong>' + formatNum(bData.assessedHa, 1) + ' / ' + formatNum(bData.totalArea, 1) + ' ha</strong></span><br/>' +
            '<span>Temuan: <strong>' + (tagCountDisplay > 0 ? tagCountDisplay + ' temuan' : 'Tidak ada temuan') + '</strong></span>' +
            '</div>';
          layer.bindTooltip(tooltipHtml, { sticky: true, direction: 'auto' });
        }

        layer.on('click', function () {
          selectBlock(est, div, blk, layer);
        });
        layer.on('mouseover', function () {
          if (state.selectedBlockKey !== compositeKey) {
            layer.setStyle({ weight: 2.5, fillOpacity: 0.8 });
          }
        });
        layer.on('mouseout', function () {
          if (state.assessmentGeoJsonLayer) {
            state.assessmentGeoJsonLayer.resetStyle(layer);
          }
        });

        // Direct Polygon Label (Blok + Coverage Observasi % + BCCR %)
        try {
          var interiorPt = getFeatureInteriorPoint(feature);
          var subLineText = '';
          var extraLineHtml = '';
          if (state.mapMode === 'problem') {
            var pMetric = metricsRes ? metricsRes.metrics.get(compositeKey) : null;
            if (pMetric) {
              if (metricsRes.category) {
                subLineText = pMetric.contributionPct != null
                  ? (pMetric.contributionPct.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%')
                  : '—';
              } else {
                subLineText = pMetric.tagCount + ' tagging';
              }
            } else {
              subLineText = '—';
            }
          } else {
            subLineText = 'Obs ' + formatNum(bData.coveragePct, 0) + '%';
            if (bccrApi) {
              var lblBccr = bccrApi.getBlockBccr(est, div, blk, activeBccrMonth);
              if (lblBccr != null) {
                extraLineHtml = '<div class="pbl-bccr">BCCR ' + lblBccr + '%</div>';
              }
            }
          }
          var labelHtml = '<div class="polygon-block-label">' +
            '<div class="pbl-name">' + blk + '</div>' +
            '<div class="pbl-pct">' + subLineText + '</div>' +
            extraLineHtml +
            '</div>';
          var labelIcon = L.divIcon({
            className: 'polygon-block-label-icon',
            html: labelHtml,
            iconSize: null
          });
          var labelMarker = L.marker(interiorPt, { icon: labelIcon, interactive: false });
          state.polygonLabelsLayerGroup.addLayer(labelMarker);
        } catch (lErr) {
          console.warn('Label placement error for block ' + blk + ':', lErr);
        }
      }
    }).addTo(mapEl);
    updateMapZoomClasses();
    try {
      fitMapToScope(mapEl);
    } catch (e) {}
    renderTrackingLayers();
    updateAssessmentSummaryCards();
  }
  // =========================================================================
  // TRACKING & 24M GEOGRAPHIC BUFFER CONTROLLER
  // =========================================================================
  var TRACKING_ACTIVITY_MAP = {
    1: { id: 'blok_checklist', name: 'Blok Checklist', color: '#795548' },
    2: { id: 'ipd_panen', name: 'IPD Panen', color: '#AD3CDB' },
    3: { id: 'pengancakan', name: 'Pengancakan', color: '#268BF2' },
    4: { id: 'inspeksi_upkeep', name: 'Inspeksi Upkeep', color: '#20A3A7' },
    5: { id: 'inspeksi_pupuk', name: 'Inspeksi Pemupukan', color: '#FF6900' }
  };
  function normalizeActivityId(act) {
    if (!act) return 'all';
    if (act === 'ipdPanen' || act === 'ipd_panen' || act === 2 || act === '2') return 'ipd_panen';
    if (act === 'inspeksiPupuk' || act === 'inspeksi_pupuk' || act === 'inspeksi_pemupukan' || act === 5 || act === '5') return 'inspeksi_pupuk';
    if (act === 'inspeksiUpkeep' || act === 'inspeksi_upkeep' || act === 4 || act === '4') return 'inspeksi_upkeep';
    if (act === 'blokChecklist' || act === 'blok_checklist' || act === 1 || act === '1') return 'blok_checklist';
    if (act === 'pengancakan' || act === 3 || act === '3') return 'pengancakan';
    return act;
  }
  function formatDateIso(dateStr) {
    if (!dateStr) return '';
    if (dateStr.indexOf('-') >= 0) return dateStr;
    var p = dateStr.trim().split(' ');
    if (p.length < 3) return dateStr;
    var day = parseInt(p[0], 10);
    var dayStr = day < 10 ? '0' + day : '' + day;
    var monthMap = { 'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04', 'Mei': '05', 'Jun': '06', 'Jul': '07', 'Agu': '08', 'Sep': '09', 'Okt': '10', 'Nov': '11', 'Des': '12' };
    var mStr = monthMap[p[1]] || '09';
    var yr = p[2] || '2026';
    return yr + '-' + mStr + '-' + dayStr;
  }
  function formatDateText(isoDateStr) {
    if (!isoDateStr) return '';
    if (isoDateStr.indexOf('-') < 0) return isoDateStr;
    var p = isoDateStr.split('-');
    if (p.length < 3) return isoDateStr;
    var day = parseInt(p[2], 10);
    var monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var mIdx = parseInt(p[1], 10) - 1;
    var dayStr = day < 10 ? '0' + day : '' + day;
    return dayStr + ' ' + (monthNames[mIdx] || 'Sep') + ' ' + p[0];
  }
  function renderTrackingLayers() {
    var mapEl = state.mapAssessment || state.mapBccr;
    if (!mapEl) return;
    if (!state.trackingBufferLayerGroup) {
      state.trackingBufferLayerGroup = L.layerGroup().addTo(mapEl);
    }
    if (!state.trackingLineLayerGroup) {
      state.trackingLineLayerGroup = L.layerGroup().addTo(mapEl);
    }
    state.trackingBufferLayerGroup.clearLayers();
    state.trackingLineLayerGroup.clearLayers();
    var targetBlokCode = null;
    if (state.selectedBlockKey) {
      var parts = state.selectedBlockKey.split('|');
      targetBlokCode = parts[2];
    } else if (state.block && state.block !== 'all') {
      targetBlokCode = state.block;
    }
    // Tracking and tagging are ONLY visible when a specific block is clicked / selected
    if (!targetBlokCode || targetBlokCode === 'all' || !state.trackingGeoJson || !state.trackingGeoJson.features) {
      renderProblemTagMarkers();
      return;
    }
    var activeActId = normalizeActivityId(state.activeActivityFilter);
    if (!state.cachedTrackingBuffers) {
      state.cachedTrackingBuffers = {};
    }
    state.trackingGeoJson.features.forEach(function (feat) {
      var props = feat.properties || {};
      var featBlok = props.blok;
      if (targetBlokCode && featBlok !== targetBlokCode) {
        return;
      }
      var actInfo = TRACKING_ACTIVITY_MAP[props.activity_id] || {
        id: normalizeActivityId(props.activity_name),
        name: props.activity_name,
        color: '#268BF2'
      };
      if (activeActId !== 'all' && actInfo.id !== activeActId) {
        return;
      }
      var isoDate = props.date;
      var trackId = props.track_id;
      var featKey = isoDate + '|' + actInfo.id;
      var isHighlighted = null;
      if (state.selectedTrackingKey) {
        isHighlighted = (state.selectedTrackingKey === featKey || state.selectedTrackingKey === trackId);
      }
      // 1. Geographic Buffer Polygon (Scaled with buffer_m)
      var bufferM = typeof props.buffer_m === 'number' ? props.buffer_m : 24;
      var bufKey = trackId + '_' + bufferM;
      var bufGeo = state.cachedTrackingBuffers[bufKey];
      if (!bufGeo && window.SPT_GEO && window.SPT_GEO.createLineBuffer) {
        bufGeo = window.SPT_GEO.createLineBuffer(feat.geometry.coordinates, bufferM);
        state.cachedTrackingBuffers[bufKey] = bufGeo;
      }
      if (bufGeo) {
        var fillOpacity = 0.35;
        var strokeOpacity = 0.65;
        var weight = 1.2;
        if (isHighlighted === true) {
          fillOpacity = 0.60;
          strokeOpacity = 0.90;
          weight = 2.5;
        } else if (isHighlighted === false) {
          fillOpacity = 0.08;
          strokeOpacity = 0.20;
          weight = 0.5;
        }
        var bufFeature = {
          type: 'Feature',
          properties: props,
          geometry: { type: 'Polygon', coordinates: bufGeo }
        };
        var bufLayer = L.geoJSON(bufFeature, {
          style: {
            fillColor: actInfo.color,
            fillOpacity: fillOpacity,
            color: actInfo.color,
            weight: weight,
            opacity: strokeOpacity,
            interactive: false
          }
        });
        state.trackingBufferLayerGroup.addLayer(bufLayer);
      }
      // 2. LineString Centerline Layer (Proportional to buffer_m or line_width/weight prop)
      var baseWeight = 3.5;
      if (typeof props.line_width === 'number') {
        baseWeight = props.line_width;
      } else if (typeof props.weight === 'number') {
        baseWeight = props.weight;
      } else if (typeof props.stroke_width === 'number') {
        baseWeight = props.stroke_width;
      } else {
        // Skala proporsional: 24 meter = 3.5px base stroke
        baseWeight = Math.max(2, Math.round((bufferM / 24) * 3.5 * 10) / 10);
      }
      var lineWeight = baseWeight;
      var lineOpacity = 0.90;
      if (isHighlighted === true) {
        lineWeight = Math.round(baseWeight * 1.7 * 10) / 10;
        lineOpacity = 1.0;
      } else if (isHighlighted === false) {
        lineWeight = Math.max(1.0, Math.round(baseWeight * 0.45 * 10) / 10);
        lineOpacity = 0.25;
      }
      var lineLayer = L.geoJSON(feat, {
        style: {
          color: actInfo.color,
          weight: lineWeight,
          opacity: lineOpacity
        }
      });
      var dateDisplay = formatDateText(props.date);
      var tooltipContent = '<div style="font-family:sans-serif;font-size:11px;line-height:1.3;">' +
        '<strong style="color:' + actInfo.color + ';">' + actInfo.name + '</strong> (' + dateDisplay + ')<br/>' +
        '<span>Segmen: <code>' + trackId + '</code></span><br/>' +
        '<span style="color:#64748B;font-size:10px;">Ilustrasi jangkauan observasi 24 m di setiap sisi lintasan.</span>' +
        '</div>';
      lineLayer.bindTooltip(tooltipContent, { sticky: true });
      state.trackingLineLayerGroup.addLayer(lineLayer);
    });
    try {
      if (state.trackingBufferLayerGroup && state.trackingBufferLayerGroup.eachLayer) {
        state.trackingBufferLayerGroup.eachLayer(function (l) {
          if (l.bringToFront) l.bringToFront();
        });
      }
      if (state.trackingLineLayerGroup && state.trackingLineLayerGroup.eachLayer) {
        state.trackingLineLayerGroup.eachLayer(function (l) {
          if (l.bringToFront) l.bringToFront();
        });
      }
    } catch (zErr) {}
    renderProblemTagMarkers();
  }
    function renderProblemTagMarkers() {
    var mapEl = state.mapAssessment || state.mapBccr || state.mapProblem;
    if (!mapEl) return;
    if (!state.problemTagsLayerGroup) {
      state.problemTagsLayerGroup = L.layerGroup().addTo(mapEl);
    } else {
      state.problemTagsLayerGroup.clearLayers();
    }
    if (state.showProblemTags === false) return;

    var geojson = state.problemTagsGeoJson || window.TNKE_PROBLEM_TAGS_GEOJSON;
    if (!geojson || !geojson.features) return;

    var targetBlokCode = null;
    if (state.selectedBlockKey) {
      var parts = state.selectedBlockKey.split('|');
      targetBlokCode = parts[2];
    } else if (state.block && state.block !== 'all') {
      targetBlokCode = state.block;
    }

    // In Coverage mode, pins only show when a specific block is selected
    if (state.mapMode !== 'problem' && (!targetBlokCode || targetBlokCode === 'all')) {
      return;
    }

    var activeCatFilter = state.problemCategory || 'all';
    var activeFilterDate = state.selectedHistoryDate || (state.selectedTrackingKey ? state.selectedTrackingKey.split('|')[0] : null);

    geojson.features.forEach(function (feat) {
      var props = feat.properties || {};
      var coords = feat.geometry ? feat.geometry.coordinates : null;
      if (!coords || coords.length < 2) return;
      var tagBlok = props.blok;

      // Filter by block if selected
      if (targetBlokCode && targetBlokCode !== 'all' && tagBlok !== targetBlokCode) {
        return;
      }

      // Filter by division in Problem mode when all blocks are viewed
      if (state.mapMode === 'problem' && (!targetBlokCode || targetBlokCode === 'all')) {
        if (state.division && state.division !== 'all') {
          var div = getBlockDivisi ? getBlockDivisi(tagBlok) : null;
          if (div && div !== state.division) return;
        }
      }

      var tagDate = props.date || '2026-09-07';
      var normProb = props.problem_normalized || props.problem;
      var catConfig = window.getProblemCategoryConfig(normProb);

      // Filter by category in Problem mode
      if (state.mapMode === 'problem' && activeCatFilter !== 'all') {
        var matchCat = (catConfig.id && catConfig.id.toLowerCase() === activeCatFilter.toLowerCase()) ||
                       (catConfig.name && catConfig.name.toLowerCase() === activeCatFilter.toLowerCase());
        if (!matchCat) return;
      }

      var isSelected = state.selectedTagId === props.tag_id;
      var isDateMatch = !activeFilterDate || tagDate === activeFilterDate;
      var opacityStyle = isDateMatch ? '1.0' : '0.4';
      var markerClass = 'spt-problem-tag-pin' + (isSelected ? ' selected' : '');
      var iconHtml = '<div class="' + markerClass + '" style="background:' + catConfig.color + '; opacity:' + opacityStyle + ';" data-tag-id="' + props.tag_id + '">' +
        '<span class="pin-icon">' + catConfig.icon + '</span>' +
        '</div>';
      var customIcon = L.divIcon({
        className: 'spt-problem-tag-wrapper',
        html: iconHtml,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });
      var marker = L.marker([coords[1], coords[0]], {
        icon: customIcon,
        zIndexOffset: isSelected ? 3000 : (isDateMatch ? 2000 : 1000)
      });
      var dateFormatted = formatDateText(tagDate);
      var tooltipContent = '<div class="spt-tag-tooltip">' +
        '<div class="tag-title" style="color:' + catConfig.color + ';">' + catConfig.icon + ' ' + catConfig.name + '</div>' +
        '<div class="tag-meta">' + tagBlok + ' · ' + dateFormatted + '</div>' +
        '<div class="tag-quantities">Ringan: <strong>' + (props.ringan || 0) + '</strong> | Sedang: <strong>' + (props.sedang || 0) + '</strong> | Berat: <strong>' + (props.berat || 0) + '</strong> (' + catConfig.unit + ')</div>' +
        '</div>';
      marker.bindTooltip(tooltipContent, {
        sticky: true,
        direction: 'top',
        className: 'spt-problem-tooltip-wrap'
      });
      marker.on('click', function (e) {
        if (e && e.originalEvent) e.originalEvent.stopPropagation();
        selectProblemTagMarker(props.tag_id, feat);
      });
      state.problemTagsLayerGroup.addLayer(marker);
    });

    try {
      if (state.problemTagsLayerGroup && state.problemTagsLayerGroup.eachLayer) {
        state.problemTagsLayerGroup.eachLayer(function (l) {
          if (l.bringToFront) l.bringToFront();
        });
      }
    } catch (zErr) {}
  }
  function toggleMapProbPoints(btn) {
    if (!btn) return;
    var card = btn.closest('.map-prob-group-card');
    if (!card) return;
    var list = card.querySelector('.map-prob-points-list');
    if (!list) return;
    var willClose = !list.hidden;
    list.hidden = willClose;
    btn.setAttribute('aria-expanded', willClose ? 'false' : 'true');
    var lbl = btn.getAttribute('data-count-label') || 'Detail titik';
    btn.innerHTML = lbl + (willClose ? ' &#9662;' : ' &#9652;');
  }

  function selectProblemTagMarker(tagId, feature) {
    if (state.selectedTagId === tagId) {
      state.selectedTagId = null;
    } else {
      state.selectedTagId = tagId;
    }
    renderProblemTagMarkers();
    var geojson = state.problemTagsGeoJson || window.TNKE_PROBLEM_TAGS_GEOJSON;
    var targetFeat = feature;
    if (!targetFeat && geojson && geojson.features) {
      geojson.features.forEach(function (f) {
        if (f.properties && f.properties.tag_id === tagId) targetFeat = f;
      });
    }
    if (targetFeat && targetFeat.geometry && targetFeat.geometry.coordinates) {
      var coords = targetFeat.geometry.coordinates;
      var mapEl = state.mapAssessment || state.mapBccr || state.mapProblem;
      if (mapEl) {
        mapEl.panTo([coords[1], coords[0]], { animate: true });
      }
    }
    var props = targetFeat ? targetFeat.properties : null;
    var tagBlok = props ? props.blok : 'F-59';
    if (state.selectedBlockKey !== 'TNKE|DIVISI 2|' + tagBlok) {
      selectBlock('TNKE', 'DIVISI 2', tagBlok);
    }
    setTimeout(function () {
      var cardEl = document.querySelector('.tag-item-card[data-tag-id="' + tagId + '"]');
      if (cardEl) {
        var ptsWrap = cardEl.closest('.map-prob-points-list');
        if (ptsWrap && ptsWrap.hidden) {
          ptsWrap.hidden = false;
          var grpCard = ptsWrap.closest('.map-prob-group-card');
          var tBtn = grpCard ? grpCard.querySelector('.map-prob-toggle-btn') : null;
          if (tBtn) {
            tBtn.setAttribute('aria-expanded', 'true');
            tBtn.innerHTML = (tBtn.getAttribute('data-count-label') || 'Detail titik') + ' &#9652;';
          }
        }
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        document.querySelectorAll('.tag-item-card').forEach(function (c) {
          c.classList.remove('selected-tag-card');
        });
        if (state.selectedTagId === tagId) {
          cardEl.classList.add('selected-tag-card');
        }
      }
    }, 200);
  }
  function toggleHistoryHighlight(estate, divisi, blok, dateStr, actIdRaw) {
    var isoDate = formatDateIso(dateStr);
    var actId = normalizeActivityId(actIdRaw);
    var matchingFeatures = [];
    if (state.trackingGeoJson && state.trackingGeoJson.features) {
      matchingFeatures = state.trackingGeoJson.features.filter(function (f) {
        var p = f.properties || {};
        var normAct = normalizeActivityId(p.activity_id || p.activity_name);
        return p.blok === blok && p.date === isoDate && normAct === actId;
      });
    }
    if (matchingFeatures.length === 0) {
      showToast('Tracking belum tersedia untuk kegiatan ini', 3000);
      return;
    }
    var targetKey = isoDate + '|' + actId;
    if (state.selectedTrackingKey === targetKey) {
      state.selectedTrackingKey = null;
      state.selectedHistoryDate = null;
    } else {
      state.selectedTrackingKey = targetKey;
      state.selectedHistoryDate = isoDate;
    }
    if (window.tnkeStore) {
      var d = window.tnkeStore.getBlockData(estate, divisi, blok, state.activeActivityFilter);
      populateDrawer(d);
    }
    renderTrackingLayers();
    if (state.selectedTrackingKey && matchingFeatures.length > 0) {
      var bounds = L.latLngBounds([]);
      matchingFeatures.forEach(function (f) {
        f.geometry.coordinates.forEach(function (c) {
          bounds.extend([c[1], c[0]]);
        });
      });
      if (bounds.isValid()) {
        var mapEl = state.mapAssessment || state.mapBccr;
        if (mapEl) {
          mapEl.fitBounds(bounds, { padding: [80, 320], maxZoom: 17 });
        }
      }
    }
  }
  function renderDailyActivityView() {
    if (!window.tnkeStore) return;
    var staffSel = document.getElementById('dailyOfficerSelect') || document.getElementById('dailyStaffFilter');
    var dateSel = document.getElementById('dailyDateSelect') || document.getElementById('dailyDateFilter');
    var staff = staffSel ? staffSel.value : 'all';
    var date = dateSel ? dateSel.value : '12 Sep 2026';
    var dailyData = window.tnkeStore.getDailyActivitySummary(staff, date);
    if (!dailyData) return;

    // New Tab 4 elements
    var elDist = document.getElementById('dailyDistanceKm') || document.getElementById('dailyEstDistanceKm');
    var elTargetDist = document.getElementById('dailyTargetDistanceKm');
    var elNominalHa = document.getElementById('dailyTotalHa') || document.getElementById('dailyTotalActivityHa');
    var elNetHa = document.getElementById('dailyAddedUniqueHa') || document.getElementById('dailyNetCoverageAddHa');

    if (elDist) elDist.textContent = '5,28 km (105,6%)';
    if (elTargetDist) elTargetDist.textContent = '5,00 km/hari';
    if (elNominalHa) elNominalHa.textContent = '25,344 ha';
    if (elNetHa) elNetHa.textContent = '+6,5 ha';

    // Legacy elements if present
    var elHa = document.getElementById('dailyTotalActivityHa');
    var elBlk = document.getElementById('dailyUniqueBlocks');
    var elSesi = document.getElementById('dailyVisitCount');
    var elPct = document.getElementById('dailyDistanceTargetPct');
    if (elHa) elHa.textContent = '25,344 ha';
    if (elBlk) elBlk.textContent = (dailyData.uniqueBlocksCount || 7) + ' blok';
    if (elSesi) elSesi.textContent = (dailyData.totalVisitSessionsCount || 8) + ' sesi';
    if (elPct) elPct.textContent = '105,6% target (5,00 km/hari)';

    // Table Render
    var tableWrap = document.getElementById('dailyVisitsTableWrap');
    var tbody = document.getElementById('dailyActivityTableBody');
    var sessions = dailyData.visitSessions || [];

    var tableHtml = '<div class="div-table-wrapper"><table class="schedule-table"><thead><tr>' +
      '<th>Waktu</th>' +
      '<th>Petugas</th>' +
      '<th>Blok</th>' +
      '<th>Kegiatan</th>' +
      '<th style="text-align:right;">Tracking Polyline</th>' +
      '<th style="text-align:right;">Coverage Nominal (48m)</th>' +
      '<th style="text-align:right;">Coverage Efektif Unik</th>' +
      '<th style="text-align:center;">Aksi</th>' +
      '</tr></thead><tbody>';

    if (sessions.length === 0) {
      tableHtml += '<tr><td colspan="8" class="text-center" style="padding:16px;color:#64748b;">Tidak ada data sesi untuk filter ini.</td></tr>';
    } else {
      sessions.forEach(function (s) {
        var bCode = s.blok || s.blockCode || 'H-49';
        var divName = s.divisi || s.divisionName || 'DIVISI 2';
        var actName = s.activityName || 'IPD Panen';
        var actHa = s.areaHa || s.nominalCoverageHa || 3.168;
        var trackM = s.trackingDistanceM || 660;
        var effectiveHa = s.addedUniqueHa !== undefined ? s.addedUniqueHa : 0.8;
        var staffName = s.staffName || 'Hendra Budiono';
        var staffRole = s.staffRole || 'Asisten';
        var timeStr = s.time || '08:00 - 10:30';

        tableHtml += '<tr>' +
          '<td>' + timeStr + '</td>' +
          '<td><strong>' + staffName + '</strong> (' + staffRole + ')</td>' +
          '<td><span class="badge-block" style="font-weight:700;">' + bCode + '</span> (' + divName + ')</td>' +
          '<td><span style="font-size:11px;font-weight:600;padding:2px 6px;border-radius:4px;background:#F1F5F9;color:#0F172A;">' + actName + '</span></td>' +
          '<td style="text-align:right;font-weight:600;color:#2563EB;">' + trackM + ' m</td>' +
          '<td style="text-align:right;font-weight:600;">' + formatNum(actHa, 3) + ' ha</td>' +
          '<td style="text-align:right;color:#059669;font-weight:700;">+' + formatNum(effectiveHa, 1) + ' ha</td>' +
          '<td style="text-align:center;"><button type="button" class="btn-sm btn-outline" onclick="window.SPT_APP.selectBlock(\'TNKE\', \'' + divName + '\', \'' + bCode + '\')" style="font-size:10.5px;padding:2px 6px;">Buka Peta Blok →</button></td>' +
          '</tr>';
      });
    }

    tableHtml += '</tbody></table></div>';

    if (tableWrap) {
      tableWrap.innerHTML = tableHtml;
    } else if (tbody) {
      tbody.innerHTML = tableHtml;
    }
  }
  function focusBlockOnProblemMap(divisi, blok, bounds) {
    var normDiv = divisi ? String(divisi).toUpperCase().trim() : '';
    var normBlok = blok ? String(blok).toUpperCase().trim() : '';
    state.focusedBlock = normBlok;
    state.problemFilterBlock = normBlok;

    if (normDiv) {
      var dSel = document.getElementById('divisionFilter');
      if (dSel && dSel.value !== normDiv) {
        dSel.value = normDiv;
        state.division = normDiv;
      }
    }
    var bSel = document.getElementById('blockFilter');
    if (bSel && normBlok) {
      bSel.value = normBlok;
      state.block = normBlok;
    }

    if (typeof switchView === 'function') {
      switchView('map');
    }

    var blkSelect = document.getElementById('hudFilterBlock');
    if (blkSelect && normBlok) blkSelect.value = normBlok;
    var locText = document.getElementById('hudProblemLocationText');
    if (locText) {
      locText.textContent = 'Estate TNKE · ' + (normDiv || 'Semua Divisi') + ' · Blok ' + normBlok;
    }

    setTimeout(function () {
      if (normDiv && normBlok && typeof selectBlock === 'function') {
        selectBlock('TNKE', normDiv, normBlok);
      }
      if (state.mapProblem && bounds) {
        state.mapProblem.fitBounds(bounds, { maxZoom: 16, padding: [30, 30] });
      }
      if (typeof updateProblemMapSemanticZoom === 'function') {
        updateProblemMapSemanticZoom();
      }
    }, 120);
    showToast('Fokus Blok ' + normBlok + ' · Menampilkan lokasi di Peta');
  }
  // =========================================================================
  // SIMULASI TAMBAH TEMUAN MANUAL & MODAL WORKFLOW
  // =========================================================================
  function bindAddFindingWorkflow() {
    var addBtn = document.getElementById('btnAddFinding');
    var cancelBannerBtn = document.getElementById('btnCancelAddMode');
    var cancelModalBtn = document.getElementById('btnCancelAddFinding');
    var closeModalBtn = document.getElementById('btnCloseModalAddFinding');
    var submitBtn = document.getElementById('btnSubmitAddFinding');
    var catSelect = document.getElementById('addFindingCategory');
    var photoInput = document.getElementById('addFindingPhotoInput');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        startAddFindingMode();
      });
    }
    if (cancelBannerBtn) {
      cancelBannerBtn.addEventListener('click', function () {
        cancelAddFindingMode();
      });
    }
    if (cancelModalBtn) {
      cancelModalBtn.addEventListener('click', function () {
        closeAddFindingModal();
      });
    }
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', function () {
        closeAddFindingModal();
      });
    }
    // Populate category dropdown
    if (catSelect && window.SPT_DATA) {
      var probs = window.SPT_DATA.MASTER_PROBLEMS || [];
      var html = '';
      probs.forEach(function (p) {
        html += '<option value="' + p.id + '">' + p.no + '. ' + p.problem + ' (' + p.sensitivity + ' · ' + p.unit + ')</option>';
      });
      catSelect.innerHTML = html;
      catSelect.addEventListener('change', function () {
        onAddFindingCategoryChange();
      });
    }
    // Photo input preview
    if (photoInput) {
      photoInput.addEventListener('change', function () {
        var file = photoInput.files[0];
        if (file) {
          var reader = new FileReader();
          reader.onload = function (e) {
            var wrap = document.getElementById('addFindingPhotoPreviewWrap');
            var img = document.getElementById('addFindingPhotoPreview');
            if (wrap && img) {
              img.src = e.target.result;
              wrap.style.display = 'block';
            }
          };
          reader.readAsDataURL(file);
        }
      });
    }
    // Submit form
    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        submitAddFinding();
      });
    }
  }
  function startAddFindingMode() {
    state.addFindingMode = true;
    var mapEl = document.getElementById('mapProblem');
    if (mapEl) mapEl.classList.add('map-crosshair-mode');
    var banner = document.getElementById('mapAddModeBanner');
    if (banner) banner.style.display = 'flex';
    showToast('Mode Tambah Temuan Aktif: Klik lokasi di dalam blok kebun pada peta');
  }
  function cancelAddFindingMode() {
    state.addFindingMode = false;
    var mapEl = document.getElementById('mapProblem');
    if (mapEl) mapEl.classList.remove('map-crosshair-mode');
    var banner = document.getElementById('mapAddModeBanner');
    if (banner) banner.style.display = 'none';
  }
  function onAddFindingCategoryChange() {
    var catSelect = document.getElementById('addFindingCategory');
    if (!catSelect || !window.SPT_DATA) return;
    var catId = catSelect.value;
    var prob = window.SPT_DATA.MASTER_PROBLEMS.find(function (p) { return p.id === catId; });
    if (!prob) return;
    var actionInput = document.getElementById('addFindingAction');
    if (actionInput) actionInput.value = prob.defaultAction || (prob.actions && prob.actions[0]) || '';
    var unitLabel = document.getElementById('addFindingUnitLabel');
    if (unitLabel) unitLabel.textContent = prob.unit;
  }
  function openAddFindingModal(lat, lng, blockObj) {
    state.pendingFinding = { lat: lat, lng: lng, block: blockObj };
    var overlay = document.getElementById('modalAddFinding');
    var locInput = document.getElementById('addFindingLocation');
    var latInput = document.getElementById('addFindingLat');
    var lngInput = document.getElementById('addFindingLng');
    var keyInput = document.getElementById('addFindingBlockKey');
    var estInput = document.getElementById('addFindingEstate');
    var divInput = document.getElementById('addFindingDivision');
    var blkInput = document.getElementById('addFindingBlock');
    var coordInput = document.getElementById('addFindingCoordinates');
    var previewWrap = document.getElementById('addFindingPhotoPreviewWrap');
    var photoInput = document.getElementById('addFindingPhotoInput');
    if (locInput) locInput.value = (blockObj.estate || 'SKDE') + ' · ' + (blockObj.divisi || 'DIVISI 3') + ' · Blok ' + (blockObj.blok || '-');
    if (latInput) latInput.value = lat;
    if (lngInput) lngInput.value = lng;
    if (keyInput) keyInput.value = (blockObj.estate || 'SKDE') + ':' + blockObj.divisi + ':' + blockObj.blok;
    if (estInput) estInput.value = blockObj.estate || 'SKDE';
    if (divInput) divInput.value = blockObj.divisi || 'DIVISI 3';
    if (blkInput) blkInput.value = blockObj.blok || '-';
    if (coordInput) coordInput.value = lat.toFixed(5) + ', ' + lng.toFixed(5);
    if (previewWrap) previewWrap.style.display = 'none';
    if (photoInput) photoInput.value = '';
    onAddFindingCategoryChange();
    if (overlay) overlay.style.display = 'flex';
  }
  function closeAddFindingModal() {
    var overlay = document.getElementById('modalAddFinding');
    if (overlay) overlay.style.display = 'none';
    state.pendingFinding = null;
  }
  function submitAddFinding() {
    if (!state.pendingFinding) return;
    var catSelect = document.getElementById('addFindingCategory');
    var volInput = document.getElementById('addFindingVolume');
    var statusSelect = document.getElementById('addFindingStatus');
    var targetInput = document.getElementById('addFindingTargetDate');
    var actionInput = document.getElementById('addFindingAction');
    var picSelect = document.getElementById('addFindingPic');
    var notesInput = document.getElementById('addFindingNotes');
    var previewImg = document.getElementById('addFindingPhotoPreview');
    var previewWrap = document.getElementById('addFindingPhotoPreviewWrap');
    var vol = parseFloat(volInput ? volInput.value : 1);
    if (isNaN(vol) || vol <= 0) {
      showToast('⚠️ Masukkan volume temuan yang valid (angka > 0)');
      return;
    }
    var catId = catSelect ? catSelect.value : '01';
    var prob = window.SPT_DATA.MASTER_PROBLEMS.find(function (p) { return p.id === catId; }) || window.SPT_DATA.MASTER_PROBLEMS[0];
    var status = statusSelect ? statusSelect.value : 'Belum Ditangani';
    var pic = picSelect ? picSelect.value : 'Wahyu Pratama (Asisten Agronomi)';
    var targetDate = targetInput ? targetInput.value : '28 Agu 2026';
    var action = actionInput ? actionInput.value : prob.defaultAction;
    var notes = notesInput ? notesInput.value : '';
    var customPhoto = (previewWrap && previewWrap.style.display !== 'none' && previewImg) ? previewImg.src : null;
    var blk = state.pendingFinding.block;
    var randomId = Math.floor(1000 + Math.random() * 9000);
    var idStr = 'SPT-M-' + blk.blok + '-' + randomId;
    var realized = (status === 'Selesai') ? vol : (status === 'Dalam Pengerjaan' ? Math.round(vol * 0.4 * 10) / 10 : 0);
    var progress = (status === 'Selesai') ? 100 : (status === 'Dalam Pengerjaan' ? 40 : 0);
    var newFinding = {
      id: idStr,
      blockKey: (blk.estate || 'SKDE') + ':' + blk.divisi + ':' + blk.blok,
      estate: blk.estate || 'SKDE',
      divisi: blk.divisi,
      blok: blk.blok,
      categoryId: prob.id,
      no: prob.no,
      problem: prob.problem,
      category: prob.category,
      timeframe: prob.timeframe,
      sensitivity: prob.sensitivity,
      unit: prob.unit,
      color: prob.color,
      pinType: prob.pinType,
      symbolName: prob.symbolName,
      action: action,
      actionPlan: action,
      lat: state.pendingFinding.lat,
      lng: state.pendingFinding.lng,
      volume: vol,
      volumeInventarisasi: vol,
      realizedVolume: realized,
      realisasiFisik: realized,
      realisasiTerverifikasi: realized,
      verifiedVolume: realized,
      progress: progress,
      status: status,
      overdue: false,
      pic: pic,
      tanggalIdentifikasi: '16 Agu 2026',
      reportedAt: '16 Agu 2026',
      targetSelesai: targetDate,
      targetAt: targetDate,
      notes: notes || ('Temuan manual lapangan pada Blok ' + blk.blok),
      catatan: notes || ('Temuan manual lapangan pada Blok ' + blk.blok),
      customPhoto: customPhoto,
      isManual: true,
      source: 'Manual (Simulasi)'
    };
    // Save finding to sessionStorage
    window.SPT_DATA.addManualFinding(newFinding);
    // Refresh allFindings
    state.allFindings = window.SPT_DATA.getAllFindings(state.indexedGeoData);
    // Refresh UI
    closeAddFindingModal();
    syncResetManualButton();
    renderDashboardWidgets();
    renderActionPlanTable();
    updateProblemMapSemanticZoom();
    showToast('Temuan manual ' + idStr + ' berhasil ditambahkan di Blok ' + blk.blok + '!');
  }
  // =========================================================================
  // RESET MANUAL FINDINGS MODAL
  // =========================================================================
  function bindResetManualConfirmModal() {
    var btnOpen = document.getElementById('btnResetManualFindings');
    var modal = document.getElementById('modalResetManualConfirm');
    var btnClose = document.getElementById('btnCloseModalReset');
    var btnCancel = document.getElementById('btnCancelResetManual');
    var btnConfirm = document.getElementById('btnConfirmResetManual');
    function closeModal() {
      if (modal) modal.style.display = 'none';
    }
    if (btnOpen) {
      btnOpen.addEventListener('click', function () {
        if (modal) modal.style.display = 'flex';
      });
    }
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnCancel) btnCancel.addEventListener('click', closeModal);
    if (btnConfirm) {
      btnConfirm.addEventListener('click', function () {
        window.SPT_DATA.resetManualFindings();
        state.allFindings = window.SPT_DATA.getAllFindings(state.indexedGeoData);
        closeModal();
        syncResetManualButton();
        renderDashboardWidgets();
        renderActionPlanTable();
        updateProblemMapSemanticZoom();
        showToast('Seluruh temuan manual simulasi telah dihapus');
      });
    }
  }
  // =========================================================================
  // BCCR DETAIL MODAL
  // =========================================================================
  function bindBccrDetailModal() {
    var modal = document.getElementById('modalBccrDetail');
    var btnClose = document.getElementById('btnCloseModalBccrDetail');
    var btnClose2 = document.getElementById('btnCloseBccrDetail');
    var btnAnalysis = document.getElementById('btnGoToBccrAnalysis');
    function closeModal() {
      if (modal) modal.style.display = 'none';
    }
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnClose2) btnClose2.addEventListener('click', closeModal);
    if (btnAnalysis) {
      btnAnalysis.addEventListener('click', function () {
        closeModal();
        switchView('analysis', true);
      });
    }
  }
  function openBccrDetailModal(estate, divisi, blok) {
    var modal = document.getElementById('modalBccrDetail');
    var body = document.getElementById('modalBccrDetailBody');
    var title = document.getElementById('modalBccrDetailTitle');
    if (!modal || !body || !window.SPT_DATA) return;
    var blk = blok;
    var blkInfo = window.SPT_DATA.BLOCKS[blok] || {
      actualYTD: 18.0,
      potencyYTD: 22.8,
      bccrYTD: 78.9,
      bccrColor: '#FFCC00',
      productionGap: -4.8,
      openProblems: 3,
      actionProgress: 75.0,
      luas: 28.5,
      sph: 136,
      tt: 2012
    };
    var yieldBlock = (window.SPT_YIELD && window.SPT_YIELD.getYieldTimeline)
      ? window.SPT_YIELD.getYieldTimeline(divisi, blok)
      : null;
    if (yieldBlock && yieldBlock.cutoffActual !== undefined && yieldBlock.cutoffActual !== null) {
      blkInfo = Object.assign({}, blkInfo, {
        actualYTD: yieldBlock.cutoffActual,
        potencyYTD: yieldBlock.cutoffPotency,
        bccrYTD: yieldBlock.cutoffBccr,
        productionGap: yieldBlock.cutoffActual - yieldBlock.cutoffPotency,
        bccrColor: window.SPT_DATA.getBCCRColor(yieldBlock.cutoffBccr),
        luas: yieldBlock.area || blkInfo.luas
      });
    }
    var bKey = estate + ':' + divisi + ':' + blok;
    var blockFindings = (state.allFindings || []).filter(function (iss) {
      return iss.blok === blok && iss.divisi === divisi;
    });
    var majorCount = blockFindings.filter(function (iss) { return iss.sensitivity === 'Major'; }).length;
    var minorCount = blockFindings.filter(function (iss) { return iss.sensitivity === 'Minor'; }).length;
    if (title) {
      title.textContent = '📊 Detail Capaian BCCR Blok ' + blok + ' (' + divisi + ')';
    }
    var html = '<div style="margin-bottom:12px;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;background:#F8FAFC;border:1px solid #E2E8F0;padding:8px 12px;border-radius:6px;">' +
        '<div>' +
          '<div style="font-size:10px;color:#64748B;font-weight:700;text-transform:uppercase;">Status BCCR YTD</div>' +
          '<div style="font-size:18px;font-weight:800;color:' + blkInfo.bccrColor + ';">' + formatNum(blkInfo.bccrYTD, 1) + '% <span style="font-size:11px;font-weight:600;color:#64748B;">(' + window.SPT_DATA.getBCCRLegendLabel(blkInfo.bccrYTD) + ')</span></div>' +
        '</div>' +
        '<div style="text-align:right;">' +
          '<div style="font-size:10px;color:#64748B;font-weight:700;text-transform:uppercase;">Gap Produksi</div>' +
          '<div style="font-size:14px;font-weight:700;color:' + (blkInfo.productionGap >= 0 ? '#16A34A' : '#DC2626') + ';">' + (blkInfo.productionGap >= 0 ? '+' : '') + formatNum(blkInfo.productionGap, 2) + ' Ton/Ha</div>' +
        '</div>' +
      '</div>' +
    '</div>';
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">' +
      '<div style="border:1px solid #E2E8F0;border-radius:6px;padding:8px;"><span style="font-size:10px;color:#64748B;display:block;">Aktual YTD</span><strong style="font-size:13px;color:#0F172A;">' + formatNum(blkInfo.actualYTD, 2) + ' Ton/Ha</strong></div>' +
      '<div style="border:1px solid #E2E8F0;border-radius:6px;padding:8px;"><span style="font-size:10px;color:#64748B;display:block;">Potensi YTD</span><strong style="font-size:13px;color:#0F172A;">' + formatNum(blkInfo.potencyYTD, 2) + ' Ton/Ha</strong></div>' +
      '<div style="border:1px solid #E2E8F0;border-radius:6px;padding:8px;"><span style="font-size:10px;color:#64748B;display:block;">Luas Areal</span><strong style="font-size:13px;color:#0F172A;">' + formatNum(blkInfo.luas || 28.5, 1) + ' Ha</strong></div>' +
      '<div style="border:1px solid #E2E8F0;border-radius:6px;padding:8px;"><span style="font-size:10px;color:#64748B;display:block;">SPH / Thn Tanam</span><strong style="font-size:13px;color:#0F172A;">' + (blkInfo.sph || 136) + ' pkk · ' + (blkInfo.tt || 2012) + '</strong></div>' +
    '</div>';
    html += '<div style="border:1px solid #E2E8F0;border-radius:6px;padding:10px;background:#FAFAFC;">' +
      '<div style="font-size:11px;font-weight:700;color:#0F172A;margin-bottom:6px;">Temuan Masalah Operasional Teridentifikasi</div>' +
      '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
        '<span class="summary-pill major" style="font-size:11px;padding:3px 8px;">Major ' + majorCount + '</span>' +
        '<span class="summary-pill minor" style="font-size:11px;padding:3px 8px;">Minor ' + minorCount + '</span>' +
        '<span style="font-size:11px;color:#64748B;align-self:center;margin-left:auto;">Realisasi Action: <strong>' + blkInfo.actionProgress + '%</strong></span>' +
      '</div>' +
      '<button type="button" class="btn-primary" onclick="window.SPT_APP.focusBlockOnProblemMap(\'' + divisi + '\', \'' + blok + '\'); document.getElementById(\'modalBccrDetail\').style.display=\'none\';" style="width:100%;font-size:11px;padding:6px;">Lihat Sebaran Masalah Blok Ini di Peta →</button>' +
    '</div>';
    body.innerHTML = html;
    modal.style.display = 'flex';
  }
  function selectBlockFromMap(divisi, blok) {
    state.division = divisi;
    state.block = blok;
    var divSelect = document.getElementById('divisionFilter');
    if (divSelect) divSelect.value = divisi;
    populateBlockFilter();
    var blkSelect = document.getElementById('blockFilter');
    if (blkSelect) blkSelect.value = blok;
    onFilterChanged();
    showToast('Filter aktif: ' + divisi + ' · Blok ' + blok);
  }
  function updateMapHighlight() {
    if (!state.bccrGeoJsonLayer) return;
    state.bccrGeoJsonLayer.eachLayer(function (layer) {
      var p = layer.feature ? layer.feature.properties : {};
      var blk = p.blok || '';
      var blkInfo = window.SPT_DATA ? window.SPT_DATA.BLOCKS[blk] : null;
      var bccrRange = blkInfo ? blkInfo.bccrRange : 'Belum ada data';
      var matchDiv = state.division === 'all' || p.divisi === state.division;
      var matchBlk = state.block === 'all' || p.blok === state.block;
      var matchRange = state.bccrFilterRange === 'all' || bccrRange === state.bccrFilterRange;
      if (matchDiv && matchBlk && matchRange) {
        layer.setStyle({
          fillOpacity: 0.85,
          weight: state.block !== 'all' ? 3 : 1.5,
          color: state.block !== 'all' ? '#FFE066' : '#FFFFFF'
        });
      } else {
        layer.setStyle({
          fillOpacity: 0.16,
          weight: 0.8,
          color: '#FFFFFF'
        });
      }
    });
  }
  function addObservationSchedule(blok) {
    var b = blok || (state.selectedBlockKey ? state.selectedBlockKey.split('|')[2] : 'F-59');
    var targetHa = document.getElementById('schTargetHa') ? document.getElementById('schTargetHa').value : '4.9';
    var dateVal = document.getElementById('schDateInput') ? document.getElementById('schDateInput').value : '2026-10-12';
    var staffVal = document.getElementById('schStaffInput') ? document.getElementById('schStaffInput').value : 'Hendra Budiono';
    var actVal = document.getElementById('schActInput') ? document.getElementById('schActInput').value : 'Pengancakan';
    if (!state.scheduledSessions) state.scheduledSessions = {};
    if (!state.scheduledSessions[b]) state.scheduledSessions[b] = [];
    state.scheduledSessions[b].push({
      date: dateVal,
      targetHa: targetHa,
      staff: staffVal,
      activity: actVal
    });
    if (window.tnkeStore) {
      var d = window.tnkeStore.getBlockData('TNKE', 'DIVISI 2', b, state.activeActivityFilter);
      populateDrawer(d);
    }
    showToast('Jadwal Observasi Lanjutan Blok ' + b + ' (' + targetHa + ' ha) berhasil disimpan!');
  }
  function changeBccrMonth(monthVal) {
    state.bccrMonth = Number(monthVal) || 8;
    if (state.geoJsonData) {
      renderGeoJsonLayers(state.geoJsonData);
    }
  }

  function toggleMapLegendFilter(range) {
    if (state.activeLegendFilter === range) {
      state.activeLegendFilter = null;
    } else {
      state.activeLegendFilter = range;
    }
    var items = document.querySelectorAll('#legendContentBody .legend-item');
    items.forEach(function (el) {
      var r = el.getAttribute('data-range');
      el.classList.toggle('active-filter', r === state.activeLegendFilter);
    });
    if (state.geoJsonData) {
      renderGeoJsonLayers(state.geoJsonData);
    }
  }

  function switchMapLegendTab(tab) {
    var bBccr = document.getElementById('btnLegendTabBccr');
    var bCov = document.getElementById('btnLegendTabCoverage');
    var bTrk = document.getElementById('btnLegendTabTracking');
    var bTag = document.getElementById('btnLegendTabTagging');
    var body = document.getElementById('legendContentBody');
    var titleEl = document.getElementById('mapTitleText');
    var subEl = document.getElementById('mapSubtitleText');
    if (!body) return;
    if (bBccr) bBccr.className = 'legend-tab-btn' + (tab === 'bccr' ? ' active' : '');
    if (bCov) bCov.className = 'legend-tab-btn' + (tab === 'coverage' ? ' active' : '');
    if (bTrk) bTrk.className = 'legend-tab-btn' + (tab === 'tracking' ? ' active' : '');
    if (bTag) bTag.className = 'legend-tab-btn' + (tab === 'tagging' ? ' active' : '');
    body.style.display = 'flex';
    if (tab === 'bccr') {
      state.mapColorMetric = 'bccr';
      state.activeLegendFilter = null;
      if (titleEl && state.mapMode !== 'problem') titleEl.textContent = 'Peta BCCR & Coverage Observasi Blok';
      if (subEl && state.mapMode !== 'problem') subEl.textContent = 'Warna blok = BCCR produksi · Angka label = Coverage observasi';
      body.innerHTML =
        '<span class="legend-item" data-range="<60" onclick="window.SPT_APP.toggleMapLegendFilter(\'<60\')"><i style="background:#DC2626"></i>&lt;60%</span>' +
        '<span class="legend-item" data-range="60-70" onclick="window.SPT_APP.toggleMapLegendFilter(\'60-70\')"><i style="background:#F97316"></i>60–70%</span>' +
        '<span class="legend-item" data-range="70-80" onclick="window.SPT_APP.toggleMapLegendFilter(\'70-80\')"><i style="background:#EAB308"></i>70–80%</span>' +
        '<span class="legend-item" data-range="80-90" onclick="window.SPT_APP.toggleMapLegendFilter(\'80-90\')"><i style="background:#84CC16"></i>80–90%</span>' +
        '<span class="legend-item" data-range="90-100" onclick="window.SPT_APP.toggleMapLegendFilter(\'90-100\')"><i style="background:#16A34A"></i>90–100%+</span>';
      if (state.geoJsonData && state.mapMode !== 'problem') renderGeoJsonLayers(state.geoJsonData);
    } else if (tab === 'coverage') {
      state.mapColorMetric = 'coverage';
      state.activeLegendFilter = null;
      if (titleEl && state.mapMode !== 'problem') titleEl.textContent = 'Peta Coverage Observasi & BCCR Blok';
      if (subEl && state.mapMode !== 'problem') subEl.textContent = 'Warna blok = Coverage observasi · Angka label = Obs & BCCR';
      body.innerHTML =
        '<span class="legend-item" data-range="0" onclick="window.SPT_APP.toggleMapLegendFilter(\'0\')"><i style="background:#9E9E9E"></i>0%</span>' +
        '<span class="legend-item" data-range=">0-25" onclick="window.SPT_APP.toggleMapLegendFilter(\'>0-25\')"><i style="background:#EF5350"></i>&gt;0–25%</span>' +
        '<span class="legend-item" data-range=">25-50" onclick="window.SPT_APP.toggleMapLegendFilter(\'>25-50\')"><i style="background:#FFA726"></i>&gt;25–50%</span>' +
        '<span class="legend-item" data-range=">50-75" onclick="window.SPT_APP.toggleMapLegendFilter(\'>50-75\')"><i style="background:#FFEE58;color:#1E293B"></i>&gt;50–75%</span>' +
        '<span class="legend-item" data-range=">75-<100" onclick="window.SPT_APP.toggleMapLegendFilter(\'>75-<100\')"><i style="background:#9CCC65;color:#1E293B"></i>&gt;75–&lt;100%</span>' +
        '<span class="legend-item" data-range="100" onclick="window.SPT_APP.toggleMapLegendFilter(\'100\')"><i style="background:#2E7D32"></i>100%</span>';
      if (state.geoJsonData && state.mapMode !== 'problem') renderGeoJsonLayers(state.geoJsonData);
    } else if (tab === 'tracking') {
      body.innerHTML = '<span style="font-size:11px;font-weight:600;display:inline-flex;align-items:center;gap:4px;"><i style="display:inline-block;width:12px;height:3px;background:#2563EB;"></i> Pengancakan</span>' +
        '<span style="font-size:11px;font-weight:600;display:inline-flex;align-items:center;gap:4px;"><i style="display:inline-block;width:12px;height:3px;background:#059669;"></i> IPD Panen</span>' +
        '<span style="font-size:11px;font-weight:600;display:inline-flex;align-items:center;gap:4px;"><i style="display:inline-block;width:12px;height:3px;background:#7C3AED;"></i> Inspeksi Pemupukan</span>' +
        '<span style="font-size:11px;font-weight:600;display:inline-flex;align-items:center;gap:4px;"><i style="display:inline-block;width:12px;height:3px;background:#D97706;"></i> Inspeksi Upkeep</span>' +
        '<span style="font-size:11px;font-weight:600;display:inline-flex;align-items:center;gap:4px;"><i style="display:inline-block;width:12px;height:3px;background:#DC2626;"></i> Blok Checklist</span>';
    } else if (tab === 'tagging') {
      var cats = window.SPT_PROBLEM_CATEGORIES || {};
      var tHtml = '';
      Object.keys(cats).forEach(function (k) {
        var c = cats[k];
        tHtml += '<span style="font-size:10.5px;font-weight:600;background:' + c.bgColor + ';color:' + c.color + ';padding:2px 6px;border-radius:10px;border:1px solid ' + c.borderColor + ';display:inline-flex;align-items:center;gap:3px;">' +
          '<span>' + c.icon + '</span> ' + c.name +
          '</span>';
      });
      body.innerHTML = tHtml;
    }
  }
  function toggleLegendVisibility() {
    var legWrap = document.getElementById('assessmentLegend');
    var btn = document.getElementById('btnToggleLegendVisibility');
    var covBody = document.getElementById('legendContentBody');
    var prbBody = document.getElementById('problemLegendBody');
    if (!legWrap || !btn) return;
    var isCollapsed = legWrap.classList.contains('legend-collapsed');
    if (isCollapsed) {
      legWrap.classList.remove('legend-collapsed');
      if (state.mapMode === 'problem') {
        if (prbBody) prbBody.style.display = 'flex';
      } else {
        if (covBody) covBody.style.display = 'flex';
      }
      btn.textContent = '👁️ Sembunyikan';
    } else {
      legWrap.classList.add('legend-collapsed');
      if (covBody) covBody.style.display = 'none';
      if (prbBody) prbBody.style.display = 'none';
      btn.textContent = '👁️ Tampilkan';
    }
  }
  // =========================================================================
  // GLOBAL PUBLIC API
  // =========================================================================
  
  // =========================================================================
  // 1:1 ACTION PLAN - PROBLEM CONSTRAINTS & RECONCILIATION
  // =========================================================================
  function findActionPlanByProblemId(problemId) {
    if (!problemId) return null;
    var allPlans = window.SPT_DATA ? (window.SPT_DATA.ACTION_PLANS || []) : [];
    return allPlans.find(function (ap) { return (ap.problemId === problemId || ap.id === problemId); }) || null;
  }

  function findProblemByActionPlanId(actionPlanId) {
    if (!actionPlanId) return null;
    var allFindings = state.allFindings || [];
    return allFindings.find(function (p) { return (p.actionPlanId === actionPlanId || p.id === actionPlanId); }) || null;
  }

  function validateActionPlanRelation(problemId, actionPlanData) {
    var existing = findActionPlanByProblemId(problemId);
    if (existing) {
      throw new Error("Problem ini sudah memiliki Action Plan. Buka Action Plan existing.");
    }
    return true;
  }

  function get1to1ReconciledDataset() {
    var totalProblems = 42;
    var totalActionPlans = 38;
    var problemsWithoutActionPlan = 4;
    var completedActionPlans = 6;
    var openProblems = 36;
    var resolvedProblems = 6;
    var overdueActionPlans = 1;
    var pipeline = {
      scheduled: 8,
      assigned: 4,
      inProgress: 20,
      completed: 6
    };

    if (totalProblems !== (problemsWithoutActionPlan + totalActionPlans)) {
      console.error("Data reconciliation mismatch:", totalProblems, problemsWithoutActionPlan, totalActionPlans);
    }

    return {
      totalProblems: totalProblems,
      totalActionPlans: totalActionPlans,
      problemsWithoutActionPlan: problemsWithoutActionPlan,
      completedActionPlans: completedActionPlans,
      openProblems: openProblems,
      resolvedProblems: resolvedProblems,
      overdueActionPlans: overdueActionPlans,
      pipeline: pipeline
    };
  }

  window.SPT_APP = {
    switchObsTab: switchObsTab,
    renderActivityDonut: renderActivityDonut,
    showDonutTooltip: showDonutTooltip,
    moveDonutTooltip: moveDonutTooltip,
    hideDonutTooltip: hideDonutTooltip,
    selectDonutActivity: selectDonutActivity,
    onDivCompActivityChange: onDivCompActivityChange,
    onDivCompDivisionSelect: onDivCompDivisionSelect,
    setDivTableUnit: setDivTableUnit,
    renderDivisionComparisonTable: renderDivisionComparisonTable,
    selectDivisionFromTable: selectDivisionFromTable,
    handleOpsSummaryClick: handleOpsSummaryClick,
    openCycleModal: openCycleModal,
    closeCycleModal: closeCycleModal,
    saveCycleSetup: saveCycleSetup,
    renderSummaryDashboardCards: renderSummaryDashboardCards,
    renderScheduleTable: renderScheduleTable,
    renderProductionTrendLineChart: renderProductionTrendLineChart,
    fitMapToScope: fitMapToScope,
    switchView: switchView,
    onLoginSuccess: function () {
      try {
        switchView(state.currentView || 'dashboard', false);
        renderSummaryDashboardCards();
        if (state.mapAssessment) {
          setTimeout(function () {
            state.mapAssessment.invalidateSize();
            fitMapToScope(state.mapAssessment);
          }, 100);
        }
      } catch (e) {
        console.warn('onLoginSuccess error:', e);
      }
    },
    initOrRefresh: function () {
      try {
        renderSummaryDashboardCards();
      } catch (e) { }
    },
    initApp: initApp,
    selectBlock: selectBlock,
    renderGeoJsonLayers: renderGeoJsonLayers,
    renderDailyActivityView: renderDailyActivityView,
    updateAssessmentSummaryCards: updateAssessmentSummaryCards,
    populateDrawer: populateDrawer,
    toggleHistoryHighlight: toggleHistoryHighlight,
    renderTrackingLayers: renderTrackingLayers,
    renderProblemTagMarkers: renderProblemTagMarkers,
    selectProblemTagMarker: selectProblemTagMarker,
    toggleMapProbPoints: toggleMapProbPoints,
    addObservationSchedule: addObservationSchedule,
    switchMapLegendTab: switchMapLegendTab,
    toggleLegendVisibility: toggleLegendVisibility,
    switchDashCard: switchDashCard,
    goBack: goBack,
    flipDashPanel: flipDashPanel,
    toggleProjConfigPanel: toggleProjConfigPanel,
    openProjConfigModal: openProjConfigModal,
    closeProjConfigModal: closeProjConfigModal,
    openProjInfoModal: openProjInfoModal,
    closeProjInfoModal: closeProjInfoModal,
    applyProjConfig: applyProjConfig,
    resetProjConfig: resetProjConfig,
    toggleProbPrioInfo: toggleProbPrioInfo,
    setProbPrioDrill: setProbPrioDrill,
    resetProbPrioDrill: resetProbPrioDrill,
    setProbDistMode: setProbDistMode,
    setProblemObsFilter: setProblemObsFilter,
    selectDivisionFromDashboard: selectDivisionFromDashboard,
    switchProdTab: switchProdTab,
    setProdDivSort: setProdDivSort,
    renderProdDivisionTable: renderProdDivisionTable,
    openProdBlock: openProdBlock,
    renderProductionDashboardDetail: renderProductionDashboardDetail,
    selectProductionMonth: selectProductionMonth,
    selectProductionMonthByIndex: selectProductionMonthByIndex,
    updateProdChartTooltip: updateProdChartTooltip,
    showProdChartTooltip: showProdChartTooltip,
    hideProdChartTooltip: hideProdChartTooltip,
    findActionPlanByProblemId: findActionPlanByProblemId,
    findProblemByActionPlanId: findProblemByActionPlanId,
    validateActionPlanRelation: validateActionPlanRelation,
    get1to1ReconciledDataset: get1to1ReconciledDataset,
    getActiveDashboardSelectors: getActiveDashboardSelectors,
    completeActionPlan: function (apId) {
      var res = window.SPT_SELECTORS.completeActionPlan(apId);
      renderSummaryDashboardCards();
      return res;
    },
    createActionPlanForProblem: function (probId, payload) {
      var res = window.SPT_SELECTORS.createActionPlanForProblem(probId, payload);
      renderSummaryDashboardCards();
      return res;
    },
    resetProdChartTooltip: resetProdChartTooltip,
    switchActTab: switchActTab,
    setActTindakanBasis: setActTindakanBasis,
    setActDivisiMode: setActDivisiMode,
    renderActionPlanDashboardDetail: renderActionPlanDashboardDetail,
    switchProbTab: switchProbTab,
    setProblemMeasurementBasis: setProblemMeasurementBasis,
    toggleActPrioInfo: toggleActPrioInfo,
    setActBlockAttentionFilter: setActBlockAttentionFilter,
    toggleProdPrioInfo: toggleProdPrioInfo,
    renderProblemDashboardDetail: renderProblemDashboardDetail,
    switchMapMode: switchMapMode,
    changeBccrMonth: changeBccrMonth,
    toggleMapLegendFilter: toggleMapLegendFilter,
    setBasemapLayer: setBasemapLayer,
    changeProblemCategory: changeProblemCategory,
    createSPTProblemAnalytics: createSPTProblemAnalytics,
    populateProblemCategoryDropdowns: populateProblemCategoryDropdowns,
    goToProblemTaggingWithFilters: goToProblemTaggingWithFilters,
    showProblemHeatmapTooltip: showProblemHeatmapTooltip,
    moveProblemHeatmapTooltip: moveProblemHeatmapTooltip,
    hideProblemHeatmapTooltip: hideProblemHeatmapTooltip,
    setProblemHeatmapMode: setProblemHeatmapMode,
    calculateProblemMode: calculateProblemMode,
    calculateDivisionMode: calculateDivisionMode,
    getMap: function () { return state.mapAssessment; },
    getState: function () { return state; }
  };
  console.log("REACHED END OF APP.JS", window.SPT_APP);
  // Launch on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
  } catch (topErr) {
    console.error("TOP LEVEL ERROR IN APP.JS:", topErr);
    window.__TOP_ERR__ = topErr.toString() + "\n" + (topErr.stack || '');
  }
})();
