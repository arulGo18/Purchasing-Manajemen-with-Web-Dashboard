/**
 * Konfigurasi Koneksi Data — Executive Dashboard PURCHASING TOKO XYZ
 *
 * Cara menghubungkan ke Google Sheets Live:
 * 1. Deploy file `apps-script/Code.gs` sebagai Web App di Google Apps Script.
 * 2. Tempel URL Web App (/exec) pada `API_URL` di bawah ini.
 * 3. Jika Anda mengaktifkan kunci akses di Code.gs, isi juga `API_TOKEN`.
 *
 * Jika `API_URL` dibiarkan kosong "", dashboard otomatis berjalan dalam
 * "Mode Snapshot Lokal" menggunakan `data/snapshot.json`.
 */

export const APP_CONFIG = {
  APP_TITLE: "PURCHASING TOKO XYZ",
  APP_SUBTITLE: "Executive Monitoring Dashboard",
  API_URL: "",
  API_TOKEN: "",
  SNAPSHOT_URL: "./data/snapshot.json",
  REQUEST_TIMEOUT_MS: 12000,
  SPREADSHEET_URL: "https://docs.google.com/spreadsheets/d/1qyqP-RxSz-ETVNZG-zgj2_2cifXM7mUhYD5stX3k6HI/edit",
};
