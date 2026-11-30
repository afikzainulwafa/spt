(function () {
  "use strict";

  var ptState = { page: 1, pageSize: 10, sortKey: "id", sortDir: 1 };
  var apState = { page: 1, pageSize: 10, sortKey: "id", sortDir: 1 };
  var prodUnit = "pct"; // 'pct' | 'yph_m' | 'yph_12'

  function fmt(n, d) {
    if (n == null || isNaN(n)) return "N/A";
    return Number(n).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function getGlobalFilters() {
    var est = document.getElementById("estateFilter");
    var div = document.getElementById("divisionFilter");
    var blk = document.getElementById("blockFilter");
    var per = document.getElementById("periodFilter");
    return {
      estate: est ? est.value : "TNKE",
      division: div ? div.value : "all",
      block: blk ? blk.value : "all",
      period: per ? per.value : "September 2026"
    };
  }

  function renderPagination(elId, page, pageSize, total, onPageFnName) {
    var wrap = document.getElementById(elId);
    if (!wrap) return;
    var totalPages = Math.max(1, Math.ceil(total / pageSize));
    var start = total === 0 ? 0 : (page - 1) * pageSize + 1;
    var end = Math.min(total, page * pageSize);
    wrap.innerHTML =
      '<span>Menampilkan <strong>' + start + '–' + end + '</strong> dari <strong>' + total + '</strong> data</span>' +
      '<div style="display:flex;gap:6px;align-items:center;">' +
        '<button type="button" class="btn-secondary" style="padding:3px 9px;font-size:11px;" ' + (page <= 1 ? 'disabled' : '') + ' onclick="window.SPT_APP.' + onPageFnName + '(' + (page - 1) + ')">&lsaquo; Prev</button>' +
        '<span>Hal ' + page + ' / ' + totalPages + '</span>' +
        '<button type="button" class="btn-secondary" style="padding:3px 9px;font-size:11px;" ' + (page >= totalPages ? 'disabled' : '') + ' onclick="window.SPT_APP.' + onPageFnName + '(' + (page + 1) + ')">Next &rsaquo;</button>' +
      '</div>';
  }

  // =========================================================================
  // 1. PROBLEM TAGGING — INVENTARIS MASALAH + DRAWER
  // =========================================================================
  function populateProblemCategorySelect() {
    var sel = document.getElementById("ptFilterCategory");
    if (!sel || !window.SPT_SELECTORS) return;
    if (sel.options.length > 1) return;
    window.SPT_SELECTORS.getMasterCategories().forEach(function (c) {
      var opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.name + " (" + c.unit + ")";
      sel.appendChild(opt);
    });
  }

  function renderProblemInventoryPage(pageArg) {
    if (!window.SPT_SELECTORS) return;
    populateProblemCategorySelect();
    if (typeof pageArg === "number") ptState.page = Math.max(1, pageArg);

    var f = getGlobalFilters();
    var data = window.SPT_SELECTORS.getDashboardSelectors(f);
    var pr = data.problems;

    var elTot = document.getElementById("ptKpiTotal");
    var elNoAp = document.getElementById("ptKpiNoAp");
    var elHand = document.getElementById("ptKpiHandling");
    var elComp = document.getElementById("ptKpiCompleted");
    var elBadge = document.getElementById("ptTabBadgeCount");
    if (elTot) elTot.textContent = pr.total;
    if (elNoAp) elNoAp.textContent = pr.withoutAp;
    if (elHand) elHand.textContent = pr.incompleteAp;
    if (elComp) elComp.textContent = pr.completedAp;
    if (elBadge) elBadge.textContent = pr.total;

    var apById = {};
    data.actionPlans.records.forEach(function (ap) { apById[ap.id] = ap; });

    var q = (document.getElementById("ptSearchInput") ? document.getElementById("ptSearchInput").value : "").toLowerCase().trim();
    var stFilter = document.getElementById("ptFilterStatus") ? document.getElementById("ptFilterStatus").value : "all";
    var catFilter = document.getElementById("ptFilterCategory") ? document.getElementById("ptFilterCategory").value : "all";
    var sevFilter = document.getElementById("ptFilterSensitivity") ? document.getElementById("ptFilterSensitivity").value : "all";

    var rows = pr.records.filter(function (p) {
      var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
      var apStateKey = !ap ? "no_ap" : (ap.stage === "completed" ? "completed" : "handling");
      if (stFilter !== "all" && apStateKey !== stFilter) return false;
      if (catFilter !== "all" && p.categoryId !== catFilter) return false;
      if (sevFilter !== "all" && p.severity !== sevFilter) return false;
      if (q) {
        var hay = (p.id + " " + p.division + " " + p.block + " " + p.categoryName).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    rows.sort(function (a, b) {
      var va = String(a[ptState.sortKey] || "");
      var vb = String(b[ptState.sortKey] || "");
      return va.localeCompare(vb) * ptState.sortDir;
    });

    var countBadge = document.getElementById("ptTableCountBadge");
    if (countBadge) countBadge.textContent = "Menampilkan " + rows.length + " temuan";

    var totalPages = Math.max(1, Math.ceil(rows.length / ptState.pageSize));
    if (ptState.page > totalPages) ptState.page = totalPages;
    var slice = rows.slice((ptState.page - 1) * ptState.pageSize, ptState.page * ptState.pageSize);

    var tbody = document.getElementById("ptInventoryTableBody");
    if (tbody) {
      if (slice.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:20px;color:#94A3B8;">Tidak ada temuan yang cocok dengan filter aktif.</td></tr>';
      } else {
        tbody.innerHTML = slice.map(function (p) {
          var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
          var apBadge = !ap
            ? '<span class="badge-status status-belum">Belum Ada Action Plan</span>'
            : (ap.stage === "completed"
              ? '<span class="badge-status status-selesai">Selesai</span>'
              : '<span class="badge-status status-pengerjaan">' + (ap.stage === "scheduled" ? "Dijadwalkan" : "Dikerjakan") + '</span>');
          var sevBadge = p.severity === "Major"
            ? '<span class="issue-badge-major">Major</span>'
            : '<span class="issue-badge-minor">Minor</span>';
          return '<tr style="cursor:pointer;" onclick="window.SPT_APP.openProblemDetailDrawer(\'' + p.id + '\')">' +
            '<td><strong>' + p.id + '</strong></td>' +
            '<td>' + p.division + ' · <strong>' + p.block + '</strong></td>' +
            '<td>' + p.categoryName + '</td>' +
            '<td>' + sevBadge + '</td>' +
            '<td style="text-align:right;">' + fmt(p.volume, 1) + ' ' + p.unit + '</td>' +
            '<td>' + p.identifiedDate + '</td>' +
            '<td>' + apBadge + '</td>' +
            '<td style="text-align:center;"><button type="button" class="btn-secondary" style="padding:2px 8px;font-size:11px;">Detail &rarr;</button></td>' +
          '</tr>';
        }).join("");
      }
    }

    renderPagination("ptPaginationWrap", ptState.page, ptState.pageSize, rows.length, "renderProblemInventoryPage");
  }

  function sortProblemInventory(key) {
    if (ptState.sortKey === key) ptState.sortDir *= -1;
    else { ptState.sortKey = key; ptState.sortDir = 1; }
    renderProblemInventoryPage(1);
  }

  function openProblemDetailDrawer(problemId) {
    if (!window.SPT_SELECTORS) return;
    var snap = window.SPT_SELECTORS.getStoreSnapshot();
    var p = snap.problems.find(function (x) { return x.id === problemId; });
    if (!p) return;
    var ap = p.actionPlanId ? snap.actionPlans.find(function (a) { return a.id === p.actionPlanId; }) : null;

    var drawer = document.getElementById("actionDrawer");
    var backdrop = document.getElementById("drawerBackdrop");
    var idBadge = document.getElementById("drawerIdBadge");
    var titleEl = document.getElementById("drawerTitle");
    var body = document.getElementById("drawerBody");
    if (!drawer || !backdrop || !body) return;

    if (idBadge) idBadge.textContent = p.id;
    if (titleEl) titleEl.textContent = p.categoryName;

    var apSection = ap
      ? '<div class="drawer-box" style="border-left:3px solid #2563EB;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<strong>' + ap.id + ' — ' + ap.action + '</strong>' +
            '<span class="badge-status ' + (ap.stage === "completed" ? "status-selesai" : "status-pengerjaan") + '">' + (ap.stage === "completed" ? "Selesai" : (ap.stage === "scheduled" ? "Dijadwalkan" : "Dikerjakan")) + '</span>' +
          '</div>' +
          '<div style="margin-top:8px;"><button type="button" class="btn-primary" style="font-size:11.5px;padding:5px 10px;" onclick="window.SPT_APP.openActionPlanFromProblem(\'' + ap.id + '\')">Buka Action Plan &rarr;</button></div>' +
        '</div>'
      : '<div class="drawer-box" style="border-left:3px solid #DC2626;">' +
          '<p style="font-size:12px;color:#475569;margin:0 0 8px 0;">Belum ada Action Plan untuk temuan ini (Relasi 1:1).</p>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<select id="drawerNewApPic" class="tool-select" style="font-size:11.5px;padding:4px 8px;">' +
              '<option value="Asisten ' + p.division + '">Asisten ' + p.division + '</option>' +
              '<option value="Mandor Upkeep ' + p.division + '">Mandor Upkeep ' + p.division + '</option>' +
              '<option value="Mandor Pupuk ' + p.division + '">Mandor Pupuk ' + p.division + '</option>' +
            '</select>' +
            '<button type="button" class="btn-primary" style="font-size:11.5px;padding:5px 10px;" onclick="window.SPT_APP.createActionPlanAndRefresh(\'' + p.id + '\')">+ Buat Action Plan</button>' +
          '</div>' +
        '</div>';

    body.innerHTML =
      '<div class="drawer-section">' +
        '<div class="drawer-grid-2">' +
          '<div class="drawer-box"><small>Estate / Divisi / Blok</small><strong>' + p.estate + ' · ' + p.division + ' · ' + p.block + '</strong></div>' +
          '<div class="drawer-box"><small>Volume Identifikasi</small><strong>' + fmt(p.volume, 1) + ' ' + p.unit + ' (' + p.severity + ')</strong></div>' +
        '</div>' +
        '<div class="drawer-grid-2" style="margin-top:8px;">' +
          '<div class="drawer-box"><small>Tanggal Identifikasi</small><strong>' + p.identifiedDate + '</strong></div>' +
          '<div class="drawer-box"><small>Pelapor</small><strong>' + p.reporter + '</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<span class="drawer-section-title">Catatan &amp; Lokasi Peta</span>' +
        '<div class="drawer-box"><p style="font-size:12px;margin:0 0 8px 0;">' + p.note + '</p>' +
        '<button type="button" class="btn-secondary" style="font-size:11px;padding:4px 9px;" onclick="window.SPT_APP.focusBlockOnProblemMap(\'' + p.division + '\', \'' + p.block + '\'); document.getElementById(\'actionDrawer\').classList.remove(\'open\'); document.getElementById(\'drawerBackdrop\').classList.remove(\'open\');">Lihat Blok di Peta &rarr;</button></div>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<span class="drawer-section-title">Dokumentasi Identifikasi (Simulasi)</span>' +
        '<div class="drawer-box" style="background:#F8FAFC;text-align:center;padding:16px;color:#64748B;font-size:11.5px;border:1px dashed #CBD5E1;">[Placeholder Foto Lapangan Simulasi — ' + p.blockKey + ']</div>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<span class="drawer-section-title">Action Plan Terkait (Maks. 1)</span>' +
        apSection +
      '</div>';

    drawer.classList.add("open");
    backdrop.classList.add("open");
  }

  function createActionPlanAndRefresh(problemId) {
    try {
      var picEl = document.getElementById("drawerNewApPic");
      var picVal = picEl ? picEl.value : undefined;
      var ap = window.SPT_SELECTORS.createActionPlanForProblem(problemId, picVal ? { pic: picVal } : {});
      if (window.SPT_APP.renderSummaryDashboardCards) window.SPT_APP.renderSummaryDashboardCards();
      renderProblemInventoryPage();
      openProblemDetailDrawer(problemId);
      if (window.SPT_APP.showToast) window.SPT_APP.showToast("Action Plan " + ap.id + " berhasil dibuat untuk " + problemId);
    } catch (err) {
      alert(err.message);
    }
  }

  function openActionPlanFromProblem(apId) {
    document.getElementById("actionDrawer").classList.remove("open");
    document.getElementById("drawerBackdrop").classList.remove("open");
    window.SPT_APP.switchView("action");
    setTimeout(function () { openActionPlanDetailDrawer(apId); }, 100);
  }

  function exportProblemInventoryCsv() {
    if (!window.SPT_SELECTORS) return;
    var data = window.SPT_SELECTORS.getDashboardSelectors(getGlobalFilters());
    var lines = ["ID,Estate,Divisi,Blok,Kategori,Sensitivitas,Volume,Unit,Tgl_Identifikasi,Action_Plan_ID"];
    data.problems.records.forEach(function (p) {
      lines.push([p.id, p.estate, p.division, p.block, '"' + p.categoryName + '"', p.severity, p.volume, p.unit, p.identifiedDate, p.actionPlanId || ""].join(","));
    });
    var blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "spt_problem_inventory.csv";
    a.click();
  }

  // =========================================================================
  // 2. ACTION PLAN — MONITORING (3 STAGES) + QUALITY SAMPLING + DRAWER
  // =========================================================================
  function renderActionPlanMonitoringPage(pageArg) {
    if (!window.SPT_SELECTORS) return;
    if (typeof pageArg === "number") apState.page = Math.max(1, pageArg);

    var data = window.SPT_SELECTORS.getDashboardSelectors(getGlobalFilters());
    var ap = data.actionPlans;
    var dl = data.deadlines;

    var setEl = function (id, val) { var e = document.getElementById(id); if (e) e.textContent = val; };
    setEl("apKpiTotal", ap.total);
    setEl("apKpiPct", ap.completionPct != null ? "(" + fmt(ap.completionPct, 1) + "%)" : "(—)");
    setEl("apKpiScheduled", ap.scheduled);
    setEl("apKpiInProgress", ap.inProgress);
    setEl("apKpiCompleted", ap.completed);
    setEl("apKpiOverdue", dl.overdue);
    setEl("apTabBadgeCount", ap.total);

    var q = (document.getElementById("apSearchInput") ? document.getElementById("apSearchInput").value : "").toLowerCase().trim();
    var stageF = document.getElementById("apFilterStage") ? document.getElementById("apFilterStage").value : "all";
    var dlF = document.getElementById("apFilterDeadline") ? document.getElementById("apFilterDeadline").value : "all";

    var rows = ap.records.filter(function (r) {
      if (stageF !== "all" && r.stage !== stageF) return false;
      if (dlF !== "all" && r.deadlineBucket !== dlF) return false;
      if (q) {
        var hay = (r.id + " " + r.problemId + " " + r.block + " " + r.action + " " + r.pic).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    rows.sort(function (a, b) {
      if (apState.sortKey === "progress") return (a.progress - b.progress) * apState.sortDir;
      return String(a[apState.sortKey] || "").localeCompare(String(b[apState.sortKey] || "")) * apState.sortDir;
    });

    setEl("apTableCountBadge", "Menampilkan " + rows.length + " Action Plan");

    var totalPages = Math.max(1, Math.ceil(rows.length / apState.pageSize));
    if (apState.page > totalPages) apState.page = totalPages;
    var slice = rows.slice((apState.page - 1) * apState.pageSize, apState.page * apState.pageSize);

    var tbody = document.getElementById("apMonitoringTableBody");
    if (tbody) {
      if (slice.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:20px;color:#94A3B8;">Tidak ada Action Plan yang cocok.</td></tr>';
      } else {
        tbody.innerHTML = slice.map(function (r) {
          var stLabel = r.stage === "completed" ? "Selesai" : (r.stage === "scheduled" ? "Dijadwalkan" : "Dikerjakan");
          var stCls = r.stage === "completed" ? "status-selesai" : (r.stage === "scheduled" ? "status-belum" : "status-pengerjaan");
          var dlBadge = r.deadlineBucket === "overdue" ? '<span class="badge-status-overdue">' + r.deadlineLabel + '</span>'
            : (r.deadlineBucket === "due_soon" ? '<span class="badge-status-due">' + r.deadlineLabel + '</span>' : (r.targetDate || "Tanpa deadline"));
          return '<tr style="cursor:pointer;" onclick="window.SPT_APP.openActionPlanDetailDrawer(\'' + r.id + '\')">' +
            '<td><strong>' + r.id + '</strong></td>' +
            '<td onclick="event.stopPropagation(); window.SPT_APP.openProblemFromActionPlan(\'' + r.problemId + '\')"><a href="javascript:void(0)" style="color:#2563EB;font-weight:600;">' + r.problemId + '</a></td>' +
            '<td onclick="event.stopPropagation(); window.SPT_APP.focusBlockOnProblemMap(\'' + r.division + '\', \'' + r.block + '\')">TNKE · ' + r.division + ' · <strong>' + r.block + '</strong></td>' +
            '<td>' + r.action + '</td>' +
            '<td style="text-align:right;">' + fmt(r.actualVolume, 1) + ' / ' + fmt(r.targetVolume, 1) + ' ' + r.unit + '</td>' +
            '<td><div class="tbl-progress-cell"><div class="tbl-prog-track"><div class="tbl-prog-fill bg-blue" style="width:' + r.progress + '%;"></div></div><span>' + r.progress + '%</span></div></td>' +
            '<td>' + r.pic + '</td>' +
            '<td>' + dlBadge + '</td>' +
            '<td><span class="badge-status ' + stCls + '">' + stLabel + '</span></td>' +
            '<td style="text-align:center;"><button type="button" class="btn-secondary" style="padding:2px 8px;font-size:11px;">Detail &rarr;</button></td>' +
          '</tr>';
        }).join("");
      }
    }
    renderPagination("apPaginationWrap", apState.page, apState.pageSize, rows.length, "renderActionPlanMonitoringPage");
  }

  function sortActionPlanTable(key) {
    if (apState.sortKey === key) apState.sortDir *= -1;
    else { apState.sortKey = key; apState.sortDir = 1; }
    renderActionPlanMonitoringPage(1);
  }

  function openActionPlanDetailDrawer(apId) {
    if (!window.SPT_SELECTORS) return;
    var snap = window.SPT_SELECTORS.getStoreSnapshot();
    var ap = snap.actionPlans.find(function (a) { return a.id === apId; });
    if (!ap) return;
    var prob = snap.problems.find(function (p) { return p.id === ap.problemId; });
    var updates = snap.updates.filter(function (u) { return u.actionId === apId && u.date <= window.SPT_SELECTORS.EVAL_CUTOFF; });

    var drawer = document.getElementById("actionDrawer");
    var backdrop = document.getElementById("drawerBackdrop");
    var idBadge = document.getElementById("drawerIdBadge");
    var titleEl = document.getElementById("drawerTitle");
    var body = document.getElementById("drawerBody");
    if (!drawer || !backdrop || !body) return;

    if (idBadge) idBadge.textContent = ap.id;
    if (titleEl) titleEl.textContent = ap.action;

    var lastAct = updates.length > 0 ? updates[updates.length - 1].actualCumulative : 0;
    var pct = ap.targetVolume > 0 ? Math.min(100, Math.round((lastAct / ap.targetVolume) * 100)) : 0;
    var stLabel = ap.stage === "completed" ? "Selesai" : (ap.stage === "scheduled" ? "Dijadwalkan" : "Dikerjakan");

    var updHtml = updates.length === 0
      ? '<p style="font-size:11.5px;color:#94A3B8;margin:0;">Belum ada catatan realisasi lapangan.</p>'
      : updates.map(function (u) {
          return '<div style="display:flex;justify-content:space-between;font-size:11.5px;padding:4px 0;border-bottom:1px solid #F1F5F9;">' +
            '<span><strong>' + u.date + '</strong> — ' + u.event + '</span>' +
            '<strong>' + fmt(u.actualCumulative, 1) + ' ' + ap.unit + '</strong>' +
          '</div>';
        }).join("");

    body.innerHTML =
      '<div class="drawer-section">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<span class="badge-status ' + (ap.stage === "completed" ? "status-selesai" : "status-pengerjaan") + '">' + stLabel + '</span>' +
          '<button type="button" class="btn-secondary" style="font-size:11px;padding:3px 9px;" onclick="window.SPT_APP.openProblemFromActionPlan(\'' + ap.problemId + '\')">Buka Problem Asal (' + ap.problemId + ') &rarr;</button>' +
        '</div>' +
        '<div class="drawer-grid-2">' +
          '<div class="drawer-box"><small>Lokasi</small><strong>' + ap.estate + ' · ' + ap.division + ' · ' + ap.block + '</strong></div>' +
          '<div class="drawer-box"><small>PIC &amp; Deadline</small><strong>' + ap.pic + ' · ' + (ap.targetDate || "Tanpa deadline") + '</strong></div>' +
        '</div>' +
        '<div class="drawer-grid-2" style="margin-top:8px;">' +
          '<div class="drawer-box"><small>Target Volume</small><strong>' + fmt(ap.targetVolume, 1) + ' ' + ap.unit + '</strong></div>' +
          '<div class="drawer-box"><small>Realisasi Terkini</small><strong style="color:#059669;">' + fmt(lastAct, 1) + ' ' + ap.unit + ' (' + pct + '%)</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<span class="drawer-section-title">Riwayat Realisasi &amp; Audit Trail</span>' +
        '<div class="drawer-box">' + updHtml + '</div>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<span class="drawer-section-title">Dokumentasi Sebelum · Proses · Sesudah (Simulasi)</span>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">' +
          '<div class="drawer-box" style="text-align:center;font-size:10.5px;color:#64748B;border:1px dashed #CBD5E1;">Sebelum<br>(Simulasi)</div>' +
          '<div class="drawer-box" style="text-align:center;font-size:10.5px;color:#64748B;border:1px dashed #CBD5E1;">Proses<br>(Simulasi)</div>' +
          '<div class="drawer-box" style="text-align:center;font-size:10.5px;color:#64748B;border:1px dashed #CBD5E1;">Sesudah<br>(Simulasi)</div>' +
        '</div>' +
      '</div>' +
      (ap.stage !== "completed"
        ? '<div class="drawer-section"><button type="button" class="btn-primary" style="width:100%;" onclick="window.SPT_APP.completeActionPlanAndRefresh(\'' + ap.id + '\')">✓ Tandai Action Plan Selesai</button></div>'
        : '<div class="drawer-section"><div class="drawer-box" style="background:#F0FDF4;color:#059669;text-align:center;font-weight:700;">Action Plan telah selesai' + (prob ? ' · Problem ' + prob.id + ' ditutup' : '') + '</div></div>');

    drawer.classList.add("open");
    backdrop.classList.add("open");
  }

  function completeActionPlanAndRefresh(apId) {
    window.SPT_SELECTORS.completeActionPlan(apId);
    if (window.SPT_APP.renderSummaryDashboardCards) window.SPT_APP.renderSummaryDashboardCards();
    renderActionPlanMonitoringPage();
    renderProblemInventoryPage();
    openActionPlanDetailDrawer(apId);
    if (window.SPT_APP.showToast) window.SPT_APP.showToast("Action Plan " + apId + " ditandai Selesai.");
  }

  function openProblemFromActionPlan(problemId) {
    document.getElementById("actionDrawer").classList.remove("open");
    document.getElementById("drawerBackdrop").classList.remove("open");
    window.SPT_APP.switchView("tagging");
    setTimeout(function () { openProblemDetailDrawer(problemId); }, 100);
  }

  function exportActionPlanCsv() {
    if (!window.SPT_SELECTORS) return;
    var data = window.SPT_SELECTORS.getDashboardSelectors(getGlobalFilters());
    var lines = ["ID,Problem_ID,Estate,Divisi,Blok,Tindakan,Target,Realisasi,Unit,Progress_Pct,PIC,Deadline,Status"];
    data.actionPlans.records.forEach(function (r) {
      lines.push([r.id, r.problemId, "TNKE", r.division, r.block, '"' + r.action + '"', r.targetVolume, r.actualVolume, r.unit, r.progress, '"' + r.pic + '"', r.targetDate || "", r.stage].join(","));
    });
    var blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "spt_action_plan.csv";
    a.click();
  }

  function renderQualitySamplingPage() {
    if (!window.SPT_SELECTORS) return;
    var data = window.SPT_SELECTORS.getDashboardSelectors(getGlobalFilters());
    var qs = data.sampling;

    var setEl = function (id, val) { var e = document.getElementById(id); if (e) e.textContent = val; };
    setEl("qsKpiProb", qs.problemCount);
    setEl("qsKpiAp", qs.apCount);
    setEl("qsKpiSesuai", qs.sesuaiCount);
    setEl("qsKpiKoreksi", qs.koreksiCount);
    setEl("qsTabBadgeCount", qs.total);

    var tF = document.getElementById("qsFilterType") ? document.getElementById("qsFilterType").value : "all";
    var rF = document.getElementById("qsFilterResult") ? document.getElementById("qsFilterResult").value : "all";

    var rows = qs.records.filter(function (s) {
      if (tF !== "all" && s.type !== tF) return false;
      if (rF !== "all" && s.result !== rF) return false;
      return true;
    });

    var tbody = document.getElementById("qsTableBody");
    if (tbody) {
      tbody.innerHTML = rows.length === 0
        ? '<tr><td colspan="10" style="text-align:center;padding:18px;color:#94A3B8;">Tidak ada data sampling.</td></tr>'
        : rows.map(function (s) {
            var resBadge = s.result === "Sesuai"
              ? '<span class="badge-div-sesuai">Sesuai</span>'
              : '<span class="badge-div-tertinggal">Perlu Koreksi</span>';
            return '<tr>' +
              '<td><strong>' + s.id + '</strong></td>' +
              '<td>' + s.type + '</td>' +
              '<td><strong>' + s.recordId + '</strong></td>' +
              '<td>' + s.division + ' · ' + s.block + '</td>' +
              '<td>' + s.objectName + '</td>' +
              '<td>' + s.method + '</td>' +
              '<td>' + s.reviewer + '</td>' +
              '<td>' + s.date + '</td>' +
              '<td>' + resBadge + '</td>' +
              '<td>' + s.note + '</td>' +
            '</tr>';
          }).join("");
    }
  }

  // =========================================================================
  // 3. PRODUCTION — MONTHLY PERFORMANCE (PCT / YPH_M / YPH_12) & MATRIX
  // =========================================================================
  function setProdPageUnit(unit) {
    prodUnit = unit;
    var grp = document.getElementById("prodUnitToggleGroup");
    if (grp) {
      grp.querySelectorAll(".btn-basis-pill").forEach(function (b) {
        if (b.getAttribute("data-unit") === unit) b.classList.add("active");
        else b.classList.remove("active");
      });
    }
    renderProductionMonthlyPage();
  }

  function renderProductionMonthlyPage() {
    if (!window.SPT_SELECTORS) return;
    var f = getGlobalFilters();
    var dashSel = window.SPT_SELECTORS.getDashboardSelectors(f);
    var pSel = window.SPT_SELECTORS.getProductionSelectors(f.division, f.period, dashSel.activeProblemsByBlock);
    var sum = pSel.summary;

    var setEl = function (id, val) { var e = document.getElementById(id); if (e) e.textContent = val; };

    if (prodUnit === "pct") {
      setEl("pmKpiAktual", fmt(sum.actualPct, 1) + "%");
      setEl("pmKpiAktualSub", fmt(sum.actualTon, 0) + " ton · " + fmt(sum.areaHa, 1) + " ha");
      setEl("pmKpiProyeksi", fmt(sum.projPct, 1) + "%");
      setEl("pmKpiProyeksiSub", fmt(sum.projectedTon, 0) + " ton");
      setEl("pmKpiPotensi", "100,0%");
      setEl("pmKpiPotensiSub", fmt(sum.potentialTon, 0) + " ton");
      setEl("pmKpiGap", sum.gapPct != null ? (fmt(sum.gapPct, 1) + " pp") : "N/A");
      setEl("pmKpiGapSub", "Potensi − Proyeksi");
      setEl("pmChartUnitBadge", "Persentase (%)");
      setEl("pmColActual", "Aktual (%)");
      setEl("pmColProj", "Proyeksi (%)");
      setEl("pmColGap", "Gap (pp)");
    } else if (prodUnit === "yph_m") {
      setEl("pmKpiAktual", fmt(sum.monthlyYph, 2) + " ton/ha");
      setEl("pmKpiAktualSub", "Bulanan (proxy luas total)");
      setEl("pmKpiProyeksi", fmt(sum.projMonthlyYph, 2) + " ton/ha");
      setEl("pmKpiProyeksiSub", "Proyeksi bulanan");
      setEl("pmKpiPotensi", fmt(sum.potMonthlyYph, 2) + " ton/ha");
      setEl("pmKpiPotensiSub", "Potensi bulanan");
      var gapYph = (sum.potMonthlyYph != null && sum.projMonthlyYph != null) ? (sum.potMonthlyYph - sum.projMonthlyYph) : null;
      setEl("pmKpiGap", gapYph != null ? (fmt(gapYph, 2) + " ton/ha") : "N/A");
      setEl("pmKpiGapSub", "Potensi − Proyeksi");
      setEl("pmChartUnitBadge", "YPH Bulanan (ton/ha)");
      setEl("pmColActual", "YPH Aktual");
      setEl("pmColProj", "YPH Proyeksi");
      setEl("pmColGap", "Gap (t/ha)");
    } else {
      setEl("pmKpiAktual", sum.rolling12mYph != null ? (fmt(sum.rolling12mYph, 2) + " ton/ha") : "N/A");
      setEl("pmKpiAktualSub", sum.rolling12mYph != null ? "Akumulasi 12 bulan / luas unik" : "Window <12 bulan");
      setEl("pmKpiProyeksi", "Snapshot Historis");
      setEl("pmKpiProyeksiSub", "Bukan forecast baru");
      setEl("pmKpiPotensi", sum.potMonthlyYph != null ? (fmt(sum.potMonthlyYph * 12, 2) + " ton/ha") : "N/A");
      setEl("pmKpiPotensiSub", "Potensi tahunan (12 bln)");
      var rollGap = (sum.potMonthlyYph != null && sum.rolling12mYph != null) ? (sum.potMonthlyYph * 12 - sum.rolling12mYph) : null;
      setEl("pmKpiGap", rollGap != null ? (fmt(rollGap, 2) + " ton/ha") : "N/A");
      setEl("pmKpiGapSub", "Potensi − Aktual 12 bln");
      setEl("pmChartUnitBadge", "YPH 12 Bulan (ton/ha)");
      setEl("pmColActual", "YPH Bulanan");
      setEl("pmColProj", "YPH Proyeksi");
      setEl("pmColGap", "Gap (t/ha)");
    }

    // Monthly SVG chart
    var svg = document.getElementById("pmMonthlyChartSvg");
    if (svg && pSel.trendSeries) {
      var ts = pSel.trendSeries;
      var maxVal = prodUnit === "pct" ? 115 : (prodUnit === "yph_m" ? 2.5 : 26);
      var html = "";
      [0, 0.25, 0.5, 0.75, 1].forEach(function (frac) {
        var val = maxVal * frac;
        var y = 165 - frac * 140;
        html += '<line x1="42" x2="508" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#E2E8F0"/>';
        html += '<text x="36" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" fill="#94A3B8" font-size="9.5">' + (prodUnit === "pct" ? Math.round(val) + "%" : fmt(val, 1)) + '</text>';
      });
      var step = 460 / Math.max(1, ts.length);
      ts.forEach(function (m, idx) {
        var x = 46 + idx * step;
        var vAct = prodUnit === "pct" ? (m.actualPct || 0) : (prodUnit === "yph_m" ? (m.actualYph || 0) : (m.rolling12mYph || 0));
        var vProj = prodUnit === "pct" ? (m.projPct || 0) : (prodUnit === "yph_m" ? (m.projYph || 0) : ((m.potYph || 0) * 12));
        var hAct = Math.min(140, (vAct / maxVal) * 140);
        var hProj = Math.min(140, (vProj / maxVal) * 140);
        var bw = Math.max(6, Math.min(12, step * 0.34));
        var tt = m.label + " · " + fmt(m.actualTon, 0) + " ton · " + fmt(m.areaHa, 1) + " ha (proxy) · YPH " + fmt(m.actualYph, 2) + " t/ha";
        html += '<rect x="' + x.toFixed(1) + '" y="' + (165 - hAct).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hAct.toFixed(1) + '" rx="2" fill="#059669"><title>' + tt + '</title></rect>';
        html += '<rect x="' + (x + bw + 2).toFixed(1) + '" y="' + (165 - hProj).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hProj.toFixed(1) + '" rx="2" fill="#2563EB" opacity="0.7"><title>' + tt + '</title></rect>';
        html += '<text x="' + (x + bw).toFixed(1) + '" y="180" text-anchor="middle" fill="#64748B" font-size="8.5">' + m.label + '</text>';
      });
      svg.innerHTML = html;
    }

    // Division or Block table
    setEl("pmScopeTableTitle", pSel.comparisonMode === "block" ? ("Produksi per Blok · " + f.division) : "Produksi per Divisi");
    setEl("pmColScope", pSel.comparisonMode === "block" ? "Blok" : "Divisi");
    setEl("pmScopeBlockCount", pSel.eligibleBlocksCount + " blok layak");

    var tbody = document.getElementById("pmScopeTableBody");
    if (tbody) {
      var list = pSel.comparisonMode === "block" ? (pSel.blockItems || []) : (pSel.comparisonItems || []);
      tbody.innerHTML = list.map(function (it) {
        var actCell = prodUnit === "pct" ? (fmt(it.actualPct, 1) + "%") : (fmt(it.actualYph, 2) + " t/ha");
        var projCell = prodUnit === "pct" ? (fmt(it.projPct, 1) + "%") : (it.projYph != null ? fmt(it.projYph, 2) + " t/ha" : "—");
        var gapVal = prodUnit === "pct" ? (it.projPct != null ? fmt(Math.max(0, 100 - it.projPct), 1) + " pp" : "—") : (it.gapPct != null ? fmt(it.gapPct, 1) + " pp" : "—");
        var probCount = pSel.comparisonMode === "block" ? (it.activeProblems || 0) : "—";
        var clickAttr = pSel.comparisonMode === "block"
          ? 'onclick="window.SPT_APP.openProblemsForBlock(\'' + it.division + '\', \'' + it.label + '\')" title="Lihat problem aktif blok ini"'
          : '';
        return '<tr style="' + (pSel.comparisonMode === "block" ? "cursor:pointer;" : "") + '" ' + clickAttr + '>' +
          '<td><strong>' + it.label + '</strong></td>' +
          '<td style="text-align:right;">' + fmt(it.areaHa, 1) + '</td>' +
          '<td style="text-align:right;font-weight:700;color:#059669;">' + actCell + '</td>' +
          '<td style="text-align:right;color:#2563EB;">' + projCell + '</td>' +
          '<td style="text-align:right;color:#DC2626;font-weight:600;">' + gapVal + '</td>' +
          '<td style="text-align:center;">' + (probCount > 0 ? '<span class="badge-ent-prob">' + probCount + '</span>' : probCount) + '</td>' +
        '</tr>';
      }).join("");
    }

    renderProductionMatrixPage();
  }

  function renderProductionMatrixPage() {
    if (!window.SPT_SELECTORS) return;
    var f = getGlobalFilters();
    var dashSel = window.SPT_SELECTORS.getDashboardSelectors(f);
    var pSel = window.SPT_SELECTORS.getProductionSelectors(f.division, f.period, dashSel.activeProblemsByBlock);
    var mx = pSel.matrix;

    var thead = document.getElementById("bccrMatrixHead");
    var tbody = document.getElementById("bccrMatrixBody") || document.querySelector("#bccrMatrixTable tbody");
    var tbl = document.getElementById("bccrMatrixTable");
    if (!tbl) return;
    if (!tbody) {
      tbody = document.createElement("tbody");
      tbl.appendChild(tbody);
    }

    tbl.innerHTML =
      '<thead><tr>' +
        '<th>Divisi</th>' +
        mx.buckets.map(function (b) { return '<th style="text-align:center;">' + b + '</th>'; }).join("") +
        '<th style="text-align:right;">Total Blok</th>' +
      '</tr></thead>' +
      '<tbody>' +
        mx.rows.map(function (r) {
          return '<tr>' +
            '<td><strong>' + r.division + '</strong></td>' +
            r.counts.map(function (cnt, idx) {
              var style = cnt > 0 ? 'cursor:pointer;font-weight:700;color:#2563EB;background:#EFF6FF;' : 'color:#94A3B8;';
              return '<td style="text-align:center;' + style + '" ' + (cnt > 0 ? 'onclick="window.SPT_APP.drilldownMatrixCell(\'' + r.division + '\',' + idx + ')"' : '') + '>' + cnt + '</td>';
            }).join("") +
            '<td style="text-align:right;font-weight:700;">' + r.total + '</td>' +
          '</tr>';
        }).join("") +
      '</tbody>';
  }

  function drilldownMatrixCell(division, bucketIdx) {
    var f = getGlobalFilters();
    var dashSel = window.SPT_SELECTORS.getDashboardSelectors(f);
    var pSel = window.SPT_SELECTORS.getProductionSelectors(f.division, f.period, dashSel.activeProblemsByBlock);
    var row = pSel.matrix.rows.find(function (r) { return r.division === division; });
    if (!row) return;
    var blocks = row.blocksByBucket[bucketIdx] || [];
    var bucketLbl = pSel.matrix.buckets[bucketIdx];

    var dd = document.getElementById("bccrCellDrilldown");
    if (!dd) return;
    dd.style.display = "block";
    dd.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
        '<strong>Drilldown Blok — ' + division + ' (' + bucketLbl + '): ' + blocks.length + ' blok</strong>' +
        '<button type="button" class="btn-secondary" style="padding:2px 8px;font-size:11px;" onclick="document.getElementById(\'bccrCellDrilldown\').style.display=\'none\'">Tutup</button>' +
      '</div>' +
      '<table class="dense-table"><thead><tr><th>Blok</th><th style="text-align:right;">Luas (ha)</th><th style="text-align:right;">Aktual (%)</th><th style="text-align:right;">YPH (t/ha)</th><th style="text-align:center;">Problem Aktif</th><th style="text-align:center;">Peta</th></tr></thead>' +
      '<tbody>' +
        blocks.map(function (b) {
          return '<tr>' +
            '<td><strong>' + b.label + '</strong></td>' +
            '<td style="text-align:right;">' + fmt(b.areaHa, 2) + '</td>' +
            '<td style="text-align:right;font-weight:700;">' + fmt(b.actualPct, 1) + '%</td>' +
            '<td style="text-align:right;">' + fmt(b.actualYph, 2) + '</td>' +
            '<td style="text-align:center;">' + (b.activeProblems > 0 ? '<a href="javascript:void(0)" onclick="window.SPT_APP.openProblemsForBlock(\'' + b.division + '\',\'' + b.label + '\')" style="color:#DC2626;font-weight:700;">' + b.activeProblems + '</a>' : '0') + '</td>' +
            '<td style="text-align:center;"><button type="button" class="btn-secondary" style="padding:2px 8px;font-size:11px;" onclick="window.SPT_APP.focusBlockOnProblemMap(\'' + b.division + '\',\'' + b.label + '\')">Peta &rarr;</button></td>' +
          '</tr>';
        }).join("") +
      '</tbody></table>';
  }

  function openProblemsForBlock(divisi, blok) {
    var dSel = document.getElementById("divisionFilter");
    if (dSel) {
      dSel.value = divisi.toUpperCase();
      dSel.dispatchEvent(new Event("change"));
    }
    window.SPT_APP.switchView("tagging");
    setTimeout(function () {
      var sInp = document.getElementById("ptSearchInput");
      if (sInp) sInp.value = blok;
      renderProblemInventoryPage(1);
    }, 80);
  }

  function refreshAllOperationalPages() {
    renderProblemInventoryPage();
    renderActionPlanMonitoringPage();
    renderQualitySamplingPage();
    renderProductionMonthlyPage();
  }

  // Hook into SPT_APP & global filters on DOM ready
  function initPhase2B() {
    if (!window.SPT_APP) return;

    Object.assign(window.SPT_APP, {
      renderProblemInventoryPage: renderProblemInventoryPage,
      sortProblemInventory: sortProblemInventory,
      openProblemDetailDrawer: openProblemDetailDrawer,
      createActionPlanAndRefresh: createActionPlanAndRefresh,
      openActionPlanFromProblem: openActionPlanFromProblem,
      exportProblemInventoryCsv: exportProblemInventoryCsv,
      renderActionPlanMonitoringPage: renderActionPlanMonitoringPage,
      sortActionPlanTable: sortActionPlanTable,
      openActionPlanDetailDrawer: openActionPlanDetailDrawer,
      completeActionPlanAndRefresh: completeActionPlanAndRefresh,
      openProblemFromActionPlan: openProblemFromActionPlan,
      exportActionPlanCsv: exportActionPlanCsv,
      renderQualitySamplingPage: renderQualitySamplingPage,
      setProdPageUnit: setProdPageUnit,
      renderProductionMonthlyPage: renderProductionMonthlyPage,
      drilldownMatrixCell: drilldownMatrixCell,
      openProblemsForBlock: openProblemsForBlock,
      goToProblemTaggingWithFilters: function () {
        window.SPT_APP.switchView("tagging");
        renderProblemInventoryPage(1);
      }
    });

    var origSwitchView = window.SPT_APP.switchView;
    window.SPT_APP.switchView = function (viewId) {
      origSwitchView(viewId);
      if (viewId === "tagging") renderProblemInventoryPage();
      else if (viewId === "action") {
        renderActionPlanMonitoringPage();
        renderQualitySamplingPage();
      } else if (viewId === "production") {
        renderProductionMonthlyPage();
      }
    };

    ["estateFilter", "divisionFilter", "blockFilter", "periodFilter"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener("change", function () {
          setTimeout(refreshAllOperationalPages, 30);
        });
      }
    });

    var btnMx = document.getElementById("tabBtnProdMatrix");
    if (btnMx) {
      btnMx.addEventListener("click", function () {
        setTimeout(renderProductionMatrixPage, 120);
      });
    }

    refreshAllOperationalPages();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(initPhase2B, 60); });
  } else {
    setTimeout(initPhase2B, 60);
  }
})();
