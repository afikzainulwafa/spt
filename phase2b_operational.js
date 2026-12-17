(function () {
  "use strict";

  var ptState = { page: 1, pageSize: 10, sortKey: "id", sortDir: 1 };
  var apState = { page: 1, pageSize: 10, sortKey: "id", sortDir: 1 };
  var prodUnit = "yph_12"; // 'yph_12' | 'yph_m' | 'pct'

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
    var sevLvlFilter = document.getElementById("ptFilterSeverityLevel") ? document.getElementById("ptFilterSeverityLevel").value : "all";

    var rows = pr.records.filter(function (p) {
      var ap = p.actionPlanId ? apById[p.actionPlanId] : null;
      var apStateKey = !ap ? "no_ap" : (ap.stage === "completed" ? "completed" : "handling");
      if (stFilter !== "all" && apStateKey !== stFilter) return false;
      if (catFilter !== "all" && p.categoryId !== catFilter) return false;
      if (sevFilter !== "all" && p.severity !== sevFilter) return false;
      if (sevLvlFilter !== "all" && (p.severityLevel || "Sedang") !== sevLvlFilter) return false;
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
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:#94A3B8;">Tidak ada temuan yang cocok dengan filter aktif.</td></tr>';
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
          var sLvl = p.severityLevel || "Sedang";
          var sLvlStyle = sLvl === "Berat"
            ? "background:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5;"
            : (sLvl === "Ringan"
              ? "background:#DCFCE7;color:#166534;border:1px solid #86EFAC;"
              : "background:#FEF3C7;color:#92400E;border:1px solid #FDE68A;");
          var sevLvlBadge = '<span style="display:inline-block;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;' + sLvlStyle + '">' + sLvl + '</span>';
          var volDec = (p.unit === "Ha" && p.volume > 0 && p.volume < 1) ? 2 : 1;
          var av = p.askepTaggingVerification;
          var qcFlag = "";
          if (av) {
            var rRole = av.reviewerRole || "Askep";
            if (av.status === "Terverifikasi") {
              qcFlag = '<div><span style="display:inline-block;margin-top:3px;font-size:9.5px;font-weight:700;color:#15803D;background:#DCFCE7;border:1px solid #86EFAC;border-radius:999px;padding:1px 6px;">✓ ' + rRole + '</span></div>';
            } else if (av.status === "Perlu Perbaikan") {
              qcFlag = '<div><span style="display:inline-block;margin-top:3px;font-size:9.5px;font-weight:700;color:#DC2626;background:#FEE2E2;border:1px solid #FCA5A5;border-radius:999px;padding:1px 6px;" title="' + String(av.comment || "").replace(/"/g, "&quot;") + '">! Review ' + rRole + '</span></div>';
            } else {
              qcFlag = '<div><span style="display:inline-block;margin-top:3px;font-size:9.5px;font-weight:600;color:#B45309;background:#FEF3C7;border:1px solid #FDE68A;border-radius:999px;padding:1px 6px;">⏳ Cek ' + rRole + '</span></div>';
            }
          }
          return '<tr style="cursor:pointer;" onclick="window.SPT_APP.openProblemDetailDrawer(\'' + p.id + '\')">' +
            '<td><strong>' + p.id + '</strong></td>' +
            '<td>' + p.division + ' · <strong>' + p.block + '</strong></td>' +
            '<td>' + p.categoryName + '</td>' +
            '<td>' + sevBadge + '</td>' +
            '<td>' + sevLvlBadge + '</td>' +
            '<td style="text-align:right;">' + fmt(p.volume, volDec) + ' ' + p.unit + '</td>' +
            '<td>' + p.identifiedDate + '</td>' +
            '<td>' + apBadge + qcFlag + '</td>' +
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

  function getSamplePhotoForCategory(categoryName, idStr) {
    var cat = String(categoryName || "").toLowerCase();
    var num = parseInt(String(idStr || "1").replace(/\D/g, ""), 10) || 1;
    var file = "gawangan semak.jpg";
    if (cat.indexOf("pasar pikul") >= 0 || cat.indexOf("konektiviti") >= 0) {
      file = "pasar pikul semak.jpg";
    } else if (cat.indexOf("underpruning") >= 0) {
      file = "under pruning.jpg";
    } else if (cat.indexOf("titi panen") >= 0) {
      file = (num % 2 === 0) ? "titi panen tidak ada.jpg" : "titi panen rusak.jpg";
    } else if (cat.indexOf("piringan") >= 0) {
      file = "piringan semak.jpg";
    } else if (cat.indexOf("tph") >= 0) {
      file = "TPH bermasalah.jpg";
    } else if (cat.indexOf("defisiensi") >= 0) {
      file = "defisiensi hara Mg.jpg";
    } else if (cat.indexOf("gawangan") >= 0 || cat.indexOf("bambu") >= 0 || cat.indexOf("pisang") >= 0) {
      var gFiles = ["gawangan semak.jpg", "gawangan semak (2).jpg", "gawangan semak (3).jpg", "anak kayu.jpg"];
      file = gFiles[num % gFiles.length];
    } else if (cat.indexOf("titik kosong") >= 0 || cat.indexOf("abnormal") >= 0) {
      file = "anak sawit.jpg";
    } else if (cat.indexOf("banjir") >= 0 || cat.indexOf("gorong") >= 0 || cat.indexOf("jembatan") >= 0) {
      file = (num % 2 === 0) ? "pasar pikul semak.jpg" : "titi panen rusak.jpg";
    } else if (cat.indexOf("hpt") >= 0) {
      file = "anak kayu.jpg";
    }
    return {
      file: file,
      url: encodeURI("foto/" + file)
    };
  }

  function openPhotoLightbox(url, title, subtitle) {
    var modal = document.getElementById("sptPhotoLightbox");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "sptPhotoLightbox";
      modal.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.82);backdrop-filter:blur(3px);display:none;align-items:center;justify-content:center;padding:20px;";
      modal.innerHTML =
        '<div style="position:relative;max-width:780px;width:100%;background:#FFFFFF;border-radius:12px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.45);" onclick="event.stopPropagation()">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid #E2E8F0;background:#F8FAFC;">' +
            '<div><strong id="sptLbTitle" style="font-size:13px;color:#0F172A;"></strong><div id="sptLbSub" style="font-size:11px;color:#64748B;"></div></div>' +
            '<button type="button" onclick="window.SPT_APP.closePhotoLightbox()" style="border:none;background:#E2E8F0;color:#334155;width:28px;height:28px;border-radius:50%;font-size:16px;font-weight:700;cursor:pointer;line-height:1;">&times;</button>' +
          '</div>' +
          '<div style="background:#0F172A;display:flex;align-items:center;justify-content:center;max-height:75vh;overflow:hidden;">' +
            '<img id="sptLbImg" src="" alt="" style="max-width:100%;max-height:75vh;object-fit:contain;display:block;" />' +
          '</div>' +
        '</div>';
      modal.addEventListener("click", closePhotoLightbox);
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closePhotoLightbox();
      });
      document.body.appendChild(modal);
    }
    var img = document.getElementById("sptLbImg");
    var tEl = document.getElementById("sptLbTitle");
    var sEl = document.getElementById("sptLbSub");
    if (img) { img.src = url; img.alt = title || "Foto Lapangan"; }
    if (tEl) tEl.textContent = title || "Dokumentasi Lapangan";
    if (sEl) sEl.textContent = subtitle || "";
    modal.style.display = "flex";
  }

  function closePhotoLightbox() {
    var modal = document.getElementById("sptPhotoLightbox");
    if (modal) modal.style.display = "none";
  }

  function renderSamplePhotoThumb(photoObj, caption) {
    var escUrl = photoObj.url.replace(/'/g, "\\'");
    var escCap = String(caption || "").replace(/'/g, "\\'");
    var escFile = String(photoObj.file || "").replace(/'/g, "\\'");
    return '<div style="border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;background:#F8FAFC;cursor:pointer;" onclick="window.SPT_APP.openPhotoLightbox(\'' + escUrl + '\', \'' + escCap + '\', \'Sampel: ' + escFile + '\')" title="Klik untuk memperbesar foto">' +
      '<img src="' + photoObj.url + '" alt="' + photoObj.file + '" style="width:100%;height:150px;object-fit:cover;display:block;" />' +
      '<div style="padding:6px 10px;font-size:10.5px;color:#475569;display:flex;justify-content:space-between;align-items:center;">' +
        '<span><strong>' + caption + '</strong></span>' +
        '<span style="color:#64748B;">Sampel: ' + photoObj.file + '</span>' +
      '</div>' +
    '</div>';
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
          (function () {
            var masterCats = (window.SPT_SELECTORS && window.SPT_SELECTORS.getMasterCategories)
              ? window.SPT_SELECTORS.getMasterCategories()
              : ((window.TNKE_SPT_PROBLEM_MASTER_16 && window.TNKE_SPT_PROBLEM_MASTER_16.categories) || []);
            var seenActions = {};
            var matchedAction = "";
            var optsHtml = "";
            masterCats.forEach(function (mc) {
              var actTxt = mc.exampleAction || mc.example_action || ("Tindak lanjut " + mc.name);
              if (mc.id === p.categoryId || mc.name === p.categoryName) matchedAction = actTxt;
              if (seenActions[actTxt]) return;
              seenActions[actTxt] = true;
              var selAttr = (actTxt === matchedAction && (mc.id === p.categoryId || mc.name === p.categoryName)) ? " selected" : "";
              optsHtml += '<option value="' + actTxt.replace(/"/g, "&quot;") + '"' + selAttr + '>' + actTxt + '</option>';
            });
            return '<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px;">' +
              '<label style="font-size:11px;font-weight:700;color:#334155;">Tindakan (Master 16 SPT)</label>' +
              '<select id="drawerNewApAction" class="tool-select" style="font-size:11.5px;padding:5px 8px;width:100%;">' + optsHtml + '</select>' +
            '</div>';
          })() +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<select id="drawerNewApPic" class="tool-select" style="font-size:11.5px;padding:4px 8px;">' +
              '<option value="Asisten ' + p.division + '">Asisten ' + p.division + '</option>' +
              '<option value="Mandor Upkeep ' + p.division + '">Mandor Upkeep ' + p.division + '</option>' +
              '<option value="Mandor Pupuk ' + p.division + '">Mandor Pupuk ' + p.division + '</option>' +
            '</select>' +
            '<button type="button" class="btn-primary" style="font-size:11.5px;padding:5px 10px;" onclick="window.SPT_APP.createActionPlanAndRefresh(\'' + p.id + '\')">+ Buat Action Plan</button>' +
          '</div>' +
        '</div>';

    var photo = getSamplePhotoForCategory(p.categoryName, p.id);
    var av = p.askepTaggingVerification;
    var avHtml = !av
      ? '<div class="drawer-box" style="background:#F8FAFC;color:#64748B;font-size:11.5px;">Belum ada verifikasi / QC dari Askep atau EM (opsional &middot; bukan syarat wajib).</div>'
      : (function () {
          var avColor = av.status === "Terverifikasi"
            ? "background:#DCFCE7;color:#15803D;border:1px solid #86EFAC;"
            : "background:#FEE2E2;color:#DC2626;border:1px solid #FCA5A5;";
          var volChanged = av.verifiedVolume != null && av.verifiedVolume !== av.reportedVolume;
          return '<div class="drawer-box" style="border-left:3px solid ' + (av.status === "Perlu Perbaikan" ? "#DC2626" : "#16A34A") + ';">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
              '<strong>' + av.verifiedBy + '</strong>' +
              '<span style="font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:999px;' + avColor + '">' + av.status + '</span>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;margin-bottom:8px;">' +
              '<div><span style="color:#64748B;">Tanggal Verifikasi:</span><br/><strong>' + (av.verifiedDate || '—') + '</strong></div>' +
              '<div><span style="color:#64748B;">Jumlah Terverifikasi:</span><br/><strong>' + fmt(av.verifiedVolume, 1) + ' ' + av.unit + (volChanged ? ' <span style="color:#DC2626;font-size:10.5px;">(Awal: ' + fmt(av.reportedVolume, 1) + ')</span>' : '') + '</strong></div>' +
            '</div>' +
            '<div style="font-size:11.5px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;padding:7px 9px;color:#334155;">' +
              '<strong>Komentar / Perbaikan:</strong><br/>' + av.comment +
            '</div>' +
            '<div style="margin-top:6px;font-size:10px;color:#64748B;">Flag QC Askep/EM bersifat opsional (nilai tambah) dan tidak otomatis mengubah status eksekusi.</div>' +
          '</div>';
        })();

    body.innerHTML =
      '<div class="drawer-section">' +
        '<div class="drawer-grid-2">' +
          '<div class="drawer-box"><small>Estate / Divisi / Blok</small><strong>' + p.estate + ' · ' + p.division + ' · ' + p.block + '</strong></div>' +
          '<div class="drawer-box"><small>Volume &amp; Severity</small><strong>' + fmt(p.volume, (p.unit === "Ha" && p.volume > 0 && p.volume < 1) ? 2 : 1) + ' ' + p.unit + ' · ' + (p.severityLevel || "Sedang") + ' (' + p.severity + ')</strong></div>' +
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
        '<span class="drawer-section-title">Dokumentasi Identifikasi (Sampel Lapangan)</span>' +
        renderSamplePhotoThumb(photo, p.categoryName + ' · ' + p.block) +
      '</div>' +
      '<div class="drawer-section">' +
        '<span class="drawer-section-title">Verifikasi Askep / EM (Masalah &amp; Jumlah Tagging)</span>' +
        avHtml +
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
      var actEl = document.getElementById("drawerNewApAction");
      var payload = {};
      if (picEl && picEl.value) payload.pic = picEl.value;
      if (actEl && actEl.value) payload.action = actEl.value;
      var ap = window.SPT_SELECTORS.createActionPlanForProblem(problemId, payload);
      if (window.SPT_APP.renderSummaryDashboardCards) window.SPT_APP.renderSummaryDashboardCards();
      renderProblemInventoryPage();
      openProblemDetailDrawer(problemId);
      if (window.SPT_APP.showToast) window.SPT_APP.showToast("Action Plan " + ap.id + " (" + ap.action + ") berhasil dibuat untuk " + problemId);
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
  function setActionPlanViewMode(mode) {
    apState.viewMode = (mode === "ap") ? "ap" : "block";
    var bBlk = document.getElementById("btnApViewBlock");
    var bAp = document.getElementById("btnApViewAp");
    if (bBlk) bBlk.classList.toggle("active", apState.viewMode === "block");
    if (bAp) bAp.classList.toggle("active", apState.viewMode === "ap");
    renderActionPlanMonitoringPage(1);
  }

  function renderPriorityBadgeHtml(pNum, pScore, isCompleted) {
    if (isCompleted || !pScore) {
      return '<span style="display:inline-block;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;background:#F1F5F9;color:#64748B;border:1px solid #CBD5E1;">Selesai</span>';
    }
    var n = pNum || 4;
    var pStyle = n === 1
      ? 'background:#FEE2E2;color:#DC2626;border:1px solid #FCA5A5;'
      : (n === 2 || n === 3
        ? 'background:#FFEDD5;color:#C2410C;border:1px solid #FDBA74;'
        : 'background:#DCFCE7;color:#15803D;border:1px solid #86EFAC;');
    return '<span style="display:inline-block;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;' + pStyle + '" title="Skor Matriks Prioritas: ' + pScore + ' (Due Date + % Volume + Timeframe)">P' + n + ' (' + pScore + ')</span>';
  }

  function openBlockActionPlanDrawer(blockKey) {
    if (!window.SPT_SELECTORS) return;
    var data = window.SPT_SELECTORS.getDashboardSelectors(getGlobalFilters());
    var blk = (data.actionPlans.blockRecords || []).find(function (b) { return b.blockKey === blockKey; });
    if (!blk) return;

    var drawer = document.getElementById("actionDrawer");
    var backdrop = document.getElementById("drawerBackdrop");
    var idBadge = document.getElementById("drawerIdBadge");
    var titleEl = document.getElementById("drawerTitle");
    var body = document.getElementById("drawerBody");
    if (!drawer || !backdrop || !body) return;

    if (idBadge) idBadge.textContent = blk.block;
    if (titleEl) titleEl.textContent = "Kelompok Masalah & Tindak Lanjut · Blok " + blk.block + " (" + blk.division + ")";

    var groups = Array.isArray(blk.groups) ? blk.groups : [];
    var statusMetaMap = {
      belum_direncanakan: { label: "Belum Direncanakan", cls: "status-belum", border: "#DC2626" },
      scheduled: { label: "Sudah Direncanakan", cls: "status-belum", border: "#64748B" },
      in_progress: { label: "Sedang Dikerjakan", cls: "status-pengerjaan", border: "#2563EB" },
      completed: { label: "Selesai", cls: "status-selesai", border: "#059669" }
    };

    var groupCardsHtml = groups.length === 0
      ? '<div class="drawer-box" style="color:#64748B;font-size:11.5px;">Belum ada kelompok masalah di blok ini.</div>'
      : groups.map(function (g) {
          var sm = statusMetaMap[g.status] || statusMetaMap.belum_direncanakan;
          var a = g.actionPlan;
          var dec = (g.unit === "Ha" && g.totalVolume < 1) ? 2 : 1;
          var mergeTag = g.isMerged
            ? ' <span style="font-size:10px;background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;border-radius:4px;padding:1px 5px;font-weight:700;">' + g.problemIds.length + ' temuan digabung</span>'
            : '';
          var dlTag = g.hasDeadlineUpdate
            ? ' <span style="font-size:10px;background:#FEF3C7;color:#92400E;border:1px solid #FDE68A;border-radius:4px;padding:1px 5px;font-weight:700;">Deadline diperbarui</span>'
            : '';

          var apSummaryHtml = a
            ? '<div style="font-size:11px;color:#334155;margin:5px 0;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:5px;padding:6px 8px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><strong>' + a.id + ' — ' + a.action + '</strong>' + renderPriorityBadgeHtml(a.matrixPriority, a.priorityScore, a.stage === "completed") + '</div>' +
                '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:3px;color:#475569;">' +
                  '<span>Realisasi: <strong>' + fmt(a.actualVolume, dec) + ' / ' + fmt(a.targetVolume, dec) + ' ' + a.unit + ' (' + a.progress + '%)</strong></span>' +
                  '<span>Deadline: <strong>' + (a.targetDate || "—") + '</strong> · PIC: <strong>' + a.pic + '</strong></span>' +
                '</div>' +
              '</div>'
            : '<div style="font-size:11px;color:#991B1B;margin:5px 0;background:#FEF2F2;border:1px solid #FECACA;border-radius:5px;padding:6px 8px;">' +
                'Belum ada rencana Tindak Lanjut untuk kelompok masalah ini (total volume: <strong>' + fmt(g.totalVolume, dec) + ' ' + g.unit + '</strong>).' +
              '</div>';

          var probRowsHtml = (g.problems || []).map(function (pr) {
            var pDec = (pr.unit === "Ha" && pr.volume < 1) ? 2 : 1;
            return '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;font-size:11px;background:#FFFFFF;padding:5px 7px;border-radius:4px;border:1px solid #E2E8F0;cursor:pointer;" onclick="window.SPT_APP.openProblemDetailDrawer(\'' + pr.id + '\')">' +
              '<div style="min-width:0;">' +
                '<div><strong style="color:#2563EB;">' + pr.id + '</strong> · ' + pr.identifiedDate + ' · <small style="color:#64748B;">' + pr.severityLevel + ' (' + pr.severity + ')</small></div>' +
                (pr.note ? '<div style="font-size:10px;color:#64748B;margin-top:1px;">' + pr.note + '</div>' : '') +
              '</div>' +
              '<strong style="white-space:nowrap;">' + fmt(pr.volume, pDec) + ' ' + pr.unit + '</strong>' +
            '</div>';
          }).join("");

          var historyList = Array.isArray(g.changeHistory) ? g.changeHistory : [];
          var historyHtml = historyList.length === 0 ? "" : (
            '<div style="margin-top:6px;padding:5px 7px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:5px;font-size:10.5px;color:#78350F;">' +
              '<strong style="display:block;margin-bottom:2px;">Riwayat Perubahan Tindak Lanjut &amp; Deadline:</strong>' +
              historyList.map(function (h) {
                return '<div style="padding:1px 0;">• <strong>' + (h.date || "—") + '</strong> — ' + h.detail + '</div>';
              }).join("") +
            '</div>'
          );

          var ctaBtn = a
            ? '<button type="button" class="btn-primary" style="font-size:11px;padding:4px 9px;" onclick="window.SPT_APP.openActionPlanDetailDrawer(\'' + a.id + '\')">Update Realisasi &amp; Detail Tindak Lanjut &rarr;</button>'
            : '<button type="button" class="btn-secondary" style="font-size:11px;padding:4px 9px;border-color:#DC2626;color:#DC2626;" onclick="window.SPT_APP.openProblemDetailDrawer(\'' + g.problemIds[0] + '\')">+ Buat Tindak Lanjut Kelompok Ini</button>';

          return '<div class="drawer-box" style="margin-bottom:10px;border-left:3px solid ' + sm.border + ';">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<div><strong>' + g.categoryName + '</strong>' + mergeTag + dlTag + '</div>' +
              '<span class="badge-status ' + sm.cls + '">' + sm.label + '</span>' +
            '</div>' +
            apSummaryHtml +
            '<div style="margin-top:6px;display:flex;flex-direction:column;gap:4px;">' + probRowsHtml + '</div>' +
            historyHtml +
            '<div style="margin-top:7px;">' + ctaBtn + '</div>' +
          '</div>';
        }).join("");

    body.innerHTML =
      '<div class="drawer-section">' +
        '<div class="drawer-grid-2">' +
          '<div class="drawer-box"><small>Progress Blok (100% = Semua Selesai)</small><strong>' + blk.completedProblems + ' / ' + blk.totalProblems + ' temuan (' + blk.progressPct + '%)</strong></div>' +
          '<div class="drawer-box"><small>Prioritas &amp; Kelompok Masalah</small><div style="display:flex;align-items:center;gap:6px;margin-top:2px;">' + renderPriorityBadgeHtml(blk.matrixPriority, blk.priorityScore, blk.blockStage === "completed") + '<strong>' + blk.totalGroups + ' kelompok</strong></div></div>' +
        '</div>' +
        '<div class="tbl-prog-track" style="height:8px;margin-top:8px;"><div class="tbl-prog-fill bg-blue" style="width:' + blk.progressPct + '%;"></div></div>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<span class="drawer-section-title">Kelompok Masalah per Kategori di Blok ' + blk.block + '</span>' +
        groupCardsHtml +
      '</div>';

    drawer.classList.add("open");
    backdrop.classList.add("open");
  }

  function renderActionPlanMonitoringPage(pageArg) {
    if (!window.SPT_SELECTORS) return;
    if (typeof pageArg === "number") apState.page = Math.max(1, pageArg);

    var data = window.SPT_SELECTORS.getDashboardSelectors(getGlobalFilters());
    var ap = data.actionPlans;
    var dl = data.deadlines;
    var isBlockMode = (apState.viewMode !== "ap");

    var setEl = function (id, val) { var e = document.getElementById(id); if (e) e.textContent = val; };
    var thead = document.getElementById("apMonitoringTableHead");
    var tbody = document.getElementById("apMonitoringTableBody");
    var q = (document.getElementById("apSearchInput") ? document.getElementById("apSearchInput").value : "").toLowerCase().trim();
    var stageF = document.getElementById("apFilterStage") ? document.getElementById("apFilterStage").value : "all";
    var dlF = document.getElementById("apFilterDeadline") ? document.getElementById("apFilterDeadline").value : "all";

    if (isBlockMode) {
      var bSum = ap.blockSummary || { totalBlocks: 0, completedBlocks: 0, inProgressBlocks: 0, withoutApBlocks: 0, overdueBlocks: 0, completionPct: 0 };
      setEl("apKpiTotalLbl", "Total Blok");
      setEl("apKpiSchedLbl", "Belum Ada Tindak Lanjut");
      setEl("apKpiInProgLbl", "Dalam Proses");
      setEl("apKpiCompLbl", "Selesai 100%");
      setEl("apKpiOverdueLbl", "Blok Lewat Tenggat");
      setEl("apKpiTotal", bSum.totalBlocks);
      setEl("apKpiPct", bSum.completionPct != null ? "(" + fmt(bSum.completionPct, 1) + "%)" : "(—)");
      setEl("apKpiScheduled", bSum.withoutApBlocks);
      setEl("apKpiInProgress", bSum.inProgressBlocks);
      setEl("apKpiCompleted", bSum.completedBlocks);
      setEl("apKpiOverdue", bSum.overdueBlocks);
      setEl("apTabBadgeCount", bSum.totalBlocks);

      if (thead) {
        thead.innerHTML = '<tr>' +
          '<th style="cursor:pointer;" onclick="window.SPT_APP.sortActionPlanTable(\'block\')">Estate · Divisi · Blok &#8597;</th>' +
          '<th>Tindak Lanjut &amp; Kategori</th>' +
          '<th style="text-align:center;">Problem Selesai</th>' +
          '<th style="width:130px;cursor:pointer;" onclick="window.SPT_APP.sortActionPlanTable(\'progress\')">Progress Blok &#8597;</th>' +
          '<th style="text-align:center;cursor:pointer;" onclick="window.SPT_APP.sortActionPlanTable(\'priority\')">Prioritas &#8597;</th>' +
          '<th>Tenggat Terdekat</th>' +
          '<th>Status Blok</th>' +
          '<th style="text-align:center;">Detail</th>' +
        '</tr>';
      }

      var bRows = (ap.blockRecords || []).filter(function (b) {
        if (stageF === "scheduled" && b.scheduledProblems === 0 && b.withoutApProblems === 0) return false;
        if (stageF === "in_progress" && b.blockStage !== "in_progress") return false;
        if (stageF === "completed" && b.blockStage !== "completed") return false;
        if (dlF === "overdue" && b.overdueCount === 0) return false;
        if (q) {
          var hay = (b.block + " " + b.division + " " + b.categories.join(" ") + " " + b.problems.map(function (x) { return x.id; }).join(" ")).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      bRows.sort(function (a, b) {
        if (apState.sortKey === "progress") return (a.progressPct - b.progressPct) * apState.sortDir;
        if (apState.sortKey === "block") return a.block.localeCompare(b.block) * apState.sortDir;
        if (apState.sortKey === "priority") return ((b.priorityScore || 0) - (a.priorityScore || 0)) * apState.sortDir;
        return ((b.priorityScore || 0) - (a.priorityScore || 0)) || (a.progressPct - b.progressPct);
      });

      setEl("apTableCountBadge", "Menampilkan " + bRows.length + " Blok (" + ap.total + " Tindak Lanjut)");
      var totalPagesB = Math.max(1, Math.ceil(bRows.length / apState.pageSize));
      if (apState.page > totalPagesB) apState.page = totalPagesB;
      var bSlice = bRows.slice((apState.page - 1) * apState.pageSize, apState.page * apState.pageSize);

      if (tbody) {
        if (bSlice.length === 0) {
          tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:20px;color:#94A3B8;">Tidak ada blok yang cocok.</td></tr>';
        } else {
          tbody.innerHTML = bSlice.map(function (b) {
            var stLbl = b.blockStage === "completed" ? "Selesai 100%" : (b.blockStage === "without_ap" ? "Belum Ada Tindak Lanjut" : "Dalam Proses");
            var stCls = b.blockStage === "completed" ? "status-selesai" : (b.blockStage === "without_ap" ? "status-belum" : "status-pengerjaan");
            var dlTxt = b.overdueCount > 0
              ? '<span class="badge-status-overdue">' + b.overdueCount + ' Tindak Lanjut lewat tenggat</span>'
              : (b.targetDate || "—");
            var catPreview = b.categories.slice(0, 2).join(", ") + (b.categories.length > 2 ? " +" + (b.categories.length - 2) : "");
            return '<tr style="cursor:pointer;" onclick="window.SPT_APP.openBlockActionPlanDrawer(\'' + b.blockKey + '\')">' +
              '<td>TNKE · ' + b.division + ' · <strong>' + b.block + '</strong></td>' +
              '<td><strong>' + b.actionPlanCount + ' Tindak Lanjut</strong> <small style="color:#64748B;">(' + catPreview + ')</small></td>' +
              '<td style="text-align:center;"><strong>' + b.completedProblems + ' / ' + b.totalProblems + '</strong> <small style="color:#64748B;">problem</small></td>' +
              '<td><div class="tbl-progress-cell"><div class="tbl-prog-track"><div class="tbl-prog-fill bg-blue" style="width:' + b.progressPct + '%;"></div></div><span>' + b.progressPct + '%</span></div></td>' +
              '<td style="text-align:center;">' + renderPriorityBadgeHtml(b.matrixPriority, b.priorityScore, b.blockStage === "completed") + '</td>' +
              '<td>' + dlTxt + '</td>' +
              '<td><span class="badge-status ' + stCls + '">' + stLbl + '</span></td>' +
              '<td style="text-align:center;"><button type="button" class="btn-secondary" style="padding:2px 8px;font-size:11px;">Drill-Down &rarr;</button></td>' +
            '</tr>';
          }).join("");
        }
      }
      renderPagination("apPaginationWrap", apState.page, apState.pageSize, bRows.length, "renderActionPlanMonitoringPage");
      return;
    }

    setEl("apKpiTotalLbl", "Total Tindak Lanjut");
    setEl("apKpiSchedLbl", "Dijadwalkan");
    setEl("apKpiInProgLbl", "Dikerjakan");
    setEl("apKpiCompLbl", "Selesai");
    setEl("apKpiOverdueLbl", "Lewat Tenggat");
    setEl("apKpiTotal", ap.total);
    setEl("apKpiPct", ap.completionPct != null ? "(" + fmt(ap.completionPct, 1) + "%)" : "(—)");
    setEl("apKpiScheduled", ap.scheduled);
    setEl("apKpiInProgress", ap.inProgress);
    setEl("apKpiCompleted", ap.completed);
    setEl("apKpiOverdue", dl.overdue);
    setEl("apTabBadgeCount", ap.total);

    if (thead) {
      thead.innerHTML = '<tr>' +
        '<th style="cursor:pointer;" onclick="window.SPT_APP.sortActionPlanTable(\'id\')">ID Tindak Lanjut &#8597;</th>' +
        '<th>Problem Terkait</th>' +
        '<th style="cursor:pointer;" onclick="window.SPT_APP.sortActionPlanTable(\'block\')">Estate · Divisi · Blok &#8597;</th>' +
        '<th>Tindakan</th>' +
        '<th style="text-align:right;">Target &amp; Realisasi</th>' +
        '<th style="width:110px;cursor:pointer;" onclick="window.SPT_APP.sortActionPlanTable(\'progress\')">Progress &#8597;</th>' +
        '<th style="text-align:center;cursor:pointer;" onclick="window.SPT_APP.sortActionPlanTable(\'priority\')">Prioritas &#8597;</th>' +
        '<th>PIC</th>' +
        '<th style="cursor:pointer;" onclick="window.SPT_APP.sortActionPlanTable(\'targetDate\')">Deadline &#8597;</th>' +
        '<th>Status Eksekusi</th>' +
        '<th style="text-align:center;">Detail</th>' +
      '</tr>';
    }

    var rows = ap.records.filter(function (r) {
      if (stageF !== "all" && r.stage !== stageF) return false;
      if (dlF !== "all" && r.deadlineBucket !== dlF) return false;
      if (q) {
        var pIdsStr = Array.isArray(r.problemIds) ? r.problemIds.join(" ") : r.problemId;
        var hay = (r.id + " " + pIdsStr + " " + r.block + " " + r.action + " " + r.pic).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    rows.sort(function (a, b) {
      if (apState.sortKey === "progress") return (a.progress - b.progress) * apState.sortDir;
      if (apState.sortKey === "priority") return ((b.priorityScore || 0) - (a.priorityScore || 0)) * apState.sortDir;
      return String(a[apState.sortKey] || "").localeCompare(String(b[apState.sortKey] || "")) * apState.sortDir;
    });

    setEl("apTableCountBadge", "Menampilkan " + rows.length + " Action Plan");

    var totalPages = Math.max(1, Math.ceil(rows.length / apState.pageSize));
    if (apState.page > totalPages) apState.page = totalPages;
    var slice = rows.slice((apState.page - 1) * apState.pageSize, apState.page * apState.pageSize);

    var tbody = document.getElementById("apMonitoringTableBody");
    if (tbody) {
      if (slice.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;padding:20px;color:#94A3B8;">Tidak ada Tindak Lanjut yang cocok.</td></tr>';
      } else {
        tbody.innerHTML = slice.map(function (r) {
          var stLabel = r.stage === "completed" ? "Selesai" : (r.stage === "scheduled" ? "Dijadwalkan" : "Dikerjakan");
          var stCls = r.stage === "completed" ? "status-selesai" : (r.stage === "scheduled" ? "status-belum" : "status-pengerjaan");
          var dlBadge = r.deadlineBucket === "overdue" ? '<span class="badge-status-overdue">' + r.deadlineLabel + '</span>'
            : (r.deadlineBucket === "due_soon" ? '<span class="badge-status-due">' + r.deadlineLabel + '</span>' : (r.targetDate || "Tanpa deadline"));
          var acv = r.askepClosureVerification;
          var qcApFlag = "";
          if (acv && acv.status === "Lulus Standar Hasil") {
            var apRole = acv.reviewerRole || "Askep";
            qcApFlag = '<div><span style="display:inline-block;margin-top:3px;font-size:9.5px;font-weight:700;color:#15803D;background:#DCFCE7;border:1px solid #86EFAC;border-radius:999px;padding:1px 6px;">✓ QC ' + apRole + '</span></div>';
          } else if (acv && acv.status === "Perlu Perbaikan Hasil") {
            var apRoleFix = acv.reviewerRole || "Askep";
            qcApFlag = '<div><span style="display:inline-block;margin-top:3px;font-size:9.5px;font-weight:700;color:#DC2626;background:#FEE2E2;border:1px solid #FCA5A5;border-radius:999px;padding:1px 6px;" title="Permintaan review Askep/Manager; keputusan revisi atau abaikan ada pada Asisten">! Review ' + apRoleFix + '</span></div>';
          }
          var pIdsArr = Array.isArray(r.problemIds) && r.problemIds.length ? r.problemIds : [r.problemId];
          var probCellLabel = pIdsArr.length > 1 ? (pIdsArr[0] + ' <small style="color:#64748B;">(+' + (pIdsArr.length - 1) + ')</small>') : pIdsArr[0];
          return '<tr style="cursor:pointer;" onclick="window.SPT_APP.openActionPlanDetailDrawer(\'' + r.id + '\')">' +
            '<td><strong>' + r.id + '</strong></td>' +
            '<td onclick="event.stopPropagation(); window.SPT_APP.openProblemFromActionPlan(\'' + pIdsArr[0] + '\')"><a href="javascript:void(0)" style="color:#2563EB;font-weight:600;">' + probCellLabel + '</a></td>' +
            '<td onclick="event.stopPropagation(); window.SPT_APP.focusBlockOnProblemMap(\'' + r.division + '\', \'' + r.block + '\')">TNKE · ' + r.division + ' · <strong>' + r.block + '</strong></td>' +
            '<td>' + r.action + '</td>' +
            '<td style="text-align:right;">' + fmt(r.actualVolume, 1) + ' / ' + fmt(r.targetVolume, 1) + ' ' + r.unit + '</td>' +
            '<td><div class="tbl-progress-cell"><div class="tbl-prog-track"><div class="tbl-prog-fill bg-blue" style="width:' + r.progress + '%;"></div></div><span>' + r.progress + '%</span></div></td>' +
            '<td style="text-align:center;">' + renderPriorityBadgeHtml(r.matrixPriority, r.priorityScore, r.stage === "completed") + '</td>' +
            '<td>' + r.pic + '</td>' +
            '<td>' + dlBadge + '</td>' +
            '<td><span class="badge-status ' + stCls + '">' + stLabel + '</span>' + qcApFlag + '</td>' +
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

    var catForPhoto = prob ? prob.categoryName : ap.action;
    var photoBefore = getSamplePhotoForCategory(catForPhoto, ap.id);
    var photoProg = getSamplePhotoForCategory(catForPhoto, String(parseInt(ap.id.replace(/\D/g, ""), 10) + 1));
    var photoAfter = getSamplePhotoForCategory(catForPhoto, String(parseInt(ap.id.replace(/\D/g, ""), 10) + 2));

    var acv = ap.askepClosureVerification;
    var acvHtml = !acv
      ? '<div class="drawer-box" style="background:#F8FAFC;color:#64748B;font-size:11.5px;">Belum ada QC standar hasil dari Askep atau EM (opsional &middot; bukan syarat wajib).</div>'
      : (function () {
          var acvColor = acv.status === "Lulus Standar Hasil"
            ? "background:#DCFCE7;color:#15803D;border:1px solid #86EFAC;"
            : "background:#FEE2E2;color:#DC2626;border:1px solid #FCA5A5;";
          return '<div class="drawer-box" style="border-left:3px solid ' + (acv.status === "Perlu Perbaikan Hasil" ? "#DC2626" : "#16A34A") + ';">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">' +
              '<strong>' + acv.verifiedBy + '</strong>' +
              '<span style="font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:999px;' + acvColor + '">' + acv.status + '</span>' +
            '</div>' +
            '<div style="font-size:11.5px;margin-bottom:6px;"><span style="color:#64748B;">Tanggal Verifikasi:</span> <strong>' + (acv.verifiedDate || '—') + '</strong></div>' +
            '<div style="font-size:11.5px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;padding:7px 9px;color:#334155;">' +
              '<strong>Standar Hasil &amp; Komentar:</strong><br/>' + acv.comment +
            '</div>' +
            '<div style="margin-top:6px;font-size:10px;color:#64748B;">Flag QC Askep/EM bersifat opsional; tindak lanjut (revisi/abaikan) ditentukan oleh Asisten.</div>' +
          '</div>';
        })();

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
        '<span class="drawer-section-title">Dokumentasi Sebelum · Proses · Sesudah (Sampel Lapangan)</span>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">' +
          '<div onclick="window.SPT_APP.openPhotoLightbox(\'' + photoBefore.url + '\', \'' + ap.id + ' — Foto Sebelum\', \'Sampel: ' + photoBefore.file + '\')" style="cursor:pointer;border:1px solid #E2E8F0;border-radius:7px;overflow:hidden;background:#F8FAFC;">' +
            '<img src="' + photoBefore.url + '" alt="Sebelum" style="width:100%;height:78px;object-fit:cover;display:block;" />' +
            '<div style="padding:4px;text-align:center;font-size:10px;color:#334155;font-weight:600;">Sebelum</div>' +
          '</div>' +
          '<div onclick="window.SPT_APP.openPhotoLightbox(\'' + photoProg.url + '\', \'' + ap.id + ' — Foto Proses\', \'Sampel: ' + photoProg.file + '\')" style="cursor:pointer;border:1px solid #E2E8F0;border-radius:7px;overflow:hidden;background:#F8FAFC;">' +
            '<img src="' + photoProg.url + '" alt="Proses" style="width:100%;height:78px;object-fit:cover;display:block;" />' +
            '<div style="padding:4px;text-align:center;font-size:10px;color:#334155;font-weight:600;">Proses</div>' +
          '</div>' +
          '<div onclick="window.SPT_APP.openPhotoLightbox(\'' + photoAfter.url + '\', \'' + ap.id + ' — Foto Sesudah\', \'Sampel: ' + photoAfter.file + '\')" style="cursor:pointer;border:1px solid #E2E8F0;border-radius:7px;overflow:hidden;background:#F8FAFC;">' +
            '<img src="' + photoAfter.url + '" alt="Sesudah" style="width:100%;height:78px;object-fit:cover;display:block;" />' +
            '<div style="padding:4px;text-align:center;font-size:10px;color:#334155;font-weight:600;">Sesudah</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<span class="drawer-section-title">Verifikasi Penyelesaian &amp; Standar Hasil (Askep / EM)</span>' +
        acvHtml +
      '</div>' +
      (ap.stage !== "completed"
        ? '<div class="drawer-section"><button type="button" class="btn-primary" style="width:100%;" onclick="window.SPT_APP.completeActionPlanAndRefresh(\'' + ap.id + '\')">✓ Tandai Action Plan Selesai</button></div>'
        : '<div class="drawer-section"><div class="drawer-box" style="background:#F0FDF4;color:#059669;text-align:center;font-weight:700;">Action Plan telah selesai' + (prob ? ' · Problem ' + prob.id + ' ditutup' : '') + '</div></div>');

    drawer.classList.add("open");
    backdrop.classList.add("open");
  }

  function submitAskepProblemVerification(problemId, status) {
    if (!window.SPT_SELECTORS) return;
    var cEl = document.getElementById("askepProbCommentInput");
    var vEl = document.getElementById("askepProbVolInput");
    var comment = cEl ? cEl.value.trim() : "";
    var vol = vEl ? parseFloat(vEl.value) : null;
    window.SPT_SELECTORS.verifyProblemByAskep(problemId, status, comment || undefined, vol);
    openProblemDetailDrawer(problemId);
    if (window.SPT_APP.showToast) window.SPT_APP.showToast("Verifikasi Askep untuk " + problemId + ": " + status);
  }

  function submitAskepActionVerification(apId, status) {
    if (!window.SPT_SELECTORS) return;
    var cEl = document.getElementById("askepApCommentInput");
    var comment = cEl ? cEl.value.trim() : "";
    window.SPT_SELECTORS.verifyActionPlanByAskep(apId, status, comment || undefined);
    openActionPlanDetailDrawer(apId);
    if (window.SPT_APP.showToast) window.SPT_APP.showToast("Verifikasi Standar Hasil Askep untuk " + apId + ": " + status);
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
    if (!window.SPT_SELECTORS || !document.getElementById("qsTableBody")) return;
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
    prodUnit = (unit === "yph_m") ? "yph_m" : "yph_12";
    var grp = document.getElementById("prodUnitToggleGroup");
    if (grp) {
      grp.querySelectorAll(".btn-basis-pill").forEach(function (b) {
        if (b.getAttribute("data-unit") === prodUnit) b.classList.add("active");
        else b.classList.remove("active");
      });
    }
    renderProductionMonthlyPage();
  }

  var PROD_TIER_COLORS = [
    { bg: "#FEE2E2", text: "#B91C1C", accent: "#EF4444", border: "#FCA5A5" }, // <60% Red
    { bg: "#FFEDD5", text: "#C2410C", accent: "#F97316", border: "#FDBA74" }, // 60-<70% Orange
    { bg: "#FEF3C7", text: "#B45309", accent: "#F59E0B", border: "#FDE68A" }, // 70-<80% Amber
    { bg: "#ECFCCB", text: "#3F6212", accent: "#84CC16", border: "#BEF264" }, // 80-<90% Lime
    { bg: "#D1FAE5", text: "#047857", accent: "#10B981", border: "#6EE7B7" }, // 90-<100% Emerald
    { bg: "#BBF7D0", text: "#14532D", accent: "#15803D", border: "#4ADE80" }  // >=100% Deep Green
  ];

  function getProdTierColor(pct) {
    if (pct == null || isNaN(pct)) return { bg: "#F8FAFC", text: "#475569", accent: "#94A3B8", border: "#E2E8F0" };
    if (pct < 60) return PROD_TIER_COLORS[0];
    if (pct < 70) return PROD_TIER_COLORS[1];
    if (pct < 80) return PROD_TIER_COLORS[2];
    if (pct < 90) return PROD_TIER_COLORS[3];
    if (pct < 100) return PROD_TIER_COLORS[4];
    return PROD_TIER_COLORS[5];
  }

  function renderProductionMonthlyPage() {
    if (!window.SPT_SELECTORS) return;
    var f = getGlobalFilters();
    var dashSel = window.SPT_SELECTORS.getDashboardSelectors(f);
    var pSel = window.SPT_SELECTORS.getProductionSelectors(f.division, f.period, dashSel.activeProblemsByBlock);
    var sum = pSel.summary;

    var setEl = function (id, val) { var e = document.getElementById(id); if (e) e.textContent = val; };

    if (prodUnit === "yph_m") {
      var mGapYph = (sum.potMonthlyYph != null && sum.monthlyYph != null) ? Math.max(0, sum.potMonthlyYph - sum.monthlyYph) : null;
      var mGapPct = sum.actualPct != null ? Math.max(0, 100 - sum.actualPct) : null;
      setEl("pmKpiAktual", fmt(sum.monthlyYph, 2) + " ton/ha");
      setEl("pmKpiAktualSub", fmt(sum.actualPct, 1) + "% dari Potensi · Bulanan");
      setEl("pmKpiProyeksi", fmt(sum.projMonthlyYph, 2) + " ton/ha");
      setEl("pmKpiProyeksiSub", fmt(sum.projPct, 1) + "% dari Potensi · Bulanan");
      setEl("pmKpiPotensi", fmt(sum.potMonthlyYph, 2) + " ton/ha");
      setEl("pmKpiPotensiSub", "100,0% · Potensi bulanan");
      setEl("pmKpiGap", mGapYph != null ? (fmt(mGapYph, 2) + " ton/ha") : "N/A");
      setEl("pmKpiGapSub", (mGapPct != null ? fmt(mGapPct, 1) + "% · " : "") + "Potensi − Aktual");
      setEl("pmChartUnitBadge", "YPH Bulanan (ton/ha)");
      setEl("pmColActual", "YPH Aktual");
      setEl("pmColProj", "YPH Proyeksi");
      setEl("pmColPot", "Potensi Bln");
      setEl("pmColGap", "Gap (%)");
    } else {
      setEl("pmKpiAktual", sum.rolling12mYph != null ? (fmt(sum.rolling12mYph, 2) + " ton/ha") : "N/A");
      setEl("pmKpiAktualSub", sum.rolling12mActualPct != null ? (fmt(sum.rolling12mActualPct, 1) + "% dari Potensi · 12 bln") : "Akumulasi 12 bln / luas unik");
      setEl("pmKpiProyeksi", sum.rolling12mProjYph != null ? (fmt(sum.rolling12mProjYph, 2) + " ton/ha") : "N/A");
      setEl("pmKpiProyeksiSub", sum.rolling12mProjPct != null ? (fmt(sum.rolling12mProjPct, 1) + "% dari Potensi · 12 bln") : "Proyeksi 12 bln");
      setEl("pmKpiPotensi", sum.rolling12mPotYph != null ? (fmt(sum.rolling12mPotYph, 2) + " ton/ha") : "N/A");
      setEl("pmKpiPotensiSub", "100,0% · Potensi tahunan 12 bln");
      setEl("pmKpiGap", sum.rolling12mGapYph != null ? (fmt(sum.rolling12mGapYph, 2) + " ton/ha") : "N/A");
      setEl("pmKpiGapSub", (sum.rolling12mGapPct != null ? fmt(sum.rolling12mGapPct, 1) + "% · " : "") + "Potensi − Aktual 12 bln");
      setEl("pmChartUnitBadge", "YPH 12 Bulan (ton/ha)");
      setEl("pmColActual", "YPH 12 Bln");
      setEl("pmColProj", "Proyeksi 12 Bln");
      setEl("pmColPot", "Potensi 12 Bln");
      setEl("pmColGap", "Gap (%)");
    }

    // Monthly SVG chart
    var svg = document.getElementById("pmMonthlyChartSvg");
    if (svg && pSel.trendSeries) {
      var ts = pSel.trendSeries;
      var maxVal = prodUnit === "yph_m" ? 2.5 : 26;
      var html = "";
      [0, 0.25, 0.5, 0.75, 1].forEach(function (frac) {
        var val = maxVal * frac;
        var y = 165 - frac * 140;
        html += '<line x1="42" x2="508" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#E2E8F0"/>';
        html += '<text x="36" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" fill="#94A3B8" font-size="9.5">' + fmt(val, 1) + '</text>';
      });
      var step = 460 / Math.max(1, ts.length);
      ts.forEach(function (m, idx) {
        var x = 46 + idx * step;
        var vAct = prodUnit === "yph_m" ? (m.actualYph || 0) : (m.rolling12mYph || 0);
        var vProj = prodUnit === "yph_m" ? (m.projYph || 0) : (m.rolling12mProjYph || (m.potYph || 0) * 12);
        var hAct = Math.min(140, (vAct / maxVal) * 140);
        var hProj = Math.min(140, (vProj / maxVal) * 140);
        var bw = Math.max(6, Math.min(12, step * 0.34));
        var tt = m.label + " · " + fmt(m.actualTon, 0) + " ton · " + fmt(m.areaHa, 1) + " ha (proxy) · YPH " + fmt(prodUnit === "yph_12" ? m.rolling12mYph : m.actualYph, 2) + " t/ha";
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
        var actCell, projCell, potCell, gapVal;
        if (prodUnit === "yph_m") {
          actCell = fmt(it.actualYph, 2) + " t/ha";
          projCell = it.projYph != null ? (fmt(it.projYph, 2) + " t/ha") : "—";
          potCell = it.potYph != null ? (fmt(it.potYph, 2) + " t/ha") : "—";
          gapVal = it.gapPct != null ? (fmt(it.gapPct, 1) + "%") : "—";
        } else {
          actCell = it.rollingActualYph != null ? (fmt(it.rollingActualYph, 1) + " t/ha") : "—";
          projCell = it.rollingProjYph != null ? (fmt(it.rollingProjYph, 1) + " t/ha") : "—";
          potCell = it.rollingPotYph != null ? (fmt(it.rollingPotYph, 1) + " t/ha") : "—";
          gapVal = it.rollingGapPct != null ? (fmt(it.rollingGapPct, 1) + "%") : "—";
        }
        var tierPct = prodUnit === "yph_m" ? it.actualPct : it.rollingActualPct;
        var tc = getProdTierColor(tierPct);
        var probCount = it.activeProblems || 0;
        var clickAttr = pSel.comparisonMode === "block"
          ? 'onclick="window.SPT_APP.openProblemsForBlock(\'' + it.division + '\', \'' + it.label + '\')" title="Lihat problem terbuka blok ini"'
          : 'onclick="window.SPT_APP.goToProblemTaggingWithFilters({ division: \'' + it.label + '\' })" title="Lihat problem terbuka ' + it.label + '"';
        return '<tr style="cursor:pointer;" ' + clickAttr + '>' +
          '<td style="padding:6px 6px;"><strong>' + it.label + '</strong></td>' +
          '<td style="text-align:right;padding:6px 6px;">' + fmt(it.areaHa, 1) + '</td>' +
          '<td style="text-align:right;font-weight:700;color:' + tc.text + ';padding:6px 6px;">' + actCell + '</td>' +
          '<td style="text-align:right;color:#2563EB;padding:6px 6px;">' + projCell + '</td>' +
          '<td style="text-align:right;color:#475569;padding:6px 6px;">' + potCell + '</td>' +
          '<td style="text-align:right;color:#DC2626;font-weight:600;padding:6px 6px;">' + gapVal + '</td>' +
          '<td style="text-align:center;padding:6px 6px;">' + (probCount > 0 ? '<span class="badge-ent-prob">' + probCount + '</span>' : '<span style="color:#94A3B8;">0</span>') + '</td>' +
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

    var tbl = document.getElementById("bccrMatrixTable");
    if (!tbl) return;

    tbl.innerHTML =
      '<thead><tr>' +
        '<th>Divisi</th>' +
        mx.buckets.map(function (b, idx) {
          var c = PROD_TIER_COLORS[idx] || PROD_TIER_COLORS[0];
          return '<th style="text-align:center;background:' + c.bg + ';color:' + c.text + ';border-top:3px solid ' + c.accent + ';">' + b + '</th>';
        }).join("") +
        '<th style="text-align:right;">Total Blok</th>' +
      '</tr></thead>' +
      '<tbody>' +
        mx.rows.map(function (r) {
          return '<tr>' +
            '<td><strong>' + r.division + '</strong></td>' +
            r.counts.map(function (cnt, idx) {
              var c = PROD_TIER_COLORS[idx] || PROD_TIER_COLORS[0];
              var style = cnt > 0
                ? ('cursor:pointer;font-weight:700;color:' + c.text + ';background:' + c.bg + ';')
                : 'color:#94A3B8;background:#FAFAFA;';
              return '<td style="text-align:center;' + style + '" ' + (cnt > 0 ? 'onclick="window.SPT_APP.drilldownMatrixCell(\'' + r.division + '\',' + idx + ')" title="Klik untuk melihat ' + cnt + ' blok pada rentang ' + mx.buckets[idx] + '"' : '') + '>' + cnt + '</td>';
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
      setActionPlanViewMode: setActionPlanViewMode,
      openBlockActionPlanDrawer: openBlockActionPlanDrawer,
      sortActionPlanTable: sortActionPlanTable,
      openActionPlanDetailDrawer: openActionPlanDetailDrawer,
      completeActionPlanAndRefresh: completeActionPlanAndRefresh,
      submitAskepProblemVerification: submitAskepProblemVerification,
      submitAskepActionVerification: submitAskepActionVerification,
      openProblemFromActionPlan: openProblemFromActionPlan,
      exportActionPlanCsv: exportActionPlanCsv,
      renderQualitySamplingPage: renderQualitySamplingPage,
      setProdPageUnit: setProdPageUnit,
      renderProductionMonthlyPage: renderProductionMonthlyPage,
      drilldownMatrixCell: drilldownMatrixCell,
      openProblemsForBlock: openProblemsForBlock,
      openPhotoLightbox: openPhotoLightbox,
      closePhotoLightbox: closePhotoLightbox,
      goToProblemTaggingWithFilters: function (opts) {
        opts = opts || {};
        if (opts.division) {
          var dSel = document.getElementById("divisionFilter");
          if (dSel) {
            dSel.value = String(opts.division).toUpperCase();
            dSel.dispatchEvent(new Event("change"));
          }
        }
        window.SPT_APP.switchView("tagging");
        setTimeout(function () {
          populateProblemCategorySelect();
          var sInp = document.getElementById("ptSearchInput");
          var cSel = document.getElementById("ptFilterCategory");
          var stSel = document.getElementById("ptFilterStatus");
          var svSel = document.getElementById("ptFilterSensitivity");
          if (sInp) sInp.value = opts.search || opts.block || "";
          if (cSel) {
            var targetCat = opts.category || "all";
            var matchedVal = "all";
            if (targetCat !== "all") {
              var low = String(targetCat).toLowerCase().trim();
              for (var i = 0; i < cSel.options.length; i++) {
                var o = cSel.options[i];
                if (o.value.toLowerCase() === low || o.textContent.toLowerCase().trim() === low) {
                  matchedVal = o.value;
                  break;
                }
              }
            }
            cSel.value = matchedVal;
          }
          if (stSel) stSel.value = opts.status || "all";
          if (svSel) svSel.value = opts.sensitivity || "all";
          renderProblemInventoryPage(1);
        }, 40);
      },
      goToActionPlanWithFilters: function (opts) {
        opts = opts || {};
        if (opts.division) {
          var dSel = document.getElementById("divisionFilter");
          if (dSel) {
            dSel.value = String(opts.division).toUpperCase();
            dSel.dispatchEvent(new Event("change"));
          }
        }
        window.SPT_APP.switchView("action");
        setTimeout(function () {
          var sInp = document.getElementById("apSearchInput");
          var stSel = document.getElementById("apFilterStage");
          var dlSel = document.getElementById("apFilterDeadline");
          if (sInp) sInp.value = opts.search || opts.block || "";
          if (stSel) stSel.value = opts.stage || "all";
          if (dlSel) dlSel.value = opts.deadline || "all";
          renderActionPlanMonitoringPage(1);
          if (opts.openId) openActionPlanDetailDrawer(opts.openId);
        }, 40);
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
