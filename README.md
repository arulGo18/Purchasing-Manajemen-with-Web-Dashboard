# PURCHASING TOKO XYZ — Sistem Operasional & Executive Web Dashboard

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript ES Modules](https://img.shields.io/badge/JavaScript_ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![Google Sheets](https://img.shields.io/badge/Google_Sheets-34A853?style=for-the-badge&logo=googlesheets&logoColor=white)
![Google Apps Script](https://img.shields.io/badge/Google_Apps_Script-4285F4?style=for-the-badge&logo=googleappsscript&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

> [!TIP]
> **Live Demo (Vercel):** `[Segera Hadir — Tempel URL Deployment Vercel di sini]`  
> *(Contoh: `https://purchasing-manajemen-dashboard.vercel.app`)*

---

## Ringkasan & Latar Belakang Bisnis

Pada operasional divisi **Purchasing** (khususnya bisnis *florist, gift, & hampers* lintas kota), staf harian membutuhkan alat input yang cepat, fleksibel, dan kolaboratif untuk menangani siklus pesanan end-to-end:

> **Turun Data ke Mitra → Verifikasi Foto Hasil → Konfirmasi Foto Lokasi & Kirim → Pengajuan Pembayaran ke Finance**

Di sisi lain, manajemen membutuhkan ringkasan **omzet, biaya mitra (HPP), margin profit, status pelunasan, performa mitra, dan pelacakan kendala** secara cepat tanpa harus membuka banyak tab spreadsheet atau berisiko merusak rumus operasional.

Proyek ini menerapkan pendekatan ***Spreadsheet-as-a-Database*** yang dipadukan dengan **Executive Web Dashboard 100% Read-Only**:
- **Sisi Operasional (Google Sheets):** Tim Purchasing & Finance bekerja secara terstruktur pada 8 sheet terintegrasi (dengan validasi data, kode warna status, dan rumus agregasi otomatis ke master `Purchasing_360`).
- **Sisi Eksekutif (Web Dashboard SPA):** Antarmuka modern bertema *bright whitish-blue* tanpa *build-step* yang menarik data secara real-time melalui **Google Apps Script Read-Only JSON API**, lengkap dengan mekanisme cadangan otomatis (`data/snapshot.json`) sehingga dashboard tetap dapat diakses kapan saja tanpa risiko mengubah data sumber.

---

## Arsitektur Sistem

Diagram alur integrasi data dari sheet operasional Google Sheets hingga visualisasi pada Web Dashboard SPA:

```mermaid
flowchart LR
    subgraph GS_OPS["Sheet Operasional (Google Sheets)"]
        direction TB
        S1["Monitoring_PO"]
        S2["Database_Mitra"]
        S3["Standarisasi_Harga"]
        S4["Pengajuan_Pembayaran"]
        S5["Log_Revisi_Kendala"]
    end

    MASTER["Purchasing_360 - Master Auto-Sync (PK: No_PO)"]
    API["Google Apps Script - Read-Only JSON API (Code.gs)"]
    SNAP["data/snapshot.json (Automatic Fallback)"]
    WEB["Web Dashboard SPA (5 Menu: Ringkasan, Keuangan, PO 360, Mitra, Kendala)"]

    S1 --> MASTER
    S2 --> MASTER
    S3 --> MASTER
    S4 --> MASTER
    S5 --> MASTER

    MASTER --> API
    API -- "Live Mode (JSON)" --> WEB
    SNAP -. "Fallback Mode (Offline / API Kosong)" .-> WEB
```

---

## Galeri Tampilan Proyek

### 1. Executive Web Dashboard — Ringkasan Eksekutif
Tampilan utama Web Dashboard SPA 100% Read-Only bertema biru cerah keputihan yang menyajikan 5 KPI utama (*Total Omzet, Total Biaya Mitra, Total Profit Bersih, PO Selesai/Aktif, Tingkat Kendala*), grafik tren harian, distribusi status akhir PO, tabel prioritas **Perlu Perhatian Segera**, filter rentang tanggal global, dan tombol sinkronisasi data.

![Web Dashboard — Ringkasan Eksekutif](./view-project/monitoring-eks.png)

### 2. Google Sheets — Master `Purchasing_360` (Auto-Sync & Pencarian Cepat)
Master data terpusat bersifat *read-only* berbasis rumus dengan Primary Key `No_PO`. Dilengkapi **Panel Pencarian Cepat (sel B3)** untuk menampilkan profil lengkap satu pesanan hingga riwayat revisi/kendala dalam satu layar, serta tabel sinkronisasi otomatis lintas-sheet secara real-time.

![Google Sheets — Master Purchasing 360](./view-project/masterdata.png)

### 3. Google Sheets — `Monitoring_PO` (Operasional Harian)
Pusat pencatatan pesanan harian dari tim Tele/CS yang memantau status turun data ke mitra, perubahan produk beserta biaya tambahan, kalkulasi otomatis `Total_Harga_Mitra`, konfirmasi perubahan, hingga target dan realisasi upload foto hasil serta foto lokasi.

![Google Sheets — Monitoring PO](./view-project/monitoring-po.png)

### 4. Google Sheets — `Database_Mitra` (Direktori Mitra Nasional)
Master data 15 mitra *florist/gift* yang mencakup `ID_Mitra`, provinsi, kota/kabupaten, area cakupan layanan, nomor WhatsApp PIC, informasi rekening bank pembayaran, serta status keaktifan mitra.

![Google Sheets — Database Mitra](./view-project/db-mitra.png)

### 5. Google Sheets — `Standarisasi_Harga` (Matriks Tarif Resmi)
Daftar acuan resmi *Harga Standar Mitra* dan *Standar Biaya Tambahan* untuk 75 kombinasi (`15 Daerah_Tujuan × 5 Kategori_Produk`) yang menjadi sumber perhitungan otomatis (`SUMIFS`) pada sheet `Monitoring_PO` sekaligus pedoman negosiasi tarif.

![Google Sheets — Standarisasi Harga](./view-project/standar-harga.png)

### 6. Google Sheets — `Pengajuan_Pembayaran` (Pelacakan Tagihan ke Finance)
Pencatatan pengajuan pembayaran mitra ke tim Finance berdasarkan `No_PO` dengan penarikan otomatis nama mitra, rekening, nominal PO, biaya tambahan, total dibayarkan, pelacakan status (`Diajukan` → `Diproses Finance` → `Lunas`), tanggal transfer, hingga tautan bukti bayar.

![Google Sheets — Pengajuan Pembayaran](./view-project/payment.png)

### 7. Google Sheets — `Log_Revisi_Kendala` (Pelacakan SLA & Eskalasi)
Log terpisah untuk mencatat setiap pesanan yang mengalami **Perlu Revisi** (tahap `Foto Hasil`) atau **Ada Kendala** (tahap `Pengiriman`), lengkap dengan jenis kendala, uraian detail masalah, PIC Tele/CS penanggung jawab, dan status penyelesaian (`Open` vs. `Selesai`).

![Google Sheets — Log Revisi & Kendala](./view-project/revisi-kendala.png)

### 8. Google Sheets — `Panduan_&_SOP` (Buku Panduan Operasional Staf)
Dokumentasi internal langsung di dalam workbook yang menjelaskan ringkasan fungsi tiap sheet, waktu penggunaan operasional, aturan proteksi kolom rumus agar tidak tertimpa, SOP harian, kode warna status, dan checklist shift.

![Google Sheets — Panduan & SOP](./view-project/panduan-user.png)

---

## Fitur Utama

### A. 5 Halaman Web Dashboard (Sidebar SPA)

| No | Menu Sidebar | File Modul | Deskripsi & Kemampuan Utama |
| :-: | :--- | :--- | :--- |
| 1 | **Ringkasan Eksekutif** | `js/pages/overview.js` | 5 kartu KPI utama (Omzet, Biaya Mitra, Profit & Margin, PO Selesai/Aktif, Tingkat Kendala), grafik kombinasi batang-garis tren harian, donut distribusi status akhir PO, serta daftar **Perlu Perhatian Segera** yang dapat diklik. |
| 2 | **Keuangan & Profit** | `js/pages/finance.js` | 4 KPI finansial (Tagihan Lunas, Pending, Total Biaya Tambahan, Rata-rata Profit/PO), grafik omzet vs. profit per kategori produk & Top 10 daerah, serta tabel status pembayaran mitra yang dapat difilter. |
| 3 | **Monitoring PO 360°** | `js/pages/po360.js` | Pencarian teks bebas (`No_PO`, mitra, daerah, produk, PIC), 4 filter dropdown lintas-status, tabel berpaginasi, dan **Modal Detail PO 360°** lengkap (rincian finansial, progres foto hasil/lokasi, riwayat kendala, serta **sensor otomatis sebagian nomor rekening** seperti `****4619`). |
| 4 | **Performa Mitra & Area** | `js/pages/vendors.js` | KPI keaktifan mitra, rata-rata skor kelancaran, mitra dengan nilai order tertinggi, kota terpadat, grafik Top 10 nilai order mitra & sebaran PO per kota, serta tabel peringkat performa mitra lengkap dengan *progress bar* kelancaran. |
| 5 | **Kendala & Revisi** | `js/pages/issues.js` | KPI total kasus, kasus `Open` vs. `Selesai`, rasio tahap `Foto Hasil` vs. `Pengiriman`, grafik jenis kendala terbanyak & komposisi tahap masalah, badge notifikasi jumlah kasus terbuka di sidebar, dan tabel log kendala interaktif. |

> **Fitur Global & Keamanan Web Dashboard:** Filter rentang tanggal lintas-halaman, indikator koneksi real-time (`Live: Google Sheets` vs. `Mode Snapshot Lokal`), 100% *read-only* tanpa form mutasi data, sensor nomor rekening otomatis, serta proteksi *HTML escaping* anti-XSS.

### B. 8 Sheet Sistem Google Sheets

| No | Nama Sheet | Sifat | Fungsi Utama dalam Alur Kerja |
| :-: | :--- | :---: | :--- |
| 1 | `Panduan_&_SOP` | Referensi | Panduan staf Purchasing: ringkasan fungsi tiap sheet, larangan menimpa kolom rumus, SOP shift, dan arti kode warna. |
| 2 | `Dashboard_Harian` | Otomatis (Rumus) | Ringkasan KPI harian langsung di Sheets (Total PO masuk, breakdown status turun data/foto/kirim, log kendala, rekap pembayaran, dan tren harian). |
| 3 | `Monitoring_PO` | Input Operasional | Pusat pencatatan seluruh pesanan dari Tele/CS mulai dari turun data ke mitra, perubahan produk/biaya tambahan, verifikasi foto hasil, hingga konfirmasi pengiriman. |
| 4 | `Database_Mitra` | Master Input | Direktori resmi 15 mitra pelaksana (ID Mitra, provinsi/kota, area cakupan, kontak WA PIC, data rekening bank, dan status aktif). |
| 5 | `Standarisasi_Harga` | Master Acuan | Matriks harga standar mitra & standar biaya tambahan untuk 15 daerah × 5 kategori produk sebagai sumber rumus otomatis `SUMIFS`. |
| 6 | `Pengajuan_Pembayaran` | Input Finance | Pencatatan tagihan mitra ke Finance berdasarkan `No_PO`, penarikan otomatis nominal & rekening, pelacakan status pembayaran, tanggal transfer, dan link bukti bayar. |
| 7 | `Log_Revisi_Kendala` | Input Operasional | Pencatatan terstruktur seluruh kasus revisi foto hasil maupun kendala pengiriman untuk tindak lanjut SLA hingga status `Selesai`. |
| 8 | `Purchasing_360` | **Terkunci / Read-Only (Rumus)** | Master agregasi full data 360° berbasis rumus (Primary Key `No_PO`) yang menggabungkan seluruh sheet operasional + Panel Pencarian Cepat (sel B3), sekaligus sumber utama JSON API Web Dashboard. |

---

## Struktur Folder Proyek

```text
Purchasing/
├── index.html                      # Shell utama SPA (Sidebar, Topbar, Filter Tanggal, Modal PO 360°)
├── css/
│   └── styles.css                  # Tema Bright Whitish-Blue Executive & token warna komponen/chart
├── js/
│   ├── config.js                   # Konfigurasi API_URL, API_TOKEN Google Apps Script & tautan Sheets
│   ├── api.js                      # Fetch live Google Sheets API + fallback otomatis data/snapshot.json
│   ├── utils.js                    # Format Rupiah/tanggal WIB, sensor rekening (****1234), badge status, anti-XSS
│   ├── charts.js                   # Lifecycle manager Chart.js & sinkronisasi palet warna dari CSS variables
│   ├── app.js                      # Controller SPA 5 halaman, filter tanggal global, modal & tombol refresh
│   └── pages/
│       ├── overview.js             # Halaman 1: Ringkasan Eksekutif
│       ├── finance.js              # Halaman 2: Keuangan & Profit
│       ├── po360.js                # Halaman 3: Monitoring PO 360° & Modal Detail
│       ├── vendors.js              # Halaman 4: Performa Mitra & Area
│       └── issues.js               # Halaman 5: Kendala & Revisi
├── data/
│   └── snapshot.json               # Snapshot data simulasi aktual spreadsheet (automatic fallback)
├── apps-script/
│   └── Code.gs                     # Endpoint GET 100% Read-Only JSON API Google Apps Script
├── view-project/                   # Galeri screenshot tampilan Web Dashboard & Google Sheets
│   ├── monitoring-eks.png          # Screenshot Web Dashboard — Ringkasan Eksekutif
│   ├── masterdata.png              # Screenshot Sheet Purchasing_360 (Master Auto-Sync)
│   ├── monitoring-po.png           # Screenshot Sheet Monitoring_PO
│   ├── db-mitra.png                # Screenshot Sheet Database_Mitra
│   ├── standar-harga.png           # Screenshot Sheet Standarisasi_Harga
│   ├── payment.png                 # Screenshot Sheet Pengajuan_Pembayaran
│   ├── revisi-kendala.png          # Screenshot Sheet Log_Revisi_Kendala
│   └── panduan-user.png            # Screenshot Sheet Panduan_&_SOP
├── vercel.json                     # Konfigurasi static hosting, clean URLs & security headers Vercel
├── .gitignore
└── README.md
```

---

## Cara Menjalankan Lokal, Integrasi API & Deploy Vercel

### 1. Menjalankan di Lokal (Tanpa Build / Install)
1. Clone repositori ini lalu buka folder proyek di **VS Code**:
   ```bash
   git clone https://github.com/arulGo18/Purchasing-Manajemen-with-Web-Dashboard.git
   cd Purchasing-Manajemen-with-Web-Dashboard
   ```
2. Klik kanan `index.html` → pilih **Open with Live Server** (*Go Live*), atau jalankan server statis sederhana seperti `npx serve .`.
   *(Catatan: Karena proyek menggunakan JavaScript ES Modules `type="module"`, buka melalui HTTP server lokal, bukan langsung `file://`.)*
3. Secara bawaan (`API_URL` masih kosong `""`), dashboard langsung menampilkan data dari `data/snapshot.json` dengan badge indikator **Mode Snapshot Lokal**.

### 2. Integrasi Live Google Sheets (`apps-script/Code.gs`)
1. Buka workbook Google Sheets **`PURCHASING TOKO XYZ`**, lalu masuk ke menu **Extensions → Apps Script**.
2. Salin seluruh isi [`apps-script/Code.gs`](./apps-script/Code.gs) ke `Code.gs` dan simpan (`Ctrl+S`).
3. *(Opsional — direkomendasikan)* Tambahkan proteksi token akses melalui **Project Settings → Script Properties → Add script property** dengan key `API_TOKEN` dan nilai string acak.
4. Klik **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Salin **Web app URL** (`/exec`), lalu tempelkan ke [`js/config.js`](./js/config.js):
   ```js
   export const APP_CONFIG = {
     APP_TITLE: "PURCHASING TOKO XYZ",
     APP_SUBTITLE: "Executive Monitoring Dashboard",
     API_URL: "https://script.google.com/macros/s/AKfycb.../exec",
     API_TOKEN: "token-rahasia-anda", // kosongkan "" jika tidak menggunakan token
     SNAPSHOT_URL: "./data/snapshot.json",
     REQUEST_TIMEOUT_MS: 12000,
     SPREADSHEET_URL: "https://docs.google.com/spreadsheets/d/1qyqP-RxSz-ETVNZG-zgj2_2cifXM7mUhYD5stX3k6HI/edit",
   };
   ```
6. Simpan perubahan lalu klik **Refresh Data** di pojok kanan atas dashboard. Badge status akan berubah menjadi **`Live: Google Sheets`**. Apabila suatu saat API tidak terjangkau, dashboard otomatis kembali ke `data/snapshot.json`.

### 3. Deploy ke Vercel
1. Pastikan repositori GitHub sudah terhubung dengan akun [Vercel](https://vercel.com/).
2. Pilih **Add New Project** → impor repositori **`Purchasing-Manajemen-with-Web-Dashboard`**.
3. Gunakan konfigurasi static site bawaan:
   - **Framework Preset:** `Other`
   - **Build Command:** *(kosongkan)*
   - **Output Directory:** `.`
4. Klik **Deploy**. File [`vercel.json`](./vercel.json) telah mengatur *clean URLs*, *caching*, dan *security headers* secara otomatis.

---

## Disclaimer Data & Author

> [!NOTE]
> **Disclaimer Data Dummy:** Seluruh data pesanan (`No_PO`), nominal transaksi, nama perusahaan/mitra, nomor WhatsApp PIC, serta nomor rekening bank yang ditampilkan pada `data/snapshot.json`, Google Sheets, maupun tangkapan layar dokumentasi adalah **100% data dummy simulasi** yang dibuat khusus untuk kebutuhan demo dan portofolio, bukan data transaksi ataupun data pribadi nyata.

---

Dibuat oleh **[@arulGo18](https://github.com/arulGo18)**
