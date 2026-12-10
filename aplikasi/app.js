(function () {
  "use strict";

  var MOBILE_STATE_KEY = "SPT_MOBILE_STATE_V1";
  var SIM_DATE = "2026-09-30";
  var DAILY_TARGET_KM = 5.0;
  var DAILY_TARGET_HA = 19.0;

  var ACTIVITIES = (window.tnkeStore && Array.isArray(window.tnkeStore.ACTIVITIES))
    ? window.tnkeStore.ACTIVITIES.map(function (a) { return a.name; })
    : ["IPD Panen", "Pengancakan", "Blok Checklist", "Inspeksi Upkeep", "Inspeksi Pemupukan"];

  function fmt(n, d) {
    if (n == null || isNaN(n)) return "—";
    return Number(n).toLocaleString("id-ID", {
      minimumFractionDigits: d == null ? 1 : d,
      maximumFractionDigits: d == null ? 1 : d
    });
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
    });
  }

  function uid() {
    return (window.crypto && window.crypto.randomUUID)
      ? window.crypto.randomUUID()
      : ("M-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7));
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
    if (!geom || !geom.coordinates) return false;
    if (geom.type === "Polygon") {
      return pointInRing(lat, lng, geom.coordinates[0]);
    }
    if (geom.type === "MultiPolygon") {
      return geom.coordinates.some(function (poly) { return pointInRing(lat, lng, poly[0]); });
    }
    return false;
  }

  function getPolygonCentroid(geom) {
    var ring = geom.type === "Polygon" ? geom.coordinates[0] : geom.coordinates[0][0];
    var sumLat = 0, sumLng = 0;
    ring.forEach(function (pt) { sumLng += pt[0]; sumLat += pt[1]; });
    return [sumLat / ring.length, sumLng / ring.length];
  }

  function buildGeoBlockIndex() {
    var masterBlocks = window.SPT_SELECTORS ? window.SPT_SELECTORS.getMasterBlocks() : [];
    var byKey = {};
    masterBlocks.forEach(function (b) { byKey[b.compositeKey] = b; });

    var features = (window.TNKE_GEOJSON && Array.isArray(window.TNKE_GEOJSON.features))
      ? window.TNKE_GEOJSON.features
      : [];
    var blockPolys = {};
    features.forEach(function (f) {
      var p = f && f.properties ? f.properties : {};
      var key = (p.estate || "TNKE") + "|" + p.divisi + "|" + p.blok;
      if (!byKey[key]) return; // Exclude non-block placeholders per master rule
      blockPolys[key] = {
        block: byKey[key],
        feature: f,
        centroid: getPolygonCentroid(f.geometry)
      };
    });
    return { masterBlocks: masterBlocks, byKey: byKey, blockPolys: blockPolys };
  }

  var geoIdx = buildGeoBlockIndex();

  function cellsRange(bKey, a, z) {
    var arr = [];
    for (var i = a; i < z; i++) arr.push(bKey + ":" + i);
    return arr;
  }

  function getActivityColor(actName) {
    if (window.tnkeStore && Array.isArray(window.tnkeStore.ACTIVITIES)) {
      var found = window.tnkeStore.ACTIVITIES.find(function (a) { return a.name === actName; });
      if (found && found.color) return found.color;
    }
    return "#10B981";
  }

  function getExistingF59Tracks() {
    var feats = (window.TNKE_TRACKING_GEOJSON && Array.isArray(window.TNKE_TRACKING_GEOJSON.features))
      ? window.TNKE_TRACKING_GEOJSON.features
      : [];
    return feats.filter(function (f) {
      return f && f.properties && f.properties.blok === "F-59" &&
        f.geometry && f.geometry.type === "LineString" && Array.isArray(f.geometry.coordinates);
    }).map(function (f) {
      return {
        id: f.id,
        activity: f.properties.activity_name,
        date: f.properties.date,
        coords: f.geometry.coordinates.map(function (c) { return [c[1], c[0]]; })
      };
    });
  }

  function defaultMobileState() {
    var div2Blocks = geoIdx.masterBlocks.filter(function (b) { return b.divisi === "DIVISI 2"; });
    var b1 = (div2Blocks.find(function (b) { return b.blok === "F-59"; }) || div2Blocks[0] || geoIdx.masterBlocks[0]);
    var b2 = (div2Blocks.find(function (b) { return b.blok === "F-58"; }) || div2Blocks[1] || geoIdx.masterBlocks[1]);
    var k1 = b1 ? b1.compositeKey : "TNKE|DIVISI 2|F-59";
    var k2 = b2 ? b2.compositeKey : "TNKE|DIVISI 2|F-58";
    var c1 = geoIdx.blockPolys[k1] ? geoIdx.blockPolys[k1].centroid : [-2.285, 111.78];
    var f59Tracks = getExistingF59Tracks();
    var pickTrack = function (actName, idxFallback) {
      var m = f59Tracks.find(function (t) { return t.activity === actName; }) || f59Tracks[idxFallback];
      return m ? m.coords : [];
    };

    return {
      role: "Asisten",
      userName: "Budi Santoso",
      assignedDivision: "DIVISI 2",
      offline: false,
      activeTab: "Overview",
      periodDays: 7,
      trendMetric: "Coverage",
      showCompletedTags: true,
      showAllTagging: false,
      showTrackLayer: true,
      simBlockKey: k1,
      simLat: c1[0],
      simLng: c1[1],
      simGpsAcc: 4,
      simGpsAgeSec: 2,
      activeSession: null,
      sessions: [
        {
          id: "SES-20260930-01",
          day: SIM_DATE,
          activity: "IPD Panen",
          user: "Budi Santoso",
          division: "DIVISI 2",
          km: 2.4,
          minutes: 65,
          paused: false,
          blocks: [k1],
          cells: cellsRange(k1, 0, 84),
          track: pickTrack("IPD Panen", 1),
          findingsCount: 1
        },
        {
          id: "SES-20260930-02",
          day: SIM_DATE,
          activity: "Pengancakan",
          user: "Budi Santoso",
          division: "DIVISI 2",
          km: 1.8,
          minutes: 45,
          paused: false,
          blocks: [k1, k2],
          cells: cellsRange(k1, 60, 105).concat(cellsRange(k2, 0, 35)),
          track: pickTrack("Pengancakan", 2),
          findingsCount: 0
        },
        {
          id: "SES-20260928-01",
          day: "2026-09-28",
          activity: "Inspeksi Upkeep",
          user: "Budi Santoso",
          division: "DIVISI 2",
          km: 2.9,
          minutes: 72,
          paused: false,
          blocks: [k2],
          cells: cellsRange(k2, 15, 78),
          track: pickTrack("Inspeksi Upkeep", 7),
          findingsCount: 1
        },
        {
          id: "SES-20260926-01",
          day: "2026-09-26",
          activity: "Blok Checklist",
          user: "Budi Santoso",
          division: "DIVISI 2",
          km: 2.1,
          minutes: 54,
          paused: false,
          blocks: [k1],
          cells: cellsRange(k1, 20, 74),
          track: pickTrack("Blok Checklist", 0),
          findingsCount: 0
        }
      ],
      queue: [],
      audit: []
    };
  }

  function loadState() {
    var def = defaultMobileState();
    try {
      var raw = localStorage.getItem(MOBILE_STATE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.role) {
          if (parsed.showAllTagging === undefined) parsed.showAllTagging = false;
          if (parsed.showTrackLayer === undefined) parsed.showTrackLayer = true;
          if (Array.isArray(parsed.sessions)) {
            var defById = {};
            def.sessions.forEach(function (s) { defById[s.id] = s; });
            parsed.sessions.forEach(function (s) {
              if (defById[s.id] && defById[s.id].track && defById[s.id].track.length > 1) {
                s.track = defById[s.id].track;
              }
            });
          }
          return parsed;
        }
      }
    } catch (e) {}
    return def;
  }

  var M = loadState();
  var leafletMap = null;
  var geoLayerGroup = null;
  var markerLayerGroup = null;
  var trackLayerGroup = null;
  var gpsMarker = null;
  var gpsAccCircle = null;
  var draftPhotoData = "";

  function saveState() {
    try { localStorage.setItem(MOBILE_STATE_KEY, JSON.stringify(M)); } catch (e) {
      toast("Penyimpanan lokal penuh / tidak tersedia.");
    }
  }

  function toast(msg) {
    var el = document.getElementById("mobileToast");
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.display = "none"; }, 2600);
  }

  function getRoleScopeDivision() {
    return M.role === "Estate Manager" ? "all" : M.assignedDivision;
  }

  function getScopedSelectors() {
    if (!window.SPT_SELECTORS) return null;
    return window.SPT_SELECTORS.getDashboardSelectors({
      estate: "TNKE",
      division: getRoleScopeDivision(),
      period: "September 2026"
    });
  }

  function allSessions() {
    return M.activeSession ? M.sessions.concat([M.activeSession]) : M.sessions.slice();
  }

  function unionCoverageHa(sessList) {
    var set = {};
    sessList.forEach(function (s) {
      (s.cells || []).forEach(function (c) { set[c] = true; });
    });
    return +(Object.keys(set).length * 0.1).toFixed(1);
  }

  function sumField(sessList, field) {
    return sessList.reduce(function (acc, s) { return acc + (Number(s[field]) || 0); }, 0);
  }

  function getDetectedBlock() {
    if (M.simBlockKey === "OUTSIDE") return null;
    var lat = M.simLat, lng = M.simLng;
    var keys = Object.keys(geoIdx.blockPolys);
    for (var i = 0; i < keys.length; i++) {
      var item = geoIdx.blockPolys[keys[i]];
      if (pointInPolygon(lat, lng, item.feature.geometry)) {
        return item.block;
      }
    }
    return null;
  }

  function isBlockAuthorized(blk) {
    if (!blk) return false;
    if (M.role === "Estate Manager") return true;
    return blk.divisi.toUpperCase() === M.assignedDivision.toUpperCase();
  }

  function checkTaggingEligibility() {
    if (M.role !== "Asisten") return { ok: false, reason: "Mode " + M.role + ": hanya Asisten yang dapat menambah tagging baru." };
    if (!M.activeSession) return { ok: false, reason: "Mulai sesi kegiatan observasi terlebih dahulu." };
    if (M.activeSession.paused) return { ok: false, reason: "Sesi sedang dijeda (Pause). Lanjutkan sesi terlebih dahulu." };
    if (M.activeSession.activity === "Review / Monitoring") return { ok: false, reason: "Mode Review / Monitoring tidak mengizinkan tambah tagging." };
    if (M.simGpsAcc > 10) return { ok: false, reason: "Akurasi GPS ±" + M.simGpsAcc + " m (>10 m). Tunggu sinyal GPS membaik." };
    if (M.simGpsAgeSec > 15) return { ok: false, reason: "Fix GPS kedaluwarsa (" + M.simGpsAgeSec + " dtk > 15 dtk)." };
    var blk = getDetectedBlock();
    if (!blk) return { ok: false, reason: "Posisi berada di luar poligon blok TNKE." };
    if (!isBlockAuthorized(blk)) return { ok: false, reason: "Blok " + blk.blok + " (" + blk.divisi + ") di luar area otorisasi Anda." };
    return { ok: true, block: blk };
  }

  function enqueueOp(type, entityId, label) {
    M.queue.push({
      opId: uid(),
      type: type,
      entityId: entityId,
      label: label,
      at: new Date().toISOString(),
      status: M.offline ? "pending" : "synced"
    });
    M.audit.push({ event: label, id: entityId, role: M.role, at: new Date().toISOString() });
    saveState();
  }

  function pendingCount() {
    return M.queue.filter(function (q) { return q.status !== "synced"; }).length;
  }

  function openModal(title, bodyHtml) {
    var root = document.getElementById("mobileModalRoot");
    if (!root) return;
    root.innerHTML =
      '<div class="m-modal-backdrop" onclick="window.SPT_MOBILE.closeModal()">' +
        '<article class="m-modal-sheet" onclick="event.stopPropagation()">' +
          '<div class="m-row m-between" style="margin-bottom:10px;">' +
            '<h2 style="margin:0;font-size:17px;">' + esc(title) + '</h2>' +
            '<button type="button" class="m-btn m-btn-sm" onclick="window.SPT_MOBILE.closeModal()">&times;</button>' +
          '</div>' +
          bodyHtml +
        '</article>' +
      '</div>';
  }

  function closeModal() {
    var root = document.getElementById("mobileModalRoot");
    if (root) root.innerHTML = "";
    draftPhotoData = "";
  }

  function setTab(tab) {
    M.activeTab = tab;
    closeModal();
    saveState();
    render();
  }

  function renderHeader() {
    var h = document.getElementById("mobileHeader");
    if (!h) return;
    var pCnt = pendingCount();
    var scopeLabel = M.role === "Estate Manager" ? "TNKE · Semua Divisi" : ("TNKE · " + M.assignedDivision);
    var syncCls = M.offline ? "warn" : (pCnt > 0 ? "info" : "");
    var syncTxt = M.offline ? ("Offline" + (pCnt ? " · " + pCnt + " antrean" : "")) : ("Online" + (pCnt ? " · " + pCnt + " pending" : " · Tersinkron"));
    h.innerHTML =
      '<div>' +
        '<small>SMART PROBLEM TAGGING</small>' +
        '<h1>' + esc(M.activeTab) + '</h1>' +
        '<small>' + esc(M.userName) + ' · ' + esc(M.role) + ' · ' + esc(scopeLabel) + ' · ' + SIM_DATE + '</small>' +
      '</div>' +
      '<span class="m-pill ' + syncCls + '">' + syncTxt + '</span>';
  }

  function renderNav() {
    var nav = document.getElementById("mobileBottomNav");
    if (!nav) return;
    var items = [
      { id: "Overview", ico: "◉" },
      { id: "Map", ico: "⌖" },
      { id: "Aktivitas", ico: "▥" },
      { id: "Profil", ico: "♙" }
    ];
    nav.innerHTML = items.map(function (it) {
      return '<button type="button" class="' + (M.activeTab === it.id ? "active" : "") + '" onclick="window.SPT_MOBILE.setTab(\'' + it.id + '\')">' +
        '<span class="nav-ico">' + it.ico + '</span><span>' + it.id + '</span>' +
      '</button>';
    }).join("");
  }

  function renderOverview() {
    var sessAll = allSessions();
    var todaySess = sessAll.filter(function (s) { return s.day === SIM_DATE; });
    var todayCov = unionCoverageHa(todaySess);
    var todayKm = sumField(todaySess, "km");
    var todayMin = sumField(todaySess, "minutes");
    var todayBlocks = {};
    todaySess.forEach(function (s) { (s.blocks || []).forEach(function (b) { todayBlocks[b] = true; }); });

    var sel = getScopedSelectors();
    var todayNewTags = sel ? sel.problems.records.filter(function (p) { return p.identifiedDate === SIM_DATE; }).length : 0;

    // Cycle coverage against assigned division/estate eligible area (distinguished from personal daily)
    var assignedArea = sel && sel.observation ? sel.observation.totalAreaHa : 854.04;
    var cyclePersonalHa = unionCoverageHa(sessAll);
    var cyclePersonalPct = assignedArea > 0 ? Math.min(100, (cyclePersonalHa / assignedArea) * 100) : 0;

    // Breakdown by activity today
    var breakdownHtml = ACTIVITIES.map(function (actName) {
      var list = todaySess.filter(function (s) { return s.activity === actName; });
      if (list.length === 0) return "";
      return '<div class="m-list-item m-row m-between">' +
        '<div><strong>' + esc(actName) + '</strong><br/><small style="color:#64748B;">' + list.length + ' sesi · ' + sumField(list, "minutes") + ' mnt · ' + fmt(sumField(list, "km")) + ' km</small></div>' +
        '<strong>' + fmt(unionCoverageHa(list)) + ' ha</strong>' +
      '</div>';
    }).join("") || '<p style="margin:6px 0 0;color:#64748B;font-size:12px;">Belum ada kegiatan hari ini.</p>';

    var activeBanner = M.activeSession
      ? '<div class="m-card" style="background:#E6F6F3;border-color:#009B86;">' +
          '<div class="m-row m-between"><strong>Sesi Aktif: ' + esc(M.activeSession.activity) + '</strong><span class="m-pill">' + (M.activeSession.paused ? "Dijeda" : "Berjalan") + '</span></div>' +
          '<div style="font-size:12px;color:#0F172A;margin-top:4px;">' + fmt(M.activeSession.km) + ' km · ' + M.activeSession.minutes + ' menit · ' + (M.activeSession.findingsCount || 0) + ' temuan</div>' +
        '</div>'
      : "";

    var dailyPct = DAILY_TARGET_HA > 0 ? Math.min(100, (todayCov / DAILY_TARGET_HA) * 100) : 0;

    return '' +
      '<div class="m-notice">Simulasi Lapangan · Cutoff ' + SIM_DATE + ' · Target harian ' + fmt(DAILY_TARGET_KM, 1) + ' km (' + fmt(DAILY_TARGET_HA, 1) + ' ha)</div>' +
      activeBanner +
      '<div class="m-row m-between" style="margin-bottom:10px;">' +
        '<div><small style="color:#64748B;">Aktivitas Saya</small><h2 style="margin:0;font-size:18px;">Hari Ini</h2></div>' +
        '<span class="m-pill">' + todaySess.length + ' sesi</span>' +
      '</div>' +
      '<div class="m-card">' +
        '<div class="m-hero">' +
          '<div class="m-ring" style="--p:' + dailyPct.toFixed(1) + '%;">' +
            '<div class="m-ring-inner"><b>' + fmt(todayCov) + '</b><small>/ ' + fmt(DAILY_TARGET_HA, 0) + ' ha</small></div>' +
          '</div>' +
          '<div>' +
            '<small style="color:#64748B;">Pencapaian Hari Ini</small>' +
            '<h3 style="margin:2px 0 4px;font-size:16px;">' + fmt(todayCov) + ' / ' + fmt(DAILY_TARGET_HA, 1) + ' ha</h3>' +
            '<div style="font-size:11.5px;color:#64748B;">Target: <strong>' + fmt(DAILY_TARGET_KM, 1) + ' km (' + fmt(DAILY_TARGET_HA, 1) + ' ha)</strong> · ' + fmt(dailyPct, 0) + '%</div>' +
            '<div style="font-size:11px;color:#009B86;margin-top:2px;">Overlap antar aktivitas dihitung sekali</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="m-card m-grid-2">' +
        '<div class="m-metric"><small>Jarak Tempuh</small><strong>' + fmt(todayKm) + ' / ' + fmt(DAILY_TARGET_KM, 1) + ' km</strong></div>' +
        '<div class="m-metric"><small>Durasi Aktif</small><strong>' + todayMin + ' mnt</strong></div>' +
        '<div class="m-metric"><small>Blok Dikunjungi</small><strong>' + Object.keys(todayBlocks).length + ' blok</strong></div>' +
        '<div class="m-metric"><small>Temuan Baru</small><strong>' + todayNewTags + ' tag</strong></div>' +
      '</div>' +
      (function () {
        var totalP = sel ? sel.problems.total : 0;
        var noApP = sel ? sel.problems.withoutAp : 0;
        var inProgP = sel ? sel.problems.incompleteAp : 0;
        var doneP = sel ? sel.problems.completedAp : 0;
        var topCats = (sel && sel.categories && sel.categories.all) ? sel.categories.all.filter(function (c) { return c.count > 0; }).slice(0, 4) : [];
        var maxCat = topCats.length ? topCats[0].count : 1;
        var topCatsHtml = topCats.length ? topCats.map(function (c) {
          var w = Math.round((c.count / maxCat) * 100);
          return '<div style="margin-top:6px;">' +
            '<div class="m-row m-between" style="font-size:11.5px;"><span>' + esc(c.name) + '</span><strong>' + c.count + ' tag (' + c.pct + '%)</strong></div>' +
            '<div class="m-track" style="height:6px;margin:3px 0;"><i style="width:' + w + '%;background:#B90019;"></i></div>' +
          '</div>';
        }).join("") : '<div style="font-size:12px;color:#64748B;">Belum ada tagging pada divisi ini.</div>';
        return '<div class="m-card">' +
          '<div class="m-row m-between" style="margin-bottom:6px;">' +
            '<h3 style="margin:0;font-size:14px;">Ringkasan Problem Tagging</h3>' +
            '<strong style="color:#B90019;font-size:13px;">' + totalP + ' masalah</strong>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">' +
            '<div class="m-metric" style="padding:7px;text-align:center;"><small>Belum AP</small><strong style="color:#DC2626;font-size:15px;">' + noApP + '</strong></div>' +
            '<div class="m-metric" style="padding:7px;text-align:center;"><small>Proses AP</small><strong style="color:#2563EB;font-size:15px;">' + inProgP + '</strong></div>' +
            '<div class="m-metric" style="padding:7px;text-align:center;"><small>Selesai</small><strong style="color:#059669;font-size:15px;">' + doneP + '</strong></div>' +
          '</div>' +
          topCatsHtml +
        '</div>';
      })() +
      '<div class="m-card">' +
        '<h3 style="margin:0 0 6px;font-size:14px;">Progress Siklus Observasi (' + (M.role === "Estate Manager" ? "Estate TNKE" : M.assignedDivision) + ')</h3>' +
        '<div class="m-row m-between" style="font-size:12.5px;"><strong>' + fmt(cyclePersonalHa) + ' / ' + fmt(assignedArea, 1) + ' ha</strong><span>' + fmt(cyclePersonalPct, 1) + '%</span></div>' +
        '<div class="m-track"><i style="width:' + Math.min(100, cyclePersonalPct).toFixed(1) + '%;"></i></div>' +
        '<small style="color:#64748B;">Cakupan pribadi pada area otorisasi (sisa ' + fmt(Math.max(0, assignedArea - cyclePersonalHa), 1) + ' ha).</small>' +
      '</div>' +
      '<div class="m-card">' +
        '<h3 style="margin:0 0 4px;font-size:14px;">Rincian per Kegiatan Hari Ini</h3>' +
        breakdownHtml +
        '<div style="font-size:10.5px;color:#64748B;margin-top:6px;">Cakupan per jenis kegiatan dapat saling tumpang-tindih.</div>' +
      '</div>' +
      '<button type="button" class="m-btn m-btn-primary" onclick="' + (M.activeSession ? "window.SPT_MOBILE.setTab('Map')" : "window.SPT_MOBILE.openActivityPicker()") + '">' +
        (M.activeSession ? "▶ Lanjutkan Kegiatan di Peta" : "＋ Mulai Kegiatan") +
      '</button>';
  }

  function getMapSelectors() {
    if (!window.SPT_SELECTORS) return null;
    if (M.showAllTagging) {
      return window.SPT_SELECTORS.getDashboardSelectors({
        estate: "TNKE",
        division: "all",
        period: "September 2026"
      });
    }
    return getScopedSelectors();
  }

  function getQgisTagFeatures() {
    return (window.TNKE_PROBLEM_TAGS_GEOJSON && Array.isArray(window.TNKE_PROBLEM_TAGS_GEOJSON.features))
      ? window.TNKE_PROBLEM_TAGS_GEOJSON.features
      : [];
  }

  function resolveProblemLatLng(p, poly) {
    if (p.lat && p.lng) return [p.lat, p.lng];
    var qgis = getQgisTagFeatures();
    var num = parseInt(String(p.id || "").replace(/\D/g, ""), 10) || 0;
    var byBlk = qgis.filter(function (f) { return f.properties && f.properties.blok === p.block && f.geometry && f.geometry.coordinates; });
    if (byBlk.length) {
      var match = byBlk.find(function (f) {
        var pn = (f.properties.problem_normalized || f.properties.problem || "").toLowerCase();
        return p.categoryName && pn && p.categoryName.toLowerCase().indexOf(pn.split(" ")[0]) >= 0;
      }) || byBlk[num % byBlk.length];
      return [match.geometry.coordinates[1], match.geometry.coordinates[0]];
    }
    if (poly) {
      return [
        poly.centroid[0] + ((num % 5) - 2) * 0.00035,
        poly.centroid[1] + ((num % 7) - 3) * 0.00035
      ];
    }
    return [M.simLat, M.simLng];
  }

  function renderMapPage() {
    var active = M.activeSession;
    var detectedBlk = getDetectedBlock();
    var elig = checkTaggingEligibility();
    var sel = getMapSelectors();
    var scopedProblems = sel ? sel.problems.records : [];
    var apById = {};
    if (sel) sel.actionPlans.records.forEach(function (a) { apById[a.id] = a; });

    var visibleProblems = scopedProblems.filter(function (p) {
      if (M.showAllTagging) return true;
      var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
      var st = ap ? ap.stage : "no_ap";
      return M.showCompletedTags || st !== "completed";
    });

    var cntNoAp = 0, cntSched = 0, cntProg = 0, cntDone = 0;
    var catMap = {};
    visibleProblems.forEach(function (p) {
      var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
      var st = !ap ? "no_ap" : ap.stage;
      if (st === "no_ap") cntNoAp++;
      else if (st === "scheduled") cntSched++;
      else if (st === "in_progress") cntProg++;
      else cntDone++;
      catMap[p.categoryName] = (catMap[p.categoryName] || 0) + 1;
    });
    var topCatEntries = Object.keys(catMap).map(function (k) { return { name: k, count: catMap[k] }; })
      .sort(function (a, b) { return b.count - a.count; }).slice(0, 4);
    var maxCatCnt = topCatEntries.length ? topCatEntries[0].count : 1;

    var qgisCount = M.showAllTagging ? getQgisTagFeatures().length : getQgisTagFeatures().filter(function (f) {
      return f.properties && f.properties.blok === (detectedBlk ? detectedBlk.blok : "F-59");
    }).length;

    var authBlocks = geoIdx.masterBlocks.filter(function (b) { return isBlockAuthorized(b); });

    return '' +
      '<div class="m-card" style="margin-bottom:14px;padding:10px 12px;">' +
        '<div class="m-row m-between">' +
          '<div><small style="color:#64748B;font-size:10.5px;">Mode Kegiatan</small><div style="font-weight:800;font-size:13.5px;">' + (active ? esc(active.activity) + (active.paused ? " (Dijeda)" : "") : "Belum ada sesi aktif") + '</div></div>' +
          '<div class="m-row" style="gap:6px;">' +
            (active ? '<button type="button" class="m-btn m-btn-sm" onclick="window.SPT_MOBILE.togglePauseSession()">' + (active.paused ? "Lanjut" : "Jeda") + '</button>' : '') +
            '<button type="button" class="m-btn m-btn-sm" style="background:' + (active ? "#FEE2E2;color:#B91C1C;border-color:#FCA5A5;" : "#B90019;color:#FFF;border-color:#B90019;") + '" onclick="' + (active ? "window.SPT_MOBILE.openFinishSession()" : "window.SPT_MOBILE.openActivityPicker()") + '">' + (active ? "Akhiri" : "Mulai") + '</button>' +
          '</div>' +
        '</div>' +
        (active ? '<div style="font-size:11px;color:#009B86;font-weight:600;margin-top:4px;">' + fmt(active.km) + ' km · ' + active.minutes + ' menit · ' + (active.blocks || []).length + ' blok · ' + (active.findingsCount || 0) + ' tagging</div>' : '') +
      '</div>' +
      '<div class="m-map-wrap">' +
        '<div id="mobileLeafletMap"></div>' +
        '<div class="m-map-controls">' +
          '<button type="button" class="m-map-fab" onclick="window.SPT_MOBILE.centerOnGps()">⌖ GPS</button>' +
          '<button type="button" class="m-map-fab ' + (M.showAllTagging ? "active" : "") + '" onclick="window.SPT_MOBILE.toggleAllTagging()">' + (M.showAllTagging ? "✓ Semua Tagging" : "Semua Tagging") + '</button>' +
          '<button type="button" class="m-map-fab ' + (M.showTrackLayer !== false ? "active" : "") + '" onclick="window.SPT_MOBILE.toggleTrackLayer()">' + (M.showTrackLayer !== false ? "✓ Jejak Tracking" : "Jejak Tracking") + '</button>' +
          (M.showAllTagging ? '' : '<button type="button" class="m-map-fab" onclick="window.SPT_MOBILE.toggleCompletedTags()">' + (M.showCompletedTags ? "Sembunyikan Selesai" : "Tampilkan Selesai") + '</button>') +
        '</div>' +
      '</div>' +
      '<div class="m-sheet">' +
        '<div class="m-row m-between">' +
          '<div>' +
            '<small style="color:#64748B;font-size:11px;">Deteksi Poligon Real + Simulasi GPS Demo</small>' +
            '<h2 style="margin:2px 0;font-size:17px;">' + (detectedBlk ? ("Blok " + detectedBlk.blok + " · " + detectedBlk.divisi) : "Di Luar Blok Terdaftar") + '</h2>' +
          '</div>' +
          '<span class="m-pill ' + ((M.simGpsAcc > 10 || M.simGpsAgeSec > 15) ? "warn" : "") + '">GPS ±' + M.simGpsAcc + ' m</span>' +
        '</div>' +
        '<div class="m-grid-2" style="margin:10px 0;">' +
          '<select class="m-select" style="font-size:12px;padding:7px;" onchange="window.SPT_MOBILE.setSimBlock(this.value)">' +
            authBlocks.slice(0, 20).map(function (b) {
              return '<option value="' + b.compositeKey + '" ' + (M.simBlockKey === b.compositeKey ? "selected" : "") + '>' + b.blok + ' (' + b.divisi + ')</option>';
            }).join("") +
            '<option value="OUTSIDE" ' + (M.simBlockKey === "OUTSIDE" ? "selected" : "") + '>Luar Blok (Simulasi)</option>' +
          '</select>' +
          '<select class="m-select" style="font-size:12px;padding:7px;" onchange="window.SPT_MOBILE.setSimGps(this.value)">' +
            '<option value="good" ' + (M.simGpsAcc <= 10 && M.simGpsAgeSec <= 15 ? "selected" : "") + '>GPS Baik (±4 m, 2 dtk)</option>' +
            '<option value="low" ' + (M.simGpsAcc > 10 ? "selected" : "") + '>GPS Lemah (±35 m)</option>' +
            '<option value="stale" ' + (M.simGpsAgeSec > 15 ? "selected" : "") + '>GPS Stale (25 dtk)</option>' +
          '</select>' +
        '</div>' +
        '<button type="button" class="m-btn m-btn-primary" ' + (elig.ok ? "" : "disabled") + ' onclick="window.SPT_MOBILE.openAddTaggingModal()">＋ Tambah Tagging</button>' +
        (elig.ok ? "" : '<div style="font-size:11.5px;color:#B91C1C;margin-top:6px;font-weight:600;">' + esc(elig.reason) + '</div>') +
        '<button type="button" class="m-btn" style="width:100%;margin-top:8px;" ' + (active && !active.paused && detectedBlk && isBlockAuthorized(detectedBlk) && M.simGpsAcc <= 10 && active.activity !== "Review / Monitoring" ? "" : "disabled") + ' onclick="window.SPT_MOBILE.simulateWalk()">Simulasi Berjalan +0,4 km</button>' +
        '<div class="m-card" style="margin-top:12px;">' +
          '<div class="m-row m-between" style="margin-bottom:6px;"><h3 style="margin:0;font-size:14px;">Visualisasi Masalah Ditag (' + (M.showAllTagging ? "Semua TNKE" : (M.role === "Estate Manager" ? "Semua TNKE" : M.assignedDivision)) + ')</h3><strong style="font-size:12px;color:#B90019;">' + visibleProblems.length + ' masalah</strong></div>' +
          '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px;">' +
            '<div class="m-metric" style="padding:6px;text-align:center;"><small>Belum AP</small><strong style="color:#DC2626;font-size:14px;">' + cntNoAp + '</strong></div>' +
            '<div class="m-metric" style="padding:6px;text-align:center;"><small>Jadwal</small><strong style="color:#D97706;font-size:14px;">' + cntSched + '</strong></div>' +
            '<div class="m-metric" style="padding:6px;text-align:center;"><small>Proses</small><strong style="color:#2563EB;font-size:14px;">' + cntProg + '</strong></div>' +
            '<div class="m-metric" style="padding:6px;text-align:center;"><small>Selesai</small><strong style="color:#059669;font-size:14px;">' + cntDone + '</strong></div>' +
          '</div>' +
          topCatEntries.map(function (c) {
            var w = Math.round((c.count / maxCatCnt) * 100);
            return '<div style="margin-top:5px;">' +
              '<div class="m-row m-between" style="font-size:11px;"><span>' + esc(c.name) + '</span><strong>' + c.count + '</strong></div>' +
              '<div class="m-track" style="height:5px;margin:2px 0;"><i style="width:' + w + '%;background:#B90019;"></i></div>' +
            '</div>';
          }).join("") +
          '<div style="font-size:10.5px;color:#64748B;margin-top:6px;">Titik lapangan QGIS tampil: ' + qgisCount + ' titik</div>' +
        '</div>' +
        '<div class="m-card" style="margin-top:10px;">' +
          '<div class="m-row m-between" style="margin-bottom:6px;"><h3 style="margin:0;font-size:14px;">Daftar Tagging (' + visibleProblems.length + ')</h3><span style="font-size:11px;color:#64748B;">Tap untuk detail</span></div>' +
          visibleProblems.slice(0, 12).map(function (p) {
            var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
            var st = !ap ? "Belum ada Action Plan" : (ap.stage === "completed" ? "Selesai" : (ap.stage === "scheduled" ? "Dijadwalkan" : "Dikerjakan"));
            return '<div class="m-list-item m-row m-between" style="cursor:pointer;" onclick="window.SPT_MOBILE.openProblemModal(\'' + p.id + '\')">' +
              '<div><strong>' + esc(p.categoryName) + '</strong><br/><small style="color:#64748B;">' + esc(p.id) + ' · ' + esc(p.block) + ' · ' + fmt(p.volume, 1) + ' ' + esc(p.unit) + ' · ' + st + '</small></div>' +
              '<span style="color:#64748B;font-weight:700;">&rsaquo;</span>' +
            '</div>';
          }).join("") +
        '</div>' +
      '</div>';
  }

  function initOrUpdateLeafletMap() {
    var el = document.getElementById("mobileLeafletMap");
    if (!el || typeof L === "undefined") return;

    if (!leafletMap || leafletMap.getContainer() !== el) {
      var prevCenter = [M.simLat, M.simLng];
      var prevZoom = M.showAllTagging ? 13 : 15;
      if (leafletMap) {
        try {
          var c = leafletMap.getCenter();
          prevCenter = [c.lat, c.lng];
          prevZoom = leafletMap.getZoom();
          leafletMap.remove();
        } catch (e) {}
      }
      leafletMap = L.map(el, { zoomControl: false, attributionControl: false }).setView(prevCenter, prevZoom);
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: "Tiles &copy; Esri"
      }).addTo(leafletMap);
      geoLayerGroup = L.layerGroup().addTo(leafletMap);
      trackLayerGroup = L.layerGroup().addTo(leafletMap);
      markerLayerGroup = L.layerGroup().addTo(leafletMap);
      gpsAccCircle = null;
      gpsMarker = null;
    } else {
      setTimeout(function () { leafletMap.invalidateSize(); }, 50);
    }

    geoLayerGroup.clearLayers();
    Object.keys(geoIdx.blockPolys).forEach(function (k) {
      var item = geoIdx.blockPolys[k];
      var auth = isBlockAuthorized(item.block);
      if (!auth && !M.showAllTagging) return;
      var isCur = k === M.simBlockKey;
      var layer = L.geoJSON(item.feature, {
        style: {
          color: isCur ? "#38BDF8" : (auth ? "#FACC15" : "#94A3B8"),
          weight: isCur ? 3 : (auth ? 1.4 : 1),
          fillColor: isCur ? "#38BDF8" : (auth ? "#FDE047" : "#CBD5E1"),
          fillOpacity: isCur ? 0.24 : (auth ? 0.08 : 0.04)
        }
      });
      layer.bindTooltip(item.block.blok + " (" + item.block.divisi + ")", { direction: "center", className: "m-blk-tt" });
      layer.addTo(geoLayerGroup);
    });

    trackLayerGroup.clearLayers();
    if (M.showTrackLayer !== false) {
      allSessions().forEach(function (s) {
        if (M.activeSession && s.id === M.activeSession.id) return;
        if (s.track && s.track.length > 1) {
          var col = getActivityColor(s.activity);
          var line = L.polyline(s.track, { color: col, weight: 3.5, opacity: 0.92 });
          line.bindTooltip(s.activity + " · " + s.day + " (" + fmt(s.km) + " km)", { sticky: true });
          line.addTo(trackLayerGroup);
        }
      });
      if (M.activeSession && M.activeSession.track && M.activeSession.track.length > 1) {
        var activeLine = L.polyline(M.activeSession.track, { color: "#38BDF8", weight: 4.5, dashArray: "6 4" });
        activeLine.bindTooltip("Tracking Aktif: " + M.activeSession.activity + " (" + fmt(M.activeSession.km) + " km)", { sticky: true });
        activeLine.addTo(trackLayerGroup);
      }
    }

    markerLayerGroup.clearLayers();
    var qgisFeats = getQgisTagFeatures();
    var detectedBlk = getDetectedBlock();
    var qgisShown = M.showAllTagging
      ? qgisFeats
      : qgisFeats.filter(function (f) { return f.properties && f.properties.blok === (detectedBlk ? detectedBlk.blok : "F-59"); });
    qgisShown.forEach(function (f) {
      if (!f.geometry || !f.geometry.coordinates) return;
      var props = f.properties || {};
      var qmk = L.circleMarker([f.geometry.coordinates[1], f.geometry.coordinates[0]], {
        radius: 4,
        color: "#FFFFFF",
        weight: 1,
        fillColor: "#F97316",
        fillOpacity: 0.85
      });
      qmk.bindTooltip(
        "<strong>" + esc(props.problem_normalized || props.problem || "Tagging") + "</strong><br/>" +
        "Blok " + esc(props.blok || "-") + " · " + esc(props.date || "") + "<br/>" +
        "R:" + (props.ringan || 0) + " S:" + (props.sedang || 0) + " B:" + (props.berat || 0),
        { sticky: true }
      );
      qmk.addTo(markerLayerGroup);
    });

    var sel = getMapSelectors();
    if (sel) {
      var apById = {};
      sel.actionPlans.records.forEach(function (a) { apById[a.id] = a; });
      sel.problems.records.forEach(function (p) {
        var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
        var st = !ap ? "no_ap" : ap.stage;
        if (!M.showAllTagging && !M.showCompletedTags && st === "completed") return;
        var poly = geoIdx.blockPolys[p.blockKey];
        var ll = resolveProblemLatLng(p, poly);
        var mColor = st === "no_ap" ? "#DC2626" : (st === "scheduled" ? "#D97706" : (st === "in_progress" ? "#2563EB" : "#059669"));
        var mk = L.circleMarker(ll, { radius: 7.5, color: "#FFFFFF", weight: 2, fillColor: mColor, fillOpacity: 0.96 });
        mk.bindTooltip("<strong>" + esc(p.id) + " · " + esc(p.categoryName) + "</strong><br/>Blok " + esc(p.block) + " · " + fmt(p.volume, 1) + " " + esc(p.unit), { sticky: true });
        mk.on("click", function () { openProblemModal(p.id); });
        mk.addTo(markerLayerGroup);
      });
    }

    if (gpsAccCircle) leafletMap.removeLayer(gpsAccCircle);
    if (gpsMarker) leafletMap.removeLayer(gpsMarker);
    gpsAccCircle = L.circle([M.simLat, M.simLng], { radius: M.simGpsAcc, color: "#2563EB", fillOpacity: 0.15, weight: 1 }).addTo(leafletMap);
    gpsMarker = L.circleMarker([M.simLat, M.simLng], { radius: 7, color: "#FFFFFF", weight: 2, fillColor: "#2563EB", fillOpacity: 1 }).addTo(leafletMap);
  }

  function renderAktivitasPage() {
    var sessAll = allSessions();
    var endDt = new Date(SIM_DATE + "T12:00:00Z");
    var nDays = M.periodDays === 1 ? 1 : (M.periodDays === 7 ? 7 : 30);
    var dates = [];
    for (var i = 0; i < nDays; i++) {
      var d = new Date(endDt);
      d.setUTCDate(d.getUTCDate() - (nDays - 1) + i);
      dates.push(d.toISOString().slice(0, 10));
    }

    var filtered = M.periodDays === 999 ? sessAll : sessAll.filter(function (s) { return dates.indexOf(s.day) >= 0; });
    var dailyVals = dates.map(function (day) {
      var list = filtered.filter(function (s) { return s.day === day; });
      if (M.trendMetric === "Coverage") return unionCoverageHa(list);
      if (M.trendMetric === "Jarak") return sumField(list, "km");
      return sumField(list, "minutes");
    });

    var maxVal = Math.max.apply(null, [1].concat(dailyVals));
    var headline = M.trendMetric === "Coverage"
      ? fmt(unionCoverageHa(filtered)) + " ha"
      : (M.trendMetric === "Jarak" ? fmt(sumField(filtered, "km")) + " km" : sumField(filtered, "minutes") + " menit");

    var barsHtml = dates.map(function (day, idx) {
      var v = dailyVals[idx];
      var hPct = Math.round((v / maxVal) * 78);
      var lbl = nDays <= 7 ? day.slice(-2) : (idx % 5 === 0 ? day.slice(-2) : "");
      return '<div class="m-bar-col" title="' + day + ': ' + fmt(v) + '">' +
        (nDays <= 7 ? ('<span>' + fmt(v, 1) + '</span>') : "") +
        '<i style="height:' + hPct + '%;"></i>' +
        '<span>' + lbl + '</span>' +
      '</div>';
    }).join("");

    var actBreakdown = ACTIVITIES.map(function (act) {
      var list = filtered.filter(function (s) { return s.activity === act; });
      return '<div class="m-list-item m-row m-between">' +
        '<div><strong>' + esc(act) + '</strong><br/><small style="color:#64748B;">' + list.length + ' sesi · ' + fmt(sumField(list, "km")) + ' km · ' + sumField(list, "minutes") + ' mnt</small></div>' +
        '<strong>' + fmt(unionCoverageHa(list)) + ' ha</strong>' +
      '</div>';
    }).join("");

    var histHtml = filtered.slice().sort(function (a, b) { return b.day.localeCompare(a.day); }).map(function (s) {
      return '<div class="m-list-item m-row m-between" style="cursor:pointer;" onclick="window.SPT_MOBILE.openSessionDetail(\'' + s.id + '\')">' +
        '<div><strong>' + esc(s.activity) + '</strong><br/><small style="color:#64748B;">' + s.day + ' · ' + fmt(s.km) + ' km · ' + fmt(unionCoverageHa([s])) + ' ha · ' + s.minutes + ' mnt</small></div>' +
        '<span style="color:#64748B;font-weight:700;">&rsaquo;</span>' +
      '</div>';
    }).join("") || '<p style="color:#64748B;font-size:12px;">Belum ada riwayat sesi pada periode ini.</p>';

    return '' +
      '<h2 style="margin:0 0 10px;font-size:18px;">Tren Aktivitas Saya</h2>' +
      '<div class="m-segments">' +
        [[1, "Hari ini"], [7, "7 hari"], [30, "30 hari"], [999, "Siklus"]].map(function (p) {
          return '<button type="button" class="' + (M.periodDays === p[0] ? "active" : "") + '" onclick="window.SPT_MOBILE.setPeriod(' + p[0] + ')">' + p[1] + '</button>';
        }).join("") +
      '</div>' +
      '<div class="m-segments">' +
        ["Coverage", "Jarak", "Durasi"].map(function (k) {
          return '<button type="button" class="' + (M.trendMetric === k ? "active" : "") + '" onclick="window.SPT_MOBILE.setMetric(\'' + k + '\')">' + k + '</button>';
        }).join("") +
      '</div>' +
      '<div class="m-card">' +
        '<small style="color:#64748B;">' + (M.trendMetric === "Coverage" ? "Cakupan Unik Periode (Spatial Union)" : "Total " + M.trendMetric) + ' · ' + filtered.length + ' sesi</small>' +
        '<div style="font-size:30px;font-weight:800;margin:4px 0;color:#0F172A;">' + headline + '</div>' +
        '<div class="m-chart">' + barsHtml + '</div>' +
        '<div style="font-size:11px;color:#64748B;margin-top:8px;">' + (M.trendMetric === "Coverage" ? "Total periode dihitung menggunakan union spasial (bukan penjumlahan bar harian)." : "Total akumulasi dari sesi observasi valid.") + '</div>' +
      '</div>' +
      '<div class="m-card"><h3 style="margin:0 0 4px;font-size:14px;">Distribusi per Jenis Kegiatan</h3>' + actBreakdown + '</div>' +
      '<div class="m-card"><h3 style="margin:0 0 4px;font-size:14px;">Riwayat Sesi</h3>' + histHtml + '</div>';
  }

  function renderProfilPage() {
    var pCnt = pendingCount();
    return '' +
      '<div class="m-card">' +
        '<h2 style="margin:0 0 8px;font-size:17px;">Profil &amp; Otorisasi (Demo)</h2>' +
        '<label class="m-label">Role Simulasi</label>' +
        '<select class="m-select" onchange="window.SPT_MOBILE.changeRole(this.value)">' +
          ["Asisten", "Askep", "Estate Manager"].map(function (r) {
            return '<option value="' + r + '" ' + (M.role === r ? "selected" : "") + '>' + r + '</option>';
          }).join("") +
        '</select>' +
        '<label class="m-label">Divisi Terotorisasi</label>' +
        '<select class="m-select" ' + (M.role === "Estate Manager" ? "disabled" : "") + ' onchange="window.SPT_MOBILE.changeDivision(this.value)">' +
          ["DIVISI 1", "DIVISI 2", "DIVISI 3", "DIVISI 5", "DIVISI 6"].map(function (d) {
            return '<option value="' + d + '" ' + (M.assignedDivision === d ? "selected" : "") + '>' + d + '</option>';
          }).join("") +
        '</select>' +
        '<div style="font-size:11px;color:#64748B;margin-top:8px;">Penggantian role hanya untuk demo, bukan autentikasi produksi.</div>' +
      '</div>' +
      '<div class="m-card">' +
        '<h3 style="margin:0 0 6px;font-size:14px;">Status Offline &amp; Antrean Sinkronisasi</h3>' +
        '<div class="m-list-item m-row m-between"><span>Status Koneksi</span><span class="m-pill ' + (M.offline ? "warn" : "") + '">' + (M.offline ? "Offline (Simulasi)" : "Online (Demo)") + '</span></div>' +
        '<div class="m-list-item m-row m-between"><span>Antrean Pending</span><strong>' + pCnt + ' operasi</strong></div>' +
        '<div class="m-grid-2" style="margin-top:10px;">' +
          '<button type="button" class="m-btn" onclick="window.SPT_MOBILE.toggleOffline()">' + (M.offline ? "Ubah ke Online" : "Simulasi Offline") + '</button>' +
          '<button type="button" class="m-btn m-btn-blue" ' + (M.offline ? "disabled" : "") + ' onclick="window.SPT_MOBILE.syncQueue()">Sinkronkan (' + pCnt + ')</button>' +
        '</div>' +
        '<div style="font-size:11px;color:#64748B;margin-top:8px;">Data tersimpan lokal &amp; tersinkron ke Dashboard Desktop pada origin yang sama (<code>SPT_SHARED_TX_V1</code>).</div>' +
      '</div>' +
      '<div class="m-card">' +
        '<h3 style="margin:0 0 6px;font-size:14px;">Audit Trail Terbaru</h3>' +
        (M.audit.slice(-6).reverse().map(function (a) {
          return '<div class="m-list-item" style="font-size:11.5px;"><strong>' + esc(a.event) + '</strong> · <span style="color:#64748B;">' + esc(a.id) + ' (' + esc(a.role) + ')</span></div>';
        }).join("") || '<p style="color:#64748B;font-size:12px;">Belum ada aktivitas tercatat.</p>') +
      '</div>' +
      '<button type="button" class="m-btn m-btn-primary" onclick="window.SPT_MOBILE.resetDemo()">Reset Data Demo Mobile</button>';
  }

  function render() {
    renderHeader();
    renderNav();
    var main = document.getElementById("mobileMain");
    if (!main) return;
    if (M.activeTab === "Map") {
      main.innerHTML = renderMapPage();
      initOrUpdateLeafletMap();
    } else if (M.activeTab === "Aktivitas") {
      leafletMap = null;
      main.innerHTML = renderAktivitasPage();
    } else if (M.activeTab === "Profil") {
      leafletMap = null;
      main.innerHTML = renderProfilPage();
    } else {
      leafletMap = null;
      main.innerHTML = renderOverview();
    }
  }

  // =========================================================================
  // INTERACTIONS & MODALS
  // =========================================================================
  function openActivityPicker() {
    var list = ACTIVITIES.slice();
    if (M.role !== "Asisten") list.push("Review / Monitoring");
    openModal("Pilih Jenis Kegiatan",
      '<p style="font-size:12px;color:#64748B;margin:0 0 10px;">Pilih kegiatan observasi sebelum merekam tracking di peta.</p>' +
      list.map(function (act) {
        return '<button type="button" class="m-activity-btn" onclick="window.SPT_MOBILE.startSession(\'' + esc(act) + '\')"><span>' + esc(act) + '</span><span>&rsaquo;</span></button>';
      }).join("")
    );
  }

  function startSession(activity) {
    if (M.activeSession) {
      toast("Akhiri sesi aktif terlebih dahulu.");
      return;
    }
    M.activeSession = {
      id: "SES-" + Date.now(),
      day: SIM_DATE,
      activity: activity,
      user: M.userName,
      division: M.assignedDivision,
      km: 0,
      minutes: 0,
      paused: false,
      blocks: [],
      cells: [],
      track: [[M.simLat, M.simLng]],
      findingsCount: 0
    };
    enqueueOp("SESSION_START", M.activeSession.id, "Mulai sesi " + activity);
    closeModal();
    setTab("Map");
  }

  function togglePauseSession() {
    if (!M.activeSession) return;
    M.activeSession.paused = !M.activeSession.paused;
    saveState();
    render();
  }

  function openFinishSession() {
    var a = M.activeSession;
    if (!a) return;
    openModal("Ringkasan Kegiatan",
      '<div class="m-grid-2" style="margin-bottom:12px;">' +
        '<div class="m-metric"><small>Jarak</small><strong>' + fmt(a.km) + ' km</strong></div>' +
        '<div class="m-metric"><small>Durasi</small><strong>' + a.minutes + ' mnt</strong></div>' +
        '<div class="m-metric"><small>Coverage Unik</small><strong>' + fmt(unionCoverageHa([a])) + ' ha</strong></div>' +
        '<div class="m-metric"><small>Temuan Baru</small><strong>' + (a.findingsCount || 0) + ' tag</strong></div>' +
      '</div>' +
      '<button type="button" class="m-btn m-btn-primary" onclick="window.SPT_MOBILE.endSession()">Selesaikan &amp; Simpan Sesi</button>'
    );
  }

  function endSession() {
    if (!M.activeSession) return;
    var a = M.activeSession;
    M.sessions.push(a);
    M.activeSession = null;
    enqueueOp("SESSION_END", a.id, "Selesai sesi " + a.activity);
    closeModal();
    setTab("Overview");
  }

  function simulateWalk() {
    var a = M.activeSession;
    var blk = getDetectedBlock();
    if (!a || a.paused || !blk || !isBlockAuthorized(blk) || M.simGpsAcc > 10) return;
    a.km = +(a.km + 0.4).toFixed(1);
    a.minutes += 9;
    if (a.blocks.indexOf(blk.compositeKey) === -1) a.blocks.push(blk.compositeKey);
    var offset = Math.min(150, Math.round(a.km * 14));
    var newCells = cellsRange(blk.compositeKey, offset, offset + 18);
    var existing = {};
    a.cells.forEach(function (c) { existing[c] = true; });
    newCells.forEach(function (c) { if (!existing[c]) a.cells.push(c); });
    M.simLat = +(M.simLat + 0.00045).toFixed(6);
    M.simLng = +(M.simLng + 0.00035).toFixed(6);
    a.track = a.track || [];
    a.track.push([M.simLat, M.simLng]);
    saveState();
    render();
  }

  function setSimBlock(key) {
    M.simBlockKey = key;
    if (key === "OUTSIDE") {
      M.simLat = -2.24;
      M.simLng = 111.71;
    } else if (geoIdx.blockPolys[key]) {
      var c = geoIdx.blockPolys[key].centroid;
      M.simLat = c[0];
      M.simLng = c[1];
    }
    saveState();
    render();
    if (leafletMap) leafletMap.setView([M.simLat, M.simLng], 15);
  }

  function setSimGps(mode) {
    if (mode === "good") { M.simGpsAcc = 4; M.simGpsAgeSec = 2; }
    else if (mode === "low") { M.simGpsAcc = 35; M.simGpsAgeSec = 3; }
    else { M.simGpsAcc = 6; M.simGpsAgeSec = 25; }
    saveState();
    render();
  }

  function openAddTaggingModal() {
    var elig = checkTaggingEligibility();
    if (!elig.ok) { toast(elig.reason); return; }
    var cats = window.SPT_SELECTORS.getMasterCategories();
    draftPhotoData = "";
    openModal("Tambah Problem Tagging",
      '<div style="background:#E6F6F3;padding:9px 11px;border-radius:9px;font-size:12px;margin-bottom:10px;">' +
        'Lokasi valid: <strong>' + esc(elig.block.compositeKey) + '</strong> · GPS ±' + M.simGpsAcc + ' m<br/>' +
        '<small>Kegiatan: ' + esc(M.activeSession.activity) + '</small>' +
      '</div>' +
      '<label class="m-label">Kategori Masalah (16 Kategori Resmi SPT)</label>' +
      '<select id="mTagCat" class="m-select" onchange="window.SPT_MOBILE.updateTagSeverityFields()">' +
        cats.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + ' (' + c.unit + ')</option>'; }).join("") +
      '</select>' +
      '<div id="mTagMetaInfo" style="font-size:11px;color:#64748B;margin-top:4px;"></div>' +
      '<div id="mTagSevFields"></div>' +
      '<label class="m-label">Foto Bukti Lapangan</label>' +
      '<input type="file" accept="image/*" capture="environment" class="m-input" onchange="window.SPT_MOBILE.handlePhotoUpload(this)" />' +
      '<div style="margin-top:6px;"><button type="button" class="m-btn m-btn-sm" onclick="window.SPT_MOBILE.useDemoSamplePhoto()">Gunakan Sampel Foto Lapangan</button></div>' +
      '<div id="mTagPhotoPreview" class="m-photo-box" style="margin-top:8px;">Belum ada foto dipilih</div>' +
      '<label class="m-label">Catatan Lapangan</label>' +
      '<textarea id="mTagNote" class="m-textarea" rows="2" placeholder="Keterangan lokasi baris / ancak..."></textarea>' +
      '<div style="margin-top:12px;"><button type="button" class="m-btn m-btn-primary" onclick="window.SPT_MOBILE.saveNewTagging()">Simpan Tagging</button></div>'
    );
    updateTagSeverityFields();
  }

  function updateTagSeverityFields() {
    var catId = document.getElementById("mTagCat").value;
    var cats = window.SPT_SELECTORS.getMasterCategories();
    var cat = cats.find(function (c) { return c.id === catId; }) || cats[0];
    var step = (cat.unit === "Pkk" || cat.unit === "Unit") ? "1" : "0.1";
    var metaEl = document.getElementById("mTagMetaInfo");
    if (metaEl) {
      metaEl.textContent = "Timeframe: " + cat.timeframe + " · Sensitivitas: " + cat.sensitivity + " · Satuan: " + cat.unit + " (threshold numerik R/S/B menunggu konfirmasi SOP).";
    }
    var sevEl = document.getElementById("mTagSevFields");
    if (sevEl) {
      sevEl.innerHTML =
        '<label class="m-label">Volume per Tingkat Keparahan (Wajib)</label>' +
        '<div class="m-sev-row"><span style="color:#B45309;font-weight:700;">Ringan</span><input id="mSevR" type="number" min="0" step="' + step + '" value="0" class="m-input" oninput="window.SPT_MOBILE.recalcTagTotal()" /><span>' + cat.unit + '</span></div>' +
        '<div class="m-sev-row"><span style="color:#C2410C;font-weight:700;">Sedang</span><input id="mSevS" type="number" min="0" step="' + step + '" value="0" class="m-input" oninput="window.SPT_MOBILE.recalcTagTotal()" /><span>' + cat.unit + '</span></div>' +
        '<div class="m-sev-row"><span style="color:#B91C1C;font-weight:700;">Berat</span><input id="mSevB" type="number" min="0" step="' + step + '" value="0" class="m-input" oninput="window.SPT_MOBILE.recalcTagTotal()" /><span>' + cat.unit + '</span></div>' +
        '<div class="m-row m-between" style="padding:8px 10px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;margin-top:6px;">' +
          '<strong>Total Volume (Otomatis)</strong><strong id="mSevTotal">0 ' + cat.unit + '</strong>' +
        '</div>';
    }
  }

  function recalcTagTotal() {
    var catId = document.getElementById("mTagCat").value;
    var cat = window.SPT_SELECTORS.getMasterCategories().find(function (c) { return c.id === catId; });
    var r = Number(document.getElementById("mSevR").value) || 0;
    var s = Number(document.getElementById("mSevS").value) || 0;
    var b = Number(document.getElementById("mSevB").value) || 0;
    var el = document.getElementById("mSevTotal");
    if (el && cat) el.textContent = fmt(r + s + b, cat.unit === "Ha" ? 1 : 0) + " " + cat.unit;
  }

  function handlePhotoUpload(input) {
    var f = input.files && input.files[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
      toast("Ukuran foto maksimal 2 MB untuk prototype.");
      input.value = "";
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      draftPhotoData = reader.result;
      var prev = document.getElementById("mTagPhotoPreview");
      if (prev) prev.innerHTML = '<img src="' + draftPhotoData + '" alt="Preview Foto" />';
    };
    reader.readAsDataURL(f);
  }

  function useDemoSamplePhoto() {
    var catEl = document.getElementById("mTagCat");
    var catName = catEl ? catEl.options[catEl.selectedIndex].text.toLowerCase() : "";
    var file = "gawangan semak.jpg";
    if (catName.indexOf("pasar pikul") >= 0) file = "pasar pikul semak.jpg";
    else if (catName.indexOf("underpruning") >= 0) file = "under pruning.jpg";
    else if (catName.indexOf("titi panen") >= 0) file = "titi panen rusak.jpg";
    else if (catName.indexOf("piringan") >= 0) file = "piringan semak.jpg";
    else if (catName.indexOf("tph") >= 0) file = "TPH bermasalah.jpg";
    else if (catName.indexOf("defisiensi") >= 0) file = "defisiensi hara Mg.jpg";
    draftPhotoData = encodeURI("../foto/" + file);
    var prev = document.getElementById("mTagPhotoPreview");
    if (prev) prev.innerHTML = '<img src="' + draftPhotoData + '" alt="' + file + '" /><small style="display:block;margin-top:4px;">Sampel: ' + file + '</small>';
  }

  function saveNewTagging() {
    var elig = checkTaggingEligibility();
    if (!elig.ok) { toast(elig.reason); return; }
    var catId = document.getElementById("mTagCat").value;
    var r = Number(document.getElementById("mSevR").value);
    var s = Number(document.getElementById("mSevS").value);
    var b = Number(document.getElementById("mSevB").value);
    var note = document.getElementById("mTagNote").value.trim();
    if (!draftPhotoData) { toast("Pilih foto bukti lapangan terlebih dahulu."); return; }

    try {
      var prob = window.SPT_SELECTORS.addProblemFromMobile({
        blockKey: elig.block.compositeKey,
        categoryId: catId,
        severityVolumes: { ringan: r, sedang: s, berat: b },
        note: note || ("Temuan mobile pada " + elig.block.blok),
        reporter: M.userName + " (" + M.role + ")",
        sessionId: M.activeSession.id,
        activity: M.activeSession.activity,
        lat: M.simLat,
        lng: M.simLng,
        gpsAccuracy: M.simGpsAcc,
        photo: draftPhotoData,
        syncStatus: M.offline ? "pending" : "synced"
      });
      M.activeSession.findingsCount = (M.activeSession.findingsCount || 0) + 1;
      enqueueOp("ADD_PROBLEM", prob.id, "Tambah tagging " + prob.categoryName + " (" + elig.block.blok + ")");
      closeModal();
      render();
      openProblemModal(prob.id);
    } catch (err) {
      toast(err.message);
    }
  }

  function openProblemModal(probId) {
    var sel = getScopedSelectors();
    if (!sel) return;
    var p = sel.problems.records.find(function (x) { return x.id === probId; });
    if (!p) return;
    var ap = p.actionPlanId ? sel.actionPlans.records.find(function (a) { return a.id === p.actionPlanId; }) : null;
    var sv = p.severityVolumes;
    var sevHtml = sv
      ? ('<div class="m-card" style="background:#F8FAFC;margin-top:10px;">' +
          '<div class="m-list-item m-row m-between"><span>Ringan</span><strong>' + fmt(sv.ringan, p.unit === "Ha" ? 1 : 0) + ' ' + p.unit + '</strong></div>' +
          '<div class="m-list-item m-row m-between"><span>Sedang</span><strong>' + fmt(sv.sedang, p.unit === "Ha" ? 1 : 0) + ' ' + p.unit + '</strong></div>' +
          '<div class="m-list-item m-row m-between"><span>Berat</span><strong>' + fmt(sv.berat, p.unit === "Ha" ? 1 : 0) + ' ' + p.unit + '</strong></div>' +
          '<div class="m-list-item m-row m-between"><strong>Total Volume</strong><strong>' + fmt(p.volume, 1) + ' ' + p.unit + '</strong></div>' +
        '</div>')
      : ('<div class="m-card" style="background:#F8FAFC;margin-top:10px;">' +
          '<div class="m-row m-between"><strong>Total Volume (Legacy)</strong><strong>' + fmt(p.volume, 1) + ' ' + p.unit + '</strong></div>' +
          '<small style="color:#64748B;">Rincian Ringan/Sedang/Berat belum tersedia pada data historis ini.</small>' +
        '</div>');

    var av = p.askepTaggingVerification;
    var verifHtml = av
      ? ('<div class="m-card" style="border-left:4px solid ' + (av.status === "Perlu Perbaikan" ? "#DC2626" : "#16A34A") + ';">' +
          '<div class="m-row m-between"><strong>' + esc(av.verifiedBy) + '</strong><span class="m-pill ' + (av.status === "Perlu Perbaikan" ? "danger" : "") + '">' + esc(av.status) + '</span></div>' +
          '<div style="font-size:11.5px;color:#475569;margin-top:4px;">' + esc(av.comment) + '</div>' +
        '</div>')
      : '<div style="font-size:11.5px;color:#64748B;margin-bottom:10px;">Belum ada review Askep / EM (opsional).</div>';

    var supervisorControls = (M.role !== "Asisten")
      ? ('<div class="m-card" style="background:#F8FAFC;">' +
          '<label class="m-label" style="margin-top:0;">Review Supervisor (' + esc(M.role) + ')</label>' +
          '<textarea id="mSupReviewNote" class="m-textarea" rows="2" placeholder="Alasan / catatan koreksi..."></textarea>' +
          '<div class="m-grid-2" style="margin-top:8px;">' +
            '<button type="button" class="m-btn m-btn-sm" style="background:#DCFCE7;color:#15803D;" onclick="window.SPT_MOBILE.submitReview(\'' + p.id + '\', \'Terverifikasi\')">✓ Sesuai</button>' +
            '<button type="button" class="m-btn m-btn-sm" style="background:#FEE2E2;color:#B91C1C;" onclick="window.SPT_MOBILE.submitReview(\'' + p.id + '\', \'Perlu Perbaikan\')">! Perlu Koreksi</button>' +
          '</div>' +
        '</div>')
      : "";

    var apHtml = ap
      ? ('<div class="m-card" style="border-left:4px solid #2563EB;">' +
          '<div class="m-row m-between"><strong>' + esc(ap.id) + ' — ' + esc(ap.action) + '</strong><span class="m-pill info">' + (ap.stage === "completed" ? "Selesai" : (ap.stage === "scheduled" ? "Dijadwalkan" : "Dikerjakan")) + '</span></div>' +
          '<div style="font-size:12px;margin-top:6px;">' + fmt(ap.actualVolume, 1) + ' / ' + fmt(ap.targetVolume, 1) + ' ' + esc(ap.unit) + ' (' + ap.progress + '%)</div>' +
          '<div class="m-track"><i style="width:' + ap.progress + '%;background:#2563EB;"></i></div>' +
          '<small style="color:#64748B;">PIC: ' + esc(ap.pic) + ' · Deadline: ' + esc(ap.targetDate) + '</small>' +
        '</div>')
      : "";

    var asistenActions = (M.role === "Asisten")
      ? ('<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">' +
          '<button type="button" class="m-btn m-btn-blue" onclick="window.SPT_MOBILE.openPlanModal(\'' + p.id + '\')">' + (ap ? "Edit Action Plan" : "＋ Buat Action Plan (1:1)") + '</button>' +
          (ap && ap.stage !== "completed" ? '<button type="button" class="m-btn" onclick="window.SPT_MOBILE.openRealizationModal(\'' + ap.id + '\', \'' + p.id + '\')">Update Realisasi Lapangan</button>' : "") +
        '</div>')
      : "";

    openModal(p.categoryName,
      '<div style="font-size:12px;color:#64748B;">' + esc(p.id) + ' · ' + esc(p.blockKey) + ' · ' + esc(p.identifiedDate) + '</div>' +
      sevHtml +
      (p.photo ? '<div class="m-photo-box" style="margin-bottom:10px;"><img src="' + p.photo + '" alt="Foto Temuan"/></div>' : "") +
      '<p style="font-size:12.5px;margin:8px 0 10px;">' + esc(p.note) + '</p>' +
      verifHtml +
      supervisorControls +
      apHtml +
      asistenActions
    );
  }

  function submitReview(probId, status) {
    if (M.role === "Asisten") return;
    var note = document.getElementById("mSupReviewNote").value.trim();
    if (!note) { toast("Isi catatan review terlebih dahulu."); return; }
    window.SPT_SELECTORS.verifyProblemByAskep(probId, status, note, null, M.role);
    enqueueOp("REVIEW_PROBLEM", probId, "Review " + M.role + ": " + status);
    openProblemModal(probId);
  }

  function openPlanModal(probId) {
    if (M.role !== "Asisten") return;
    var sel = getScopedSelectors();
    var p = sel.problems.records.find(function (x) { return x.id === probId; });
    var ap = p && p.actionPlanId ? sel.actionPlans.records.find(function (a) { return a.id === p.actionPlanId; }) : null;
    if (!p) return;
    openModal(ap ? "Edit Action Plan" : "Buat Action Plan",
      '<div style="background:#EFF6FF;padding:8px 10px;border-radius:8px;font-size:12px;margin-bottom:8px;">' + esc(p.blockKey) + ' · ' + esc(p.categoryName) + '</div>' +
      '<label class="m-label">Tindakan</label><input id="mApAction" class="m-input" value="' + esc(ap ? ap.action : ("Tindak Lanjut " + p.categoryName)) + '" />' +
      '<div class="m-grid-2">' +
        '<div><label class="m-label">Target Volume Kerja</label><input id="mApTarget" type="number" step="0.1" class="m-input" value="' + (ap ? ap.targetVolume : p.volume) + '" /></div>' +
        '<div><label class="m-label">Satuan Kerja</label><input id="mApUnit" class="m-input" value="' + esc(ap ? ap.unit : p.unit) + '" /></div>' +
      '</div>' +
      '<label class="m-label">PIC</label><input id="mApPic" class="m-input" value="' + esc(ap ? ap.pic : ("Mandor Upkeep " + p.division)) + '" />' +
      '<label class="m-label">Deadline</label><input id="mApDue" type="date" class="m-input" value="' + (ap && ap.targetDate ? ap.targetDate : "2026-10-15") + '" />' +
      '<div style="margin-top:12px;"><button type="button" class="m-btn m-btn-primary" onclick="window.SPT_MOBILE.savePlan(\'' + probId + '\', \'' + (ap ? ap.id : "") + '\')">Simpan Action Plan</button></div>'
    );
  }

  function savePlan(probId, apId) {
    try {
      var payload = {
        mode: "edit_plan",
        action: document.getElementById("mApAction").value.trim(),
        targetVolume: Number(document.getElementById("mApTarget").value),
        unit: document.getElementById("mApUnit").value.trim(),
        pic: document.getElementById("mApPic").value.trim(),
        targetDate: document.getElementById("mApDue").value
      };
      if (!payload.action || !payload.unit || !payload.pic || !payload.targetDate) {
        toast("Lengkapi seluruh field Action Plan.");
        return;
      }
      var res = apId
        ? window.SPT_SELECTORS.updateActionPlanFromMobile(apId, payload)
        : window.SPT_SELECTORS.createActionPlanForProblem(probId, payload);
      enqueueOp(apId ? "EDIT_AP" : "CREATE_AP", res.id, (apId ? "Edit " : "Buat ") + res.id);
      render();
      openProblemModal(probId);
    } catch (err) {
      toast(err.message);
    }
  }

  function openRealizationModal(apId, probId) {
    var sel = getScopedSelectors();
    var ap = sel.actionPlans.records.find(function (a) { return a.id === apId; });
    if (!ap) return;
    draftPhotoData = "";
    openModal("Update Realisasi",
      '<div style="background:#F8FAFC;padding:9px 11px;border-radius:8px;font-size:12px;margin-bottom:8px;">' +
        '<strong>' + esc(ap.id) + ' · ' + esc(ap.block) + '</strong><br/>' +
        'Realisasi terkini: <strong>' + fmt(ap.actualVolume, 1) + ' / ' + fmt(ap.targetVolume, 1) + ' ' + esc(ap.unit) + '</strong>' +
      '</div>' +
      '<label class="m-label">Tambahan Volume Realisasi (' + esc(ap.unit) + ')</label>' +
      '<input id="mRealInc" type="number" min="0" step="0.1" value="0" class="m-input" />' +
      '<label class="m-label">Foto Bukti Pekerjaan</label>' +
      '<input type="file" accept="image/*" capture="environment" class="m-input" onchange="window.SPT_MOBILE.handlePhotoUpload(this)" />' +
      '<div style="margin-top:6px;"><button type="button" class="m-btn m-btn-sm" onclick="window.SPT_MOBILE.useDemoSamplePhoto()">Gunakan Sampel Foto</button></div>' +
      '<div id="mTagPhotoPreview" class="m-photo-box" style="margin-top:8px;">Belum ada foto</div>' +
      '<label style="display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12.5px;font-weight:600;">' +
        '<input id="mRealComplete" type="checkbox" style="width:auto;" /> Ajukan Selesai (Wajib 100%)' +
      '</label>' +
      '<div style="margin-top:12px;"><button type="button" class="m-btn m-btn-primary" onclick="window.SPT_MOBILE.saveRealization(\'' + apId + '\', \'' + probId + '\')">Simpan Realisasi</button></div>'
    );
  }

  function saveRealization(apId, probId) {
    var blk = getDetectedBlock();
    var sel = getScopedSelectors();
    var ap = sel.actionPlans.records.find(function (a) { return a.id === apId; });
    if (!ap) return;
    if (!blk || blk.compositeKey !== ap.blockKey || M.simGpsAcc > 10) {
      toast("Realisasi lapangan harus divalidasi di blok " + ap.block + " dengan GPS akurat (<=10 m).");
      return;
    }
    if (!draftPhotoData) { toast("Lampirkan foto bukti pekerjaan."); return; }
    try {
      var inc = Number(document.getElementById("mRealInc").value);
      var complete = document.getElementById("mRealComplete").checked;
      window.SPT_SELECTORS.updateActionPlanFromMobile(apId, {
        mode: "realization",
        incrementVolume: inc,
        complete: complete,
        actor: M.userName,
        evidence: draftPhotoData
      });
      enqueueOp("REALIZATION", apId, "Realisasi " + apId + " (+" + inc + " " + ap.unit + ")");
      render();
      openProblemModal(probId);
    } catch (err) {
      toast(err.message);
    }
  }

  function openSessionDetail(sessId) {
    var s = allSessions().find(function (x) { return x.id === sessId; });
    if (!s) return;
    openModal("Detail Sesi",
      '<div style="font-size:12px;color:#64748B;margin-bottom:10px;">' + s.id + ' · ' + s.day + '</div>' +
      '<div class="m-grid-2" style="margin-bottom:10px;">' +
        '<div class="m-metric"><small>Kegiatan</small><strong style="font-size:15px;">' + esc(s.activity) + '</strong></div>' +
        '<div class="m-metric"><small>Coverage Unik</small><strong>' + fmt(unionCoverageHa([s])) + ' ha</strong></div>' +
        '<div class="m-metric"><small>Jarak</small><strong>' + fmt(s.km) + ' km</strong></div>' +
        '<div class="m-metric"><small>Durasi</small><strong>' + s.minutes + ' mnt</strong></div>' +
      '</div>' +
      '<div style="font-size:12px;"><strong>Blok Dikunjungi:</strong> ' + ((s.blocks || []).join(", ") || "—") + '</div>'
    );
  }

  function changeRole(r) {
    if (M.activeSession) { toast("Akhiri sesi aktif sebelum mengganti role."); render(); return; }
    M.role = r;
    saveState();
    render();
  }

  function changeDivision(d) {
    if (M.activeSession) { toast("Akhiri sesi aktif sebelum mengganti divisi."); render(); return; }
    M.assignedDivision = d;
    var firstBlk = geoIdx.masterBlocks.find(function (b) { return b.divisi === d; });
    if (firstBlk) setSimBlock(firstBlk.compositeKey);
    saveState();
    render();
  }

  function toggleOffline() {
    M.offline = !M.offline;
    saveState();
    render();
  }

  function syncQueue() {
    if (M.offline) { toast("Tidak dapat sinkronisasi dalam mode Offline."); return; }
    var p = pendingCount();
    M.queue.forEach(function (q) { q.status = "synced"; });
    saveState();
    render();
    toast(p > 0 ? (p + " antrean berhasil disinkronkan ke store bersama.") : "Semua data sudah tersinkron.");
  }

  function resetDemo() {
    if (!confirm("Reset semua data demo mobile dan kembalikan baseline?")) return;
    if (window.SPT_SELECTORS && window.SPT_SELECTORS.resetSharedMobileDemo) {
      window.SPT_SELECTORS.resetSharedMobileDemo();
    }
    try { localStorage.removeItem(MOBILE_STATE_KEY); } catch (e) {}
    M = defaultMobileState();
    saveState();
    render();
    toast("Data demo direset ke baseline.");
  }

  window.SPT_MOBILE = {
    setTab: setTab,
    closeModal: closeModal,
    openActivityPicker: openActivityPicker,
    startSession: startSession,
    togglePauseSession: togglePauseSession,
    openFinishSession: openFinishSession,
    endSession: endSession,
    simulateWalk: simulateWalk,
    setSimBlock: setSimBlock,
    setSimGps: setSimGps,
    centerOnGps: function () { if (leafletMap) leafletMap.setView([M.simLat, M.simLng], 16); },
    toggleCompletedTags: function () { M.showCompletedTags = !M.showCompletedTags; saveState(); render(); },
    toggleAllTagging: function () { M.showAllTagging = !M.showAllTagging; saveState(); render(); },
    toggleTrackLayer: function () { M.showTrackLayer = !(M.showTrackLayer !== false); saveState(); render(); },
    openAddTaggingModal: openAddTaggingModal,
    updateTagSeverityFields: updateTagSeverityFields,
    recalcTagTotal: recalcTagTotal,
    handlePhotoUpload: handlePhotoUpload,
    useDemoSamplePhoto: useDemoSamplePhoto,
    saveNewTagging: saveNewTagging,
    openProblemModal: openProblemModal,
    submitReview: submitReview,
    openPlanModal: openPlanModal,
    savePlan: savePlan,
    openRealizationModal: openRealizationModal,
    saveRealization: saveRealization,
    openSessionDetail: openSessionDetail,
    setPeriod: function (d) { M.periodDays = d; saveState(); render(); },
    setMetric: function (k) { M.trendMetric = k; saveState(); render(); },
    changeRole: changeRole,
    changeDivision: changeDivision,
    toggleOffline: toggleOffline,
    syncQueue: syncQueue,
    resetDemo: resetDemo
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
