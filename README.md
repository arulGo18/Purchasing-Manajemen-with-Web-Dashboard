# PURCHASING TOKO XYZ — Executive Read-Only Dashboard

Website **Executive Dashboard (100% Read-Only)** untuk memantau pendapatan (omzet), biaya mitra, profit bersih, progres operasional `Monitoring PO 360°`, performa mitra & area, serta log revisi/kendala dari spreadsheet **PURCHASING TOKO XYZ**.

Dirancang tanpa build-step menggunakan **HTML5, Tailwind CSS (CDN), Vanilla JS (ES Modules), Chart.js (CDN), dan Lucide Icons (CDN)** sehingga langsung berjalan via **VS Code Live Server ("Go Live")** dan siap dideploy ke **Vercel**.

---

## Struktur Folder Proyek

```text
Purchasing/
├── index.html                  # Shell utama SPA (Sidebar + Topbar + Modal Detail PO 360°)
├── css/
│   └── styles.css              # Desain Clean Executive Light Theme & animasi halus
├── js/
│   ├── config.js               # Konfigurasi API_URL & API_TOKEN Google Apps Script
│   ├── api.js                  # Fetch live Google Sheets + fallback otomatis snapshot.json
│   ├── utils.js                # Format Rupiah, sensor rekening (****1234), badge status
│   ├── charts.js               # Pengelola instance Chart.js & palet eksekutif
│   ├── app.js                  # Router SPA 5 halaman, filter tanggal global, modal & refresh
│   └── pages/
│       ├── overview.js         # 1. Ringkasan Eksekutif
│       ├── finance.js          # 2. Keuangan & Profit
│       ├── po360.js            # 3. Monitoring PO 360° + Modal Detail
│       ├── vendors.js          # 4. Performa Mitra & Area
│       └── issues.js           # 5. Kendala & Revisi
├── data/
│   └── snapshot.json           # Snapshot aktual spreadsheet (fallback otomatis)
├── apps-script/
│   └── Code.gs                 # Endpoint GET read-only Google Apps Script
├── vercel.json                 # Konfigurasi deployment statis Vercel
├── .gitignore
└── README.md
```

---

## 1. Menjalankan di Lokal (Tanpa Install / Build)

1. Ekstrak folder ini ke `C:\Users\ASUS\Desktop\Purchasing` lalu buka folder tersebut di **VS Code**.
2. Klik kanan `index.html` → pilih **Open with Live Server** (*Go Live*).
   *(Catatan: Karena proyek menggunakan ES Modules `type="module"`, buka lewat HTTP server seperti Live Server atau `npx serve .`, bukan double-click `file://`.)*
3. Secara bawaan (`API_URL` masih kosong `""`), dashboard akan langsung berjalan menggunakan **`data/snapshot.json`** dengan indikator kuning **Mode Snapshot Lokal**.

---

## 2. Cara Deploy `apps-script/Code.gs` (Koneksi Live Google Sheets)

1. Buka spreadsheet **`PURCHASING TOKO XYZ`** di Google Sheets.
2. Masuk ke menu **Extensions → Apps Script**.
3. Hapus kode bawaan di `Code.gs`, lalu salin & tempel seluruh isi file [`apps-script/Code.gs`](./apps-script/Code.gs).
4. *(Opsional — direkomendasikan)* Tambahkan kunci akses sederhana:
   - Buka **Project Settings → Script Properties → Add script property**.
   - Key: `API_TOKEN`, Value: string acak (misalnya `xyz-exec-2026-rahasia`).
5. Klik **Save** (`Ctrl+S`), lalu klik **Deploy → New deployment**.
6. Pilih tipe **Web app**:
   - **Description:** `Purchasing Executive Read-Only API`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
7. Klik **Deploy**, izinkan akses saat diminta, lalu salin **Web app URL** yang berakhiran `/exec`.
8. Buka [`js/config.js`](./js/config.js) dan tempelkan URL tersebut:

```js
export const APP_CONFIG = {
  APP_TITLE: "PURCHASING TOKO XYZ",
  APP_SUBTITLE: "Executive Monitoring Dashboard",
  API_URL: "https://script.google.com/macros/s/AKfycb.../exec",
  API_TOKEN: "xyz-exec-2026-rahasia", // kosongkan "" jika tidak memakai token
  SNAPSHOT_URL: "./data/snapshot.json",
  REQUEST_TIMEOUT_MS: 12000,
  SPREADSHEET_URL: "https://docs.google.com/spreadsheets/d/1qyqP-RxSz-ETVNZG-zgj2_2cifXM7mUhYD5stX3k6HI/edit",
};
```

9. Simpan file dan klik **Refresh Data** di pojok kanan atas dashboard. Badge status akan otomatis berubah menjadi hijau **`Live: Google Sheets`**.

> **Catatan Fallback:** Jika suatu saat API Google Apps Script tidak dapat dijangkau atau `API_URL` kosong, dashboard otomatis menampilkan data dari `data/snapshot.json` agar tampilan tetap berjalan tanpa error.

---

## 3. Deploy ke Vercel

1. Push folder `Purchasing` ke repositori GitHub Anda.
2. Buka [Vercel](https://vercel.com/) → **Add New Project** → pilih repositori tersebut.
3. Pengaturan build:
   - **Framework Preset:** `Other`
   - **Build Command:** *(kosongkan)*
   - **Output Directory:** `.` (root)
4. Klik **Deploy** — selesai! File `vercel.json` sudah menyiapkan *clean URLs* dan header keamanan secara otomatis.

---

## Prinsip Keamanan & Read-Only

- **100% Read-Only:** Tidak ada form input, tambah, ubah, maupun hapus data di seluruh halaman.
- **Sensor Nomor Rekening:** Nomor rekening mitra otomatis disensor sebagian (contoh: `Mandiri - ****4619 a.n. Andi Baso Rahman`) pada tabel pembayaran maupun Modal Detail PO 360°.
- **Anti-XSS:** Seluruh string dari Google Sheets di-*escape* sebelum dirender ke DOM.
