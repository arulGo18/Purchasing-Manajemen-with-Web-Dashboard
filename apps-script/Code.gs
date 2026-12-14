/**
 * ============================================================================
 * PURCHASING TOKO XYZ — READ-ONLY EXECUTIVE API (Google Apps Script)
 * ============================================================================
 * Endpoint GET read-only untuk Website Executive Dashboard.
 * TIDAK memiliki operasi tulis/ubah/hapus (100% READ-ONLY).
 *
 * Cara Deploy:
 * 1. Buka spreadsheet "PURCHASING TOKO XYZ" -> Extensions -> Apps Script.
 * 2. Tempel seluruh kode ini ke Code.gs lalu simpan (Ctrl+S).
 * 3. (Opsional) Atur API_TOKEN di bawah ini atau via Project Settings ->
 *    Script Properties (key: API_TOKEN) jika ingin mengaktifkan kunci akses.
 * 4. Klik Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Salin Web App URL (/exec) dan tempelkan ke js/config.js pada API_URL.
 */

const CONFIG = {
  // Kosongkan "" jika tidak memerlukan token, atau isi string acak yang kuat
  // (bisa juga diset via Script Properties dengan key "API_TOKEN")
  API_TOKEN: "",
  TIMEZONE: "Asia/Jakarta",
  SHEETS: {
    PURCHASING_360: "Purchasing_360",
    MONITORING_PO: "Monitoring_PO",
    DATABASE_MITRA: "Database_Mitra",
    PENGAJUAN_PEMBAYARAN: "Pengajuan_Pembayaran",
    LOG_REVISI_KENDALA: "Log_Revisi_Kendala",
  },
};

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const expectedToken = getExpectedToken_();

    if (expectedToken && params.token !== expectedToken) {
      return jsonOutput_({
        ok: false,
        error: "UNAUTHORIZED",
        message: "Token akses tidak valid atau belum disertakan (?token=...).",
      });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const payload = buildExecutivePayload_(ss);
    return jsonOutput_(payload);
  } catch (err) {
    return jsonOutput_({
      ok: false,
      error: "INTERNAL_ERROR",
      message: String(err && err.message ? err.message : err),
    });
  }
}

function getExpectedToken_() {
  try {
    const prop = PropertiesService.getScriptProperties().getProperty("API_TOKEN");
    if (prop && prop.trim()) return prop.trim();
  } catch (_) {
    // Fallback to inline CONFIG.API_TOKEN
  }
  return (CONFIG.API_TOKEN || "").trim();
}

function buildExecutivePayload_(ss) {
  const poExtraMap = readMonitoringExtra_(ss.getSheetByName(CONFIG.SHEETS.MONITORING_PO));
  const purchasing360 = readPurchasing360_(ss.getSheetByName(CONFIG.SHEETS.PURCHASING_360), poExtraMap);
  const mitra = readMitra_(ss.getSheetByName(CONFIG.SHEETS.DATABASE_MITRA));
  const pembayaran = readPembayaran_(ss.getSheetByName(CONFIG.SHEETS.PENGAJUAN_PEMBAYARAN));
  const kendala = readKendala_(ss.getSheetByName(CONFIG.SHEETS.LOG_REVISI_KENDALA));

  return {
    ok: true,
    meta: {
      spreadsheetName: ss.getName(),
      spreadsheetId: ss.getId(),
      generatedAt: Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm:ssXXX"),
      source: "google_sheets_live",
      version: "1.0.0",
    },
    purchasing360: purchasing360,
    mitra: mitra,
    pembayaran: pembayaran,
    kendala: kendala,
  };
}

function readMonitoringExtra_(sheet) {
  const map = {};
  if (!sheet) return map;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return map;

  const vals = sheet.getRange(2, 1, lastRow - 1, Math.min(24, sheet.getLastColumn())).getValues();
  vals.forEach(function (r) {
    const noPo = str_(r[0]);
    if (!noPo) return;
    map[noPo] = {
      jam_order: formatTime_(r[2]),
      perubahan_produk: str_(r[10]) || "Tidak Ada",
      konfirmasi_perubahan: str_(r[13]) || "Tidak Perlu",
      target_foto_hasil: formatDateTime_(r[14]),
      waktu_upload_hasil: formatDateTime_(r[15]),
      konfirmasi_hasil_tele_cs: str_(r[17]),
      target_foto_lokasi: formatDateTime_(r[18]),
      waktu_upload_lokasi: formatDateTime_(r[19]),
      konfirmasi_lokasi_tele_cs: str_(r[21]),
    };
  });
  return map;
}

function readPurchasing360_(sheet, poExtraMap) {
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  if (lastRow < 10) return [];

  const numCols = Math.min(25, sheet.getLastColumn());
  const vals = sheet.getRange(10, 1, lastRow - 9, numCols).getValues();
  const out = [];

  vals.forEach(function (r) {
    const noPo = str_(r[0]);
    if (!noPo) return;
    const ex = poExtraMap[noPo] || {};
    const hargaStandar = num_(r[10]);
    const biayaTambahan = num_(r[11]);
    const totalMitra = num_(r[12]);
    const hargaJual = num_(r[22]);
    const marginProfit = num_(r[23]);
    const persenMargin = typeof r[24] === "number" ? Number(r[24].toFixed(4)) : (hargaJual > 0 ? Number((marginProfit / hargaJual).toFixed(4)) : 0);

    out.push({
      no_po: noPo,
      tanggal_order: formatDate_(r[1]),
      jam_order: ex.jam_order || "",
      pic_tele_cs: str_(r[2]),
      daerah_tujuan: str_(r[3]),
      kategori_produk: str_(r[4]),
      detail_produk: str_(r[5]),
      id_mitra: str_(r[6]),
      nama_mitra: str_(r[7]),
      no_wa_mitra: str_(r[8]),
      rekening_mitra: str_(r[9]),
      harga_standar: hargaStandar,
      biaya_tambahan: biayaTambahan,
      total_harga_mitra: totalMitra,
      harga_jual_customer: hargaJual,
      margin_profit: marginProfit,
      persentase_margin: persenMargin,
      perubahan_produk: ex.perubahan_produk || "Tidak Ada",
      konfirmasi_perubahan: ex.konfirmasi_perubahan || "Tidak Perlu",
      status_turun_data: str_(r[13]),
      target_foto_hasil: ex.target_foto_hasil || "",
      waktu_upload_hasil: ex.waktu_upload_hasil || "",
      status_foto_hasil: str_(r[14]),
      konfirmasi_hasil_tele_cs: ex.konfirmasi_hasil_tele_cs || "",
      target_foto_lokasi: ex.target_foto_lokasi || "",
      waktu_upload_lokasi: ex.waktu_upload_lokasi || "",
      status_pengiriman: str_(r[15]),
      konfirmasi_lokasi_tele_cs: ex.konfirmasi_lokasi_tele_cs || "",
      id_pengajuan: str_(r[16]) || "Belum Diajukan",
      status_pembayaran: str_(r[17]) || "Belum Diajukan",
      tanggal_transfer: formatDate_(r[18]),
      jumlah_revisi_kendala: Math.round(num_(r[19])),
      riwayat_revisi_kendala: str_(r[20]) || "-",
      status_akhir_po: str_(r[21]),
    });
  });

  return out;
}

function readMitra_(sheet) {
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const vals = sheet.getRange(2, 1, lastRow - 1, 10).getDisplayValues();
  return vals
    .filter(function (r) { return str_(r[0]) !== ""; })
    .map(function (r) {
      return {
        id_mitra: str_(r[0]),
        nama_mitra: str_(r[1]),
        provinsi: str_(r[2]),
        kota_kabupaten: str_(r[3]),
        area_cakupan: str_(r[4]),
        no_whatsapp_pic: str_(r[5]),
        nama_bank: str_(r[6]),
        no_rekening: str_(r[7]),
        atas_nama_rekening: str_(r[8]),
        status_mitra: str_(r[9]),
      };
    });
}

function readPembayaran_(sheet) {
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const vals = sheet.getRange(2, 1, lastRow - 1, 11).getValues();
  return vals
    .filter(function (r) { return str_(r[0]) !== ""; })
    .map(function (r) {
      return {
        id_pengajuan: str_(r[0]),
        tanggal_pengajuan: formatDate_(r[1]),
        no_po: str_(r[2]),
        nama_mitra: str_(r[3]),
        detail_rekening: str_(r[4]),
        nominal_po: num_(r[5]),
        biaya_tambahan: num_(r[6]),
        total_dibayarkan: num_(r[7]),
        status_pembayaran: str_(r[8]),
        tanggal_transfer: formatDate_(r[9]),
        link_bukti_bayar: str_(r[10]),
      };
    });
}

function readKendala_(sheet) {
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const vals = sheet.getRange(2, 1, lastRow - 1, 8).getValues();
  return vals
    .filter(function (r) { return str_(r[1]) !== ""; })
    .map(function (r) {
      return {
        tanggal_kejadian: formatDate_(r[0]),
        no_po: str_(r[1]),
        nama_mitra: str_(r[2]),
        tahap_masalah: str_(r[3]),
        jenis_kendala: str_(r[4]),
        detail_revisi_atau_kendala: str_(r[5]),
        pic_tele_cs_tujuan: str_(r[6]),
        status_penyelesaian: str_(r[7]),
      };
    });
}

function str_(v) {
  if (v === null || v === undefined) return "";
  return String(v).trim();
}

function num_(v) {
  if (typeof v === "number" && !isNaN(v)) return Math.round(v);
  const digits = String(v || "").replace(/[^0-9-]/g, "");
  const n = parseInt(digits, 10);
  return isNaN(n) ? 0 : n;
}

function formatDate_(v) {
  if (!v) return "";
  if (Object.prototype.toString.call(v) === "[object Date]" && !isNaN(v.getTime())) {
    return Utilities.formatDate(v, CONFIG.TIMEZONE, "yyyy-MM-dd");
  }
  return str_(v);
}

function formatTime_(v) {
  if (!v) return "";
  if (Object.prototype.toString.call(v) === "[object Date]" && !isNaN(v.getTime())) {
    return Utilities.formatDate(v, CONFIG.TIMEZONE, "HH:mm");
  }
  return str_(v);
}

function formatDateTime_(v) {
  if (!v) return "";
  if (Object.prototype.toString.call(v) === "[object Date]" && !isNaN(v.getTime())) {
    return Utilities.formatDate(v, CONFIG.TIMEZONE, "yyyy-MM-dd HH:mm");
  }
  return str_(v);
}

function jsonOutput_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
