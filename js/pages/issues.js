/**
 * Halaman 5: Kendala & Revisi (issues)
 */

import { mountChart, CHART_FONT, EXECUTIVE_COLORS } from "../charts.js";
import {
  formatPercent,
  formatNumber,
  formatDateID,
  statusBadge,
  escapeHtml,
} from "../utils.js";

const issueFilters = {
  tahap: "ALL",
  status: "ALL",
};

export function renderIssuesPage(container, state, { openPoModal }) {
  const poSet = new Set(state.filteredPOs.map((p) => p.no_po));
  const allIssues = state.dataset.kendala.filter((k) => poSet.has(k.no_po));

  const totalKasus = allIssues.length;
  const openCount = allIssues.filter((k) => k.status_penyelesaian === "Open").length;
  const selesaiCount = allIssues.filter((k) => k.status_penyelesaian === "Selesai").length;
  const fotoCount = allIssues.filter((k) => k.tahap_masalah === "Foto Hasil").length;
  const kirimCount = allIssues.filter((k) => k.tahap_masalah === "Pengiriman").length;

  const filteredIssues = allIssues.filter((k) => {
    if (issueFilters.tahap !== "ALL" && k.tahap_masalah !== issueFilters.tahap) return false;
    if (issueFilters.status !== "ALL" && k.status_penyelesaian !== issueFilters.status) return false;
    return true;
  });

  container.innerHTML = `
    <div class="space-y-6 animate-fade-in">
      <!-- 4 KPI Kendala -->
      <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Total Kasus Tercatat</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-ice">
              <i data-lucide="clipboard-list" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-bold text-ink tabular-nums">${formatNumber(totalKasus)}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">Dari ${formatNumber(new Set(allIssues.map((x) => x.no_po)).size)} PO terdampak</p>
        </article>

        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Kasus Masih Open</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-danger">
              <i data-lucide="alert-octagon" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-bold text-danger tabular-nums">${formatNumber(openCount)}</p>
          <p class="mt-1.5 text-xs text-danger font-medium">${formatPercent(totalKasus ? openCount / totalKasus : 0)} butuh tindak lanjut</p>
        </article>

        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Kasus Selesai</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-success">
              <i data-lucide="check-circle" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-bold text-profit tabular-nums">${formatNumber(selesaiCount)}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">Tingkat penyelesaian ${formatPercent(totalKasus ? selesaiCount / totalKasus : 0)}</p>
        </article>

        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Rasio Foto vs. Kirim</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-warning">
              <i data-lucide="git-compare" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-bold text-ink tabular-nums">${formatNumber(fotoCount)} <span class="text-ink-muted text-base font-medium">:</span> ${formatNumber(kirimCount)}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">Foto Hasil ${formatPercent(totalKasus ? fotoCount / totalKasus : 0)} · Pengiriman ${formatPercent(totalKasus ? kirimCount / totalKasus : 0)}</p>
        </article>
      </section>

      <!-- Charts Row -->
      <section class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="exec-card p-6 lg:col-span-2">
          <div class="mb-4">
            <h2 class="text-base font-bold text-ink">Distribusi Jenis Kendala &amp; Revisi Terbanyak</h2>
            <p class="text-xs text-ink-secondary mt-0.5">Identifikasi akar masalah utama untuk perbaikan SLA mitra</p>
          </div>
          <div class="relative h-64 w-full">
            <canvas id="chart-issues-types"></canvas>
          </div>
        </div>

        <div class="exec-card p-6 flex flex-col">
          <div class="mb-4">
            <h2 class="text-base font-bold text-ink">Komposisi Tahap Masalah</h2>
            <p class="text-xs text-ink-secondary mt-0.5">Perbandingan Foto Hasil vs. Pengiriman</p>
          </div>
          <div class="relative h-48 w-full flex items-center justify-center">
            <canvas id="chart-issues-stage"></canvas>
          </div>
          <div class="mt-4 pt-3 border-t border-soft space-y-2 text-xs">
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-ink-strong font-medium"><span class="w-2.5 h-2.5 rounded-full legend-swatch-brand"></span>Foto Hasil</span>
              <span class="font-bold text-ink tabular-nums">${formatNumber(fotoCount)} kasus</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-ink-strong font-medium"><span class="w-2.5 h-2.5 rounded-full legend-swatch-danger"></span>Pengiriman</span>
              <span class="font-bold text-ink tabular-nums">${formatNumber(kirimCount)} kasus</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Log_Revisi_Kendala Read-Only Table -->
      <section class="exec-card overflow-hidden">
        <div class="px-6 py-4 card-section-header flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-bold text-ink">Log Revisi &amp; Kendala (Read-Only)</h2>
            <p class="text-xs text-ink-secondary mt-0.5">Menampilkan ${formatNumber(filteredIssues.length)} dari ${formatNumber(totalKasus)} catatan — klik baris untuk melihat detail PO 360°</p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <select id="issues-filter-tahap" class="text-xs font-medium select-exec rounded-lg px-3 py-2">
              <option value="ALL" ${issueFilters.tahap === "ALL" ? "selected" : ""}>Semua Tahap</option>
              <option value="Foto Hasil" ${issueFilters.tahap === "Foto Hasil" ? "selected" : ""}>Foto Hasil (${fotoCount})</option>
              <option value="Pengiriman" ${issueFilters.tahap === "Pengiriman" ? "selected" : ""}>Pengiriman (${kirimCount})</option>
            </select>
            <select id="issues-filter-status" class="text-xs font-medium select-exec rounded-lg px-3 py-2">
              <option value="ALL" ${issueFilters.status === "ALL" ? "selected" : ""}>Semua Status</option>
              <option value="Open" ${issueFilters.status === "Open" ? "selected" : ""}>Open (${openCount})</option>
              <option value="Selesai" ${issueFilters.status === "Selesai" ? "selected" : ""}>Selesai (${selesaiCount})</option>
            </select>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse table-exec">
            <thead>
              <tr class="text-[11px] font-semibold uppercase tracking-wider">
                <th class="py-3 px-5">Tanggal &amp; No. PO</th>
                <th class="py-3 px-4">Mitra</th>
                <th class="py-3 px-4 text-center">Tahap Masalah</th>
                <th class="py-3 px-4">Jenis Kendala</th>
                <th class="py-3 px-4">Detail Revisi / Kendala</th>
                <th class="py-3 px-4">PIC Tele/CS</th>
                <th class="py-3 px-5 text-center">Status</th>
              </tr>
            </thead>
            <tbody class="text-sm">
              ${
                filteredIssues.length === 0
                  ? `<tr><td colspan="7" class="py-10 text-center text-ink-secondary">Tidak ada catatan kendala pada filter terpilih.</td></tr>`
                  : filteredIssues
                      .map(
                        (iss) => `
                          <tr
                            class="row-clickable"
                            data-open-po="${escapeHtml(iss.no_po)}"
                          >
                            <td class="py-3.5 px-5 whitespace-nowrap">
                              <div class="po-link tabular-nums">${escapeHtml(iss.no_po)}</div>
                              <div class="text-xs text-ink-secondary">${formatDateID(iss.tanggal_kejadian)}</div>
                            </td>
                            <td class="py-3.5 px-4 font-medium text-ink-strong whitespace-nowrap">${escapeHtml(iss.nama_mitra)}</td>
                            <td class="py-3.5 px-4 text-center">${statusBadge(iss.tahap_masalah)}</td>
                            <td class="py-3.5 px-4 font-semibold text-ink-strong whitespace-nowrap">${escapeHtml(iss.jenis_kendala)}</td>
                            <td class="py-3.5 px-4 text-xs text-ink-secondary leading-relaxed max-w-md">${escapeHtml(iss.detail_revisi_atau_kendala)}</td>
                            <td class="py-3.5 px-4 text-ink-strong whitespace-nowrap">${escapeHtml(iss.pic_tele_cs_tujuan)}</td>
                            <td class="py-3.5 px-5 text-center">${statusBadge(iss.status_penyelesaian)}</td>
                          </tr>
                        `
                      )
                      .join("")
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  // Bind filters & click-row modal
  const tahapEl = container.querySelector("#issues-filter-tahap");
  if (tahapEl) {
    tahapEl.addEventListener("change", () => {
      issueFilters.tahap = tahapEl.value;
      renderIssuesPage(container, state, { openPoModal });
    });
  }
  const statusEl = container.querySelector("#issues-filter-status");
  if (statusEl) {
    statusEl.addEventListener("change", () => {
      issueFilters.status = statusEl.value;
      renderIssuesPage(container, state, { openPoModal });
    });
  }
  container.querySelectorAll("[data-open-po]").forEach((tr) => {
    tr.addEventListener("click", () => openPoModal(tr.dataset.openPo));
  });

  // Chart 1: Issue Types Distribution
  const typeMap = new Map();
  allIssues.forEach((k) => {
    const t = k.jenis_kendala || "Lainnya";
    typeMap.set(t, (typeMap.get(t) || 0) + 1);
  });
  const sortedTypes = [...typeMap.entries()].sort((a, b) => b[1] - a[1]);

  mountChart("chart-issues-types", {
    type: "bar",
    data: {
      labels: sortedTypes.map(([t]) => t),
      datasets: [
        {
          label: "Jumlah Kasus",
          data: sortedTypes.map(([, n]) => n),
          backgroundColor: EXECUTIVE_COLORS.rose,
          borderRadius: 5,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: EXECUTIVE_COLORS.tooltipBg,
          padding: 10,
          cornerRadius: 8,
          callbacks: { label: (ctx) => ` ${ctx.parsed.x} kasus` },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: { color: EXECUTIVE_COLORS.grid },
          ticks: { stepSize: 1, font: CHART_FONT, color: EXECUTIVE_COLORS.tick },
        },
        y: { grid: { display: false }, ticks: { font: CHART_FONT, color: EXECUTIVE_COLORS.label } },
      },
    },
  });

  // Chart 2: Stage Donut
  mountChart("chart-issues-stage", {
    type: "doughnut",
    data: {
      labels: ["Foto Hasil", "Pengiriman"],
      datasets: [
        {
          data: [fotoCount, kirimCount],
          backgroundColor: [EXECUTIVE_COLORS.primary, EXECUTIVE_COLORS.rose],
          borderWidth: 3,
          borderColor: "#FFFFFF",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "66%",
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: EXECUTIVE_COLORS.tooltipBg,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${ctx.parsed} kasus`,
          },
        },
      },
    },
  });
}
