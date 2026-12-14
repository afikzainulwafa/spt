# Smart Problem Tagging (SPT) — Panduan Developer

**Smart Problem Tagging (SPT)** adalah aplikasi mockup operasional perkebunan kelapa sawit **PT SMART Tbk** berbasis **static front-end** (Vanilla HTML5, CSS3, JavaScript murni + Leaflet lokal) **tanpa backend, build step, maupun framework runtime**.

Repositori ini mencakup:
1. **Dashboard Desktop** (`/`) — ringkasan eksekutif & operasional Estate **TNKE** (Observasi, Problem Teridentifikasi, Tindak Lanjut, Produksi & Proyeksi Recovery, Peta Geospasial, Problem Tagging, Action Plan).
2. **Aplikasi Mobile Lapangan** (`/aplikasi/`) — input aktivitas & tagging problem berbasis lokasi (*Activity-First, Map-First*), berbagi master data dan state transaksi dengan dashboard desktop.
3. **Timeline Arsitektur** (`/timeline.html`) — halaman terpisah untuk melihat roadmap & arsitektur sistem.

> [!IMPORTANT]
> Seluruh data transaksional di repositori ini adalah **data simulasi/mockup** untuk validasi konsep operasional, bukan data produksi backend.

---

## 1. Cara Menjalankan di Lokal

Jangan membuka `index.html` langsung lewat `file://` karena pembatasan CORS browser. Jalankan HTTP server statis dari root folder proyek:

```bash
python -m http.server 8088 --bind 127.0.0.1
```

Atau menggunakan Node:
```bash
npx -y serve .
```

### Entry Points
| Halaman | URL Lokal |
|---|---|
| **Dashboard Desktop** | `http://127.0.0.1:8088/` *(atau `http://127.0.0.1:8088/index.html#autologin`)* |
| **Aplikasi Mobile V1** | `http://127.0.0.1:8088/aplikasi/` |
| **Timeline Arsitektur** | `http://127.0.0.1:8088/timeline.html` |

### Kredensial Login Mockup (`sessionStorage`)
- **Username**: `admin_spt`
- **Password**: `SPT2026!`

*(Catatan deployment Vercel: pada `/aplikasi/`, gunakan path root-relative seperti `/foto/...` karena konfigurasi `cleanUrls: true` dapat menghilangkan trailing slash.)*

---

## 2. Arsitektur & Urutan Muat Script

Karena tidak memakai bundler (Vite/Webpack), komunikasi antar-modul dilakukan lewat global namespace (`window.*`). **Urutan `<script>` di `index.html` sangat penting**:

```text
1. leaflet.js                    → Engine peta lokal (tanpa CDN)
2. geo_utils.js                  → Ray-casting point-in-polygon, BBox index, utilitas PRNG
3. tnke_geojson.js               → Poligon blok master Estate TNKE (Polygon/MultiPolygon)
4. tnke_tracking_geojson.js      → Sampel polyline tracking lapangan
5. tnke_problem_tags_geojson.js  → Titik koordinat problem tags (valid di dalam poligon blok)
6. tnke_spt_problem_master_16.js → Master 16 kategori problem resmi SPT
7. tnke_action_plan_mockup.js    → Seed data Action Plan / Tindak Lanjut
8. tnke_master.js                → Master data blok/divisi/luas
9. tnke_store.js                 → State store TNKE (event & localStorage sync)
10. tnke_assessment_store.js     → State store observasi/assessment
11. skde_geojson.js              → Data legacy SKDE (tetap dimuat untuk kompatibilitas)
12. data.js                      → Helper dataset & generator deterministik
13. yield_service.js             → Kalkulasi moving yield & proyeksi legacy
14. dashboard_selectors.js       → **Single source of truth** KPI, filter, matriks & proyeksi
15. app.js                       → Controller UI desktop, render SVG chart, Leaflet & modal
16. phase2b_operational.js       → Modul operasional lanjutan
17. login.js                     → Overlay login mockup (sessionStorage)
```

### Struktur Folder Utama
```text
smartproblemtagging/
├── index.html                  # Shell utama Dashboard Desktop + semua modal pop-up
├── styles.css                  # Design system, grid card, animasi flip 3D, responsif
├── app.js                      # Controller UI utama (window.SPT_APP)
├── dashboard_selectors.js      # Selector layer & business logic (window.SPT_SELECTORS)
├── geo_utils.js                # Utilitas spasial (point-in-polygon)
├── tnke_*.js                   # Master data, GeoJSON & store Estate TNKE
├── yield_service.js            # Layanan yield 24 bulan
├── login.js                    # Controller autentikasi mockup
├── aplikasi/                   # Aplikasi Mobile V1 (entry point terpisah)
│   ├── index.html
│   └── app.js
├── foto/                       # Aset foto dokumentasi
├── tracking/                   # Data tracking GeoJSON & ringkasan CSV
├── timeline.html               # Halaman timeline standalone (salinan timeline_architecture.html)
└── README.md                   # Dokumentasi ini
```

---

## 3. Persistensi State (Browser Storage)

Tidak ada database server. Semua perubahan user disimpan di browser:

| Storage | Key | Fungsi |
|---|---|---|
| `localStorage` | `SPT_PROJECTION_CONFIG_V1` | Parameter configurable untuk engine Proyeksi Recovery (bobot Major/Minor, severity L/M/H, jeda timeframe, ramp-up, max recovery). |
| `localStorage` | `SPT_SHARED_TX_V1` | Sinkronisasi data transaksi bersama antara **Aplikasi Mobile** dan **Dashboard Desktop**. |
| `sessionStorage` | *(login session)* | Status login mockup (otomatis ter-reset saat tab/browser ditutup). |

Untuk mengembalikan parameter proyeksi ke default Excel, klik tombol **`⚙ Parameter` → `Reset Default (Excel)`** pada kartu **Proyeksi Recovery dari Tindak Lanjut**.

---

## 4. Logika Bisnis Inti (`dashboard_selectors.js`)

Seluruh angka di Dashboard (KPI card, donut chart, bar chart, modal, hingga proyeksi) **dihitung oleh `window.SPT_SELECTORS`** di `dashboard_selectors.js` agar konsisten lintas halaman.

### A. Progress Observasi & Cakupan
- Mengukur luas cakupan observasi unik (mencegah *double counting* area yang tumpang tindih / *overlapping* — yang dihitung adalah cakupan pertama).
- Pengelompokan progress blok pada **Penyelesaian per Divisi** menggunakan 5 rentang warna (*color grading* 20%):
  `0–<20%` · `20–<40%` · `40–<60%` · `60–<80%` · `80–100%` (hijau).
- Filter pada tab **Problem Teridentifikasi**: `Semua Blok` vs `Observasi 100%`.

### B. Master 16 Kategori Problem Resmi
Diakses lewat `SPT_SELECTORS.getMasterCategories()` — dipakai bersama di dashboard, peta, tabel, dan pop-up **`(i)`**. Setiap kategori memiliki:
- `id` & `name` (mis. `Pasar Pikul Semak`, `Underpruning`, `Areal Banjir / Tergenang`, dll.)
- `sensitivity`: `Major` atau `Minor`
- `timeframe`:
  - **Short Term** (default jeda **1 bulan**): dampak cepat (akses, panen, pruning).
  - **Long Term** (default jeda **6 bulan**): pemulihan menengah (gulma gawangan).
  - **Very Long Term** (default jeda **24 bulan**): pemulihan biologis/jangka panjang (hara, HPT, sisipan).
- `unit` (`Ha`, `Pkk`, atau `Unit`) dan `basis`.

### C. Validasi Spasial
Koordinat temuan divalidasi dengan `pointInPolygon` (`geo_utils.js` / `dashboard_selectors.js`) terhadap poligon GeoJSON asli blok **TNKE** sehingga titik tidak berada di luar blok.

### D. Matriks Prioritas Tindak Lanjut (Action Plan)
Terminologi UI menggunakan Bahasa Indonesia (`Tindak Lanjut`, `Tahapan Pelaksanaan`, `Status Tenggat`: *Lewat tenggat* / *Mendekati tenggat*).

Skor prioritas menggabungkan 3 indikator (`3` s.d. `9`):
- **Due Date**: `≤ 7 hari` = `3` · `> 7 hari` = `1`
- **% Volume**: `≤ 80%` = `3` · `> 80%` = `1`
- **Timeframe**: `Short Term` = `3` · `Long Term` = `2` · `Very Long Term` = `1`

Hasil tier: **P1** (`8–9`) · **P2** (`6–7`) · **P3** (`4–5`) · **P4** (`3`).

### E. Engine Proyeksi Recovery (Tindak Lanjut → Produksi)
Diimplementasikan di `SPT_SELECTORS.getActionPlanProjectionSelectors(division, periodStr, customCfg)`.
Model ini mengadopsi rumus sheet **`Problem_Input`** & **`Expected Yield Calc`** dari `Form_Monitoring_Performance.xlsm`, ditambah **koreksi ramp-up linear**:

1. **Aktual Baseline bersifat *immutable***: progress `Tindak Lanjut` **tidak pernah mengubah** angka produksi `Aktual`.
2. **Gap Blok**:
   `Gap Blok = max(0, Potensi - Aktual) × (maxGapRecoveryPct / 100)`
3. **Skor Problem (default mengikuti Excel)**:
   - Sensitivity: **`Major = 4,5`**, **`Minor = 0`**
   - Severity: **`Ringan (L) = 1,0`**, **`Sedang (M) = 1,5`**, **`Berat (H) = 2,0`**
   - `Skor Problem = (V×L + W×M + X×H) + Sensitivity`
   *(Jika data rincian L/M/H tidak tersedia, sistem memakai tingkat `severity` tunggal.)*
4. **Kontribusi Ter-capai**:
   `Achieved = (Skor Problem / Total Skor Blok) × Gap Blok × Progress AP%`
5. **Jeda Timeframe + Ramp-Up Linear (`÷ rampUpMonths`, default 12 bulan)**:
   `ramp(m) = (m ≤ lag) ? 0 : min(1, (m - lag) / rampUpMonths)`
   Setelah jeda timeframe selesai, dampak tidak melompat 100% seketika, melainkan naik bertahap linear hingga penuh selama `rampUpMonths` bulan.

**Default parameter (`DEFAULT_PROJ_CFG`):**
| Parameter | Key | Default |
|---|---|---:|
| Bobot Major | `majorWeight` | `4.5` |
| Bobot Minor | `minorWeight` | `0` |
| Severity Ringan / Sedang / Berat | `sevLight` / `sevModerate` / `sevHeavy` | `1.0` / `1.5` / `2.0` |
| Lag Short / Long / Very Long Term | `lagShortTerm` / `lagLongTerm` / `lagVeryLongTerm` | `1` / `6` / `24` bln |
| Durasi Ramp-Up | `rampUpMonths` | `12` bln |
| Maks. Recovery Gap | `maxGapRecoveryPct` | `100`% |

Semua parameter ini dapat diubah langsung oleh user lewat tombol **`⚙ Parameter`** (modal `#prodProjConfigModal`), dan rumus beserta tabel 16 kategori problem dapat dibuka lewat tombol **`(i)`** (modal `#prodProjInfoModal`).

---

## 5. Aplikasi Mobile Lapangan (`/aplikasi/`)

Entry point terpisah di `aplikasi/index.html` & `aplikasi/app.js`:
- **4 navigasi utama**: `Overview`, `Map` (basemap satellite ArcGIS World Imagery), `Aktivitas`, `Profil`.
- **Target harian**: `5,0 km` / `19,0 ha` (**Pencapaian Hari Ini**).
- **Input Problem Tagging**: mendukung input volume terpisah untuk *Ringan*, *Sedang*, dan *Berat* dengan kalkulasi total otomatis (1 record Problem → maks. 1 record Action Plan).
- Memakai **master blok, GeoJSON, dan 16 kategori problem yang sama** dengan dashboard desktop.

---

## 6. Verifikasi Cepat untuk Developer

Setelah mengubah file JS, lakukan syntax check dasar:
```bash
node --check dashboard_selectors.js
node --check app.js
node --check aplikasi/app.js
```

Untuk menguji output engine proyeksi tanpa browser (via Node VM), muat file `geo_utils.js`, seluruh `tnke_*.js`, `data.js`, `yield_service.js`, dan `dashboard_selectors.js`, lalu panggil:
```js
SPT_SELECTORS.getActionPlanProjectionSelectors('all', 'September 2026');
```
Pastikan `baselineActualYph` tetap konstan ketika parameter diubah dan kembali ke nilai default saat `SPT_SELECTORS.resetProjectionConfig()` dipanggil.
