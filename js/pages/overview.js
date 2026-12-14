/**
 * Halaman 1: Ringkasan Eksekutif (overview)
 */

import { mountChart, CHART_FONT, EXECUTIVE_COLORS } from "../charts.js";
import {
  formatRupiah,
  formatRupiahShort,
  formatPercent,
  formatNumber,
  formatShortDateID,
  formatDateID,
  statusBadge,
  escapeHtml,
} from "../utils.js";

export function renderOverviewPage(container, state, { openPoModal, navigateTo }) {
  const pos = state.filteredPOs;
  const totalPO = pos.length;

  const totalOmzet = pos.reduce((s, p) => s + p.harga_jual_customer, 0);
  const totalBiayaMitra = pos.reduce((s, p) => s + p.total_harga_mitra, 0);
  const totalProfit = pos.reduce((s, p) => s + p.margin_profit, 0);
  const avgMargin = totalOmzet > 0 ? totalProfit / totalOmzet : 0;

  const selesaiCount = pos.filter((p) => p.status_pengiriman === "Terkirim").length;
  const aktifCount = totalPO - selesaiCount;

  const bermasalahPOs = pos.filter(
    (p) => p.status_foto_hasil === "Perlu Revisi" || p.status_pengiriman === "Ada Kendala" || p.jumlah_revisi_kendala > 0
  );
  const tingkatKendala = totalPO > 0 ? bermasalahPOs.length / totalPO : 0;

  // Status Akhir PO breakdown
  const cntSelesaiLunas = pos.filter((p) => p.status_akhir_po === "Selesai & Lunas").length;
  const cntDalamProses = pos.filter((p) => p.status_akhir_po === "Dalam Proses").length;
  const cntButuhTindakan = pos.filter((p) => p.status_akhir_po === "Butuh Tindakan").length;

  // Urgent POs: Perlu Revisi, Ada Kendala, Belum Diproses
  const urgentPOs = pos
    .filter(
      (p) =>
        p.status_foto_hasil === "Perlu Revisi" ||
        p.status_pengiriman === "Ada Kendala" ||
        p.status_turun_data === "Belum Diproses"
    )
    .sort((a, b) => {
      const rank = (x) =>
        x.status_pengiriman === "Ada Kendala" ? 1 : x.status_foto_hasil === "Perlu Revisi" ? 2 : 3;
      return rank(a) - rank(b) || b.tanggal_order.localeCompare(a.tanggal_order);
    });

  container.innerHTML = `
    <div class="space-y-6 animate-fade-in">
      <!-- 5 KPI Cards -->
      <section aria-label="Ringkasan KPI Utama" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <article class="exec-card p-4 xl:p-5">
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">Total Omzet</span>
            <span class="kpi-icon w-8 h-8 kpi-icon-brand">
              <i data-lucide="trending-up" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-xl 2xl:text-2xl font-bold text-ink tabular-nums tracking-tight whitespace-nowrap">${formatRupiah(totalOmzet)}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">Pendapatan dari ${formatNumber(totalPO)} PO masuk</p>
        </article>

        <article class="exec-card p-4 xl:p-5">
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">Total Biaya Mitra</span>
            <span class="kpi-icon w-8 h-8 kpi-icon-ice">
              <i data-lucide="wallet" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-xl 2xl:text-2xl font-bold text-ink tabular-nums tracking-tight whitespace-nowrap">${formatRupiah(totalBiayaMitra)}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">Rasio HPP ${formatPercent(totalOmzet > 0 ? totalBiayaMitra / totalOmzet : 0)} dari omzet</p>
        </article>

        <article class="exec-card p-4 xl:p-5">
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">Total Profit Bersih</span>
            <span class="kpi-icon w-8 h-8 kpi-icon-success">
              <i data-lucide="badge-dollar-sign" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-xl 2xl:text-2xl font-bold text-profit tabular-nums tracking-tight whitespace-nowrap">${formatRupiah(totalProfit)}</p>
          <p class="mt-1.5 text-xs font-medium text-profit">Rata-rata margin ${formatPercent(avgMargin)}</p>
        </article>

        <article class="exec-card p-4 xl:p-5">
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">PO Selesai / Aktif</span>
            <span class="kpi-icon w-8 h-8 kpi-icon-warning">
              <i data-lucide="package-check" class="w-4 h-4"></i>
            </span>
          </div>
          <div class="flex items-baseline gap-2">
            <p class="text-xl 2xl:text-2xl font-bold text-ink tabular-nums tracking-tight whitespace-nowrap">${formatNumber(selesaiCount)} <span class="text-sm font-medium text-ink-muted">/ ${formatNumber(totalPO)}</span></p>
          </div>
          <p class="mt-1.5 text-xs text-ink-secondary">${formatNumber(selesaiCount)} terkirim · ${formatNumber(aktifCount)} berjalan</p>
        </article>

        <article class="exec-card p-4 xl:p-5">
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">Tingkat Kendala</span>
            <span class="kpi-icon w-8 h-8 kpi-icon-danger">
              <i data-lucide="alert-triangle" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-xl 2xl:text-2xl font-bold text-danger tabular-nums tracking-tight whitespace-nowrap">${formatPercent(tingkatKendala)}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">${formatNumber(bermasalahPOs.length)} dari ${formatNumber(totalPO)} PO ada kendala</p>
        </article>
      </section>

      <!-- Charts Row -->
      <section class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Dual Bar/Line Trend Chart -->
        <div class="exec-card p-6 lg:col-span-2 flex flex-col">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 class="text-base font-bold text-ink">Tren Harian Omzet vs. Biaya Mitra vs. Profit</h2>
              <p class="text-xs text-ink-secondary mt-0.5">Perbandingan pendapatan harian, beban mitra, dan garis margin bersih</p>
            </div>
            <div class="flex items-center gap-4 text-xs text-ink-secondary">
              <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm legend-swatch-brand"></span>Omzet</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm legend-swatch-secondary"></span>Biaya Mitra</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-0.5 legend-swatch-profit"></span>Profit</span>
            </div>
          </div>
          <div class="relative h-72 w-full">
            <canvas id="chart-overview-trend"></canvas>
          </div>
        </div>

        <!-- Donut Chart: Status Akhir PO -->
        <div class="exec-card p-6 flex flex-col">
          <div class="mb-4">
            <h2 class="text-base font-bold text-ink">Distribusi Status Akhir PO</h2>
            <p class="text-xs text-ink-secondary mt-0.5">Rekap kondisi operasional & pelunasan</p>
          </div>
          <div class="relative h-52 w-full flex items-center justify-center">
            <canvas id="chart-overview-status"></canvas>
            <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span class="text-2xl font-extrabold text-ink tabular-nums">${formatNumber(totalPO)}</span>
              <span class="text-[11px] font-medium text-ink-secondary">Total PO</span>
            </div>
          </div>
          <div class="mt-4 pt-4 border-t border-soft space-y-2.5 text-xs">
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-ink-strong font-medium"><span class="w-2.5 h-2.5 rounded-full legend-swatch-profit"></span>Selesai &amp; Lunas</span>
              <span class="font-bold text-ink tabular-nums">${formatNumber(cntSelesaiLunas)} <span class="text-ink-muted font-normal">(${formatPercent(totalPO ? cntSelesaiLunas / totalPO : 0)})</span></span>
            </div>
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-ink-strong font-medium"><span class="w-2.5 h-2.5 rounded-full legend-swatch-warning"></span>Dalam Proses</span>
              <span class="font-bold text-ink tabular-nums">${formatNumber(cntDalamProses)} <span class="text-ink-muted font-normal">(${formatPercent(totalPO ? cntDalamProses / totalPO : 0)})</span></span>
            </div>
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-ink-strong font-medium"><span class="w-2.5 h-2.5 rounded-full legend-swatch-danger"></span>Butuh Tindakan</span>
              <span class="font-bold text-danger tabular-nums">${formatNumber(cntButuhTindakan)} <span class="text-ink-muted font-normal">(${formatPercent(totalPO ? cntButuhTindakan / totalPO : 0)})</span></span>
            </div>
          </div>
        </div>
      </section>

      <!-- Perlu Perhatian Segera Widget -->
      <section class="exec-card overflow-hidden">
        <div class="px-6 py-4 card-section-header flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="kpi-icon w-9 h-9 kpi-icon-danger">
              <i data-lucide="bell-ring" class="w-4 h-4"></i>
            </span>
            <div>
              <h2 class="text-base font-bold text-ink">Perlu Perhatian Segera (${formatNumber(urgentPOs.length)} PO)</h2>
              <p class="text-xs text-ink-secondary">Pesanan berstatus <span class="font-medium text-danger">Ada Kendala</span>, <span class="font-medium text-danger">Perlu Revisi</span>, atau <span class="font-medium text-danger">Belum Diproses</span> — klik baris untuk detail 360°</p>
            </div>
          </div>
          <button
            id="btn-overview-see-all-po"
            type="button"
            class="inline-flex items-center gap-1.5 text-xs font-semibold link-brand"
          >
            Lihat Semua di PO 360°
            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
          </button>
        </div>

        ${
          urgentPOs.length === 0
            ? `<div class="p-10 text-center text-sm text-ink-secondary">Tidak ada pesanan yang memerlukan tindakan segera pada rentang tanggal terpilih.</div>`
            : `<div class="overflow-x-auto">
                <table class="w-full text-left border-collapse table-exec">
                  <thead>
                    <tr class="text-[11px] font-semibold uppercase tracking-wider">
                      <th class="py-3 px-5">No. PO &amp; Tanggal</th>
                      <th class="py-3 px-4">Mitra &amp; Daerah</th>
                      <th class="py-3 px-4">Kategori Produk</th>
                      <th class="py-3 px-4">Alasan Prioritas</th>
                      <th class="py-3 px-4">PIC Tele/CS</th>
                      <th class="py-3 px-5 text-right">Omzet</th>
                    </tr>
                  </thead>
                  <tbody class="text-sm">
                    ${urgentPOs
                      .map((po) => {
                        const priorityLabel =
                          po.status_pengiriman === "Ada Kendala"
                            ? "Ada Kendala"
                            : po.status_foto_hasil === "Perlu Revisi"
                            ? "Perlu Revisi"
                            : "Belum Diproses";
                        return `
                          <tr
                            class="row-clickable"
                            data-open-po="${escapeHtml(po.no_po)}"
                          >
                            <td class="py-3.5 px-5">
                              <div class="po-link tabular-nums">${escapeHtml(po.no_po)}</div>
                              <div class="text-xs text-ink-secondary">${formatDateID(po.tanggal_order)}</div>
                            </td>
                            <td class="py-3.5 px-4">
                              <div class="font-medium text-ink-strong">${escapeHtml(po.nama_mitra)}</div>
                              <div class="text-xs text-ink-secondary">${escapeHtml(po.daerah_tujuan)}</div>
                            </td>
                            <td class="py-3.5 px-4 text-ink-strong">${escapeHtml(po.kategori_produk)}</td>
                            <td class="py-3.5 px-4">
                              ${statusBadge(priorityLabel)}
                              ${
                                po.riwayat_revisi_kendala && po.riwayat_revisi_kendala !== "-"
                                  ? `<p class="text-xs text-ink-secondary mt-1 line-clamp-1 max-w-xs">${escapeHtml(po.riwayat_revisi_kendala)}</p>`
                                  : ""
                              }
                            </td>
                            <td class="py-3.5 px-4 text-ink-strong">${escapeHtml(po.pic_tele_cs)}</td>
                            <td class="py-3.5 px-5 text-right font-semibold text-ink tabular-nums">${formatRupiah(po.harga_jual_customer)}</td>
                          </tr>
                        `;
                      })
                      .join("")}
                  </tbody>
                </table>
              </div>`
        }
      </section>
    </div>
  `;

  // Bind interactions
  container.querySelectorAll("[data-open-po]").forEach((row) => {
    row.addEventListener("click", () => openPoModal(row.dataset.openPo));
  });
  const seeAllBtn = container.querySelector("#btn-overview-see-all-po");
  if (seeAllBtn) {
    seeAllBtn.addEventListener("click", () => navigateTo("po360"));
  }

  // Build Daily Trend Data
  const byDate = new Map();
  pos.forEach((p) => {
    const d = p.tanggal_order || "Lainnya";
    if (!byDate.has(d)) byDate.set(d, { omzet: 0, biaya: 0, profit: 0 });
    const entry = byDate.get(d);
    entry.omzet += p.harga_jual_customer;
    entry.biaya += p.total_harga_mitra;
    entry.profit += p.margin_profit;
  });
  const sortedDates = [...byDate.keys()].sort();

  mountChart("chart-overview-trend", {
    type: "bar",
    data: {
      labels: sortedDates.map(formatShortDateID),
      datasets: [
        {
          type: "bar",
          label: "Omzet",
          data: sortedDates.map((d) => byDate.get(d).omzet),
          backgroundColor: EXECUTIVE_COLORS.primary,
          hoverBackgroundColor: EXECUTIVE_COLORS.primaryHover,
          borderRadius: 6,
          barPercentage: 0.72,
          categoryPercentage: 0.65,
          order: 2,
        },
        {
          type: "bar",
          label: "Biaya Mitra",
          data: sortedDates.map((d) => byDate.get(d).biaya),
          backgroundColor: EXECUTIVE_COLORS.secondary,
          borderColor: EXECUTIVE_COLORS.secondaryBorder,
          borderWidth: 1,
          borderRadius: 6,
          barPercentage: 0.72,
          categoryPercentage: 0.65,
          order: 3,
        },
        {
          type: "line",
          label: "Profit Bersih",
          data: sortedDates.map((d) => byDate.get(d).profit),
          borderColor: EXECUTIVE_COLORS.emerald,
          backgroundColor: EXECUTIVE_COLORS.emeraldSoft,
          borderWidth: 2.5,
          pointBackgroundColor: "#FFFFFF",
          pointBorderColor: EXECUTIVE_COLORS.emerald,
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.35,
          fill: false,
          order: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: EXECUTIVE_COLORS.tooltipBg,
          titleFont: { ...CHART_FONT, weight: "bold", size: 12 },
          bodyFont: CHART_FONT,
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatRupiah(ctx.parsed.y)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: CHART_FONT, color: EXECUTIVE_COLORS.tick },
        },
        y: {
          beginAtZero: true,
          grid: { color: EXECUTIVE_COLORS.grid },
          ticks: {
            font: CHART_FONT,
            color: EXECUTIVE_COLORS.tick,
            callback: (v) => formatRupiahShort(v),
          },
        },
      },
    },
  });

  mountChart("chart-overview-status", {
    type: "doughnut",
    data: {
      labels: ["Selesai & Lunas", "Dalam Proses", "Butuh Tindakan"],
      datasets: [
        {
          data: [cntSelesaiLunas, cntDalamProses, cntButuhTindakan],
          backgroundColor: [EXECUTIVE_COLORS.emerald, EXECUTIVE_COLORS.amber, EXECUTIVE_COLORS.rose],
          borderWidth: 3,
          borderColor: "#FFFFFF",
          hoverOffset: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: EXECUTIVE_COLORS.tooltipBg,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => {
              const v = ctx.parsed;
              const pct = totalPO > 0 ? formatPercent(v / totalPO) : "0,0%";
              return ` ${ctx.label}: ${v} PO (${pct})`;
            },
          },
        },
      },
    },
  });
}
