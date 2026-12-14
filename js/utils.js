/**
 * Formatting, masking, escaping, and UI badge helpers.
 */

const ID_MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/**
 * Format integer/number into Indonesian Rupiah: "Rp 1.500.000"
 */
export function formatRupiah(amount) {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  const formatted = Math.abs(Math.round(num))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}Rp ${formatted}`;
}

/**
 * Compact Rupiah for chart axis labels (e.g. "Rp 1,5 jt", "Rp 450 rb")
 */
export function formatRupiahShort(amount) {
  const num = Number(amount) || 0;
  const abs = Math.abs(num);
  const sign = num < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp ${(abs / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${Math.round(abs / 1_000)} rb`;
  }
  return `${sign}Rp ${Math.round(abs)}`;
}

/**
 * Format ratio (0..1) or percent number to "24,8%"
 */
export function formatPercent(ratio, isAlreadyPercent = false) {
  const val = isAlreadyPercent ? Number(ratio || 0) : Number(ratio || 0) * 100;
  if (!Number.isFinite(val)) return "0,0%";
  return `${val.toFixed(1).replace(".", ",")}%`;
}

export function formatNumber(n) {
  return Math.round(Number(n) || 0)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Format YYYY-MM-DD to "13 Des 2026"
 */
export function formatDateID(isoDate) {
  if (!isoDate) return "-";
  const match = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(isoDate);
  const [, year, month, day] = match;
  const mIdx = parseInt(month, 10) - 1;
  return `${parseInt(day, 10)} ${ID_MONTHS[mIdx] || month} ${year}`;
}

/**
 * Format YYYY-MM-DD to compact "13 Des" for chart X-axis
 */
export function formatShortDateID(isoDate) {
  if (!isoDate) return "-";
  const match = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(isoDate);
  const [, , month, day] = match;
  const mIdx = parseInt(month, 10) - 1;
  return `${parseInt(day, 10)} ${ID_MONTHS[mIdx] || month}`;
}

/**
 * Format ISO timestamp to readable Indonesian WIB string
 */
export function formatTimestampWIB(isoString) {
  if (!isoString) return "-";
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return String(isoString);
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(dt);
  const get = (type) => parts.find((p) => p.type === type)?.value || "";
  return `${get("day")} ${get("month")} ${get("year")}, ${get("hour")}:${get("minute")} WIB`;
}

/**
 * Mask bank account numbers for executive read-only privacy:
 * "Mandiri - 1520028374619 a.n. Andi Baso Rahman" -> "Mandiri • ****4619 a.n. Andi Baso Rahman"
 */
export function maskBankAccount(raw) {
  if (!raw || raw === "-") return "-";
  return String(raw).replace(/\b(\d{6,20})\b/g, (digits) => {
    const last4 = digits.slice(-4);
    return `****${last4}`;
  });
}

/**
 * Safe HTML escape to prevent XSS from spreadsheet strings
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Consistent executive status badge HTML (styled via css/styles.css)
 */
export function statusBadge(status, fallback = "-") {
  const val = (status || "").trim();
  if (!val) {
    return `<span class="status-badge badge-neutral">${escapeHtml(fallback)}</span>`;
  }

  const successSet = new Set(["Sesuai", "Terkirim", "Sudah", "Lunas", "Selesai", "Selesai & Lunas", "Aktif"]);
  const warningSet = new Set(["Menunggu", "Pending", "On Process", "Diajukan", "Diproses Finance", "Dalam Proses"]);
  const dangerSet = new Set(["Perlu Revisi", "Ada Kendala", "Belum Diproses", "Open", "Butuh Tindakan", "Non-Aktif"]);
  const brandSet = new Set(["Sudah Order ke Mitra", "Foto Hasil"]);
  const cyanSet = new Set(["Pengiriman"]);

  let variant = "badge-neutral";

  if (successSet.has(val)) {
    variant = "badge-success";
  } else if (warningSet.has(val)) {
    variant = "badge-warning";
  } else if (dangerSet.has(val)) {
    variant = "badge-danger";
  } else if (brandSet.has(val)) {
    variant = "badge-brand";
  } else if (cyanSet.has(val)) {
    variant = "badge-cyan";
  }

  return `<span class="status-badge ${variant}"><span class="status-dot"></span>${escapeHtml(val)}</span>`;
}

/**
 * Filter rows by YYYY-MM-DD inclusive range
 */
export function isWithinDateRange(dateStr, fromDate, toDate) {
  if (!dateStr) return true;
  if (fromDate && dateStr < fromDate) return false;
  if (toDate && dateStr > toDate) return false;
  return true;
}

/**
 * Refresh Lucide icons inside container safely
 */
export function renderIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}
