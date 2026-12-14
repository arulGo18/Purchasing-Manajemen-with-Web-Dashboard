/**
 * Read-Only Data Fetcher with Automatic Snapshot Fallback.
 *
 * - If APP_CONFIG.API_URL is configured and responds with valid JSON,
 *   returns live Google Sheets data with mode = "live".
 * - Otherwise (empty API_URL, network failure, or invalid payload),
 *   seamlessly loads ./data/snapshot.json with mode = "snapshot".
 */

import { APP_CONFIG } from "./config.js";

async function fetchJsonWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function normalizeDataset(raw) {
  const purchasing360 = Array.isArray(raw.purchasing360) ? raw.purchasing360 : [];
  const mitra = Array.isArray(raw.mitra) ? raw.mitra : [];
  const pembayaran = Array.isArray(raw.pembayaran) ? raw.pembayaran : [];
  const kendala = Array.isArray(raw.kendala) ? raw.kendala : [];

  return {
    meta: raw.meta || {},
    purchasing360,
    mitra,
    pembayaran,
    kendala,
  };
}

export async function fetchDashboardData() {
  const apiUrl = (APP_CONFIG.API_URL || "").trim();
  const apiToken = (APP_CONFIG.API_TOKEN || "").trim();

  if (apiUrl) {
    try {
      const url = new URL(apiUrl);
      if (apiToken) {
        url.searchParams.set("token", apiToken);
      }
      url.searchParams.set("_ts", String(Date.now()));

      const livePayload = await fetchJsonWithTimeout(url.toString(), APP_CONFIG.REQUEST_TIMEOUT_MS);
      if (livePayload && livePayload.ok !== false && Array.isArray(livePayload.purchasing360)) {
        return {
          mode: "live",
          fetchedAt: new Date().toISOString(),
          fallbackReason: null,
          data: normalizeDataset(livePayload),
        };
      }
      throw new Error(livePayload?.message || "Format respons API tidak valid");
    } catch (err) {
      console.warn("[API] Live Google Sheets gagal diakses, beralih ke Snapshot Lokal:", err.message);
      const snap = await fetchJsonWithTimeout(`${APP_CONFIG.SNAPSHOT_URL}?_ts=${Date.now()}`, 8000);
      return {
        mode: "snapshot",
        fetchedAt: snap?.meta?.generatedAt || new Date().toISOString(),
        fallbackReason: `Fallback aktif (${err.message})`,
        data: normalizeDataset(snap),
      };
    }
  }

  // Default: Snapshot Lokal when API_URL is placeholder ""
  const snap = await fetchJsonWithTimeout(`${APP_CONFIG.SNAPSHOT_URL}?_ts=${Date.now()}`, 8000);
  return {
    mode: "snapshot",
    fetchedAt: snap?.meta?.generatedAt || new Date().toISOString(),
    fallbackReason: null,
    data: normalizeDataset(snap),
  };
}
