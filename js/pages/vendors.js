/**
 * Halaman 4: Performa Mitra & Area (vendors)
 */

import { mountChart, CHART_FONT, EXECUTIVE_COLORS } from "../charts.js";
import {
  formatRupiah,
  formatRupiahShort,
  formatPercent,
  formatNumber,
  statusBadge,
  escapeHtml,
} from "../utils.js";

export function renderVendorsPage(container, state) {
  const pos = state.filteredPOs;
  const mitraMaster = state.dataset.mitra;

  // Build performance per Mitra
  const perfMap = new Map();
  mitraMaster.forEach((m) => {
    perfMap.set(m.id_mitra, {
      id_mitra: m.id_mitra,
      nama_mitra: m.nama_mitra,
      kota: m.kota_kabupaten,
      provinsi: m.provinsi,
      status: m.status_mitra,
      totalPO: 0,
      nilaiMitra: 0,
      omzet: 0,
      profit: 0,
      poKendala: 0,
      jumlahKasus: 0,
    });
  });

  pos.forEach((p) => {
    if (!perfMap.has(p.id_mitra)) {
      perfMap.set(p.id_mitra, {
        id_mitra: p.id_mitra,
        nama_mitra: p.nama_mitra,
        kota: p.daerah_tujuan,
        provinsi: "-",
        status: "Aktif",
        totalPO: 0,
        nilaiMitra: 0,
        omzet: 0,
        profit: 0,
        poKendala: 0,
        jumlahKasus: 0,
      });
    }
    const rec = perfMap.get(p.id_mitra);
    rec.totalPO += 1;
    rec.nilaiMitra += p.total_harga_mitra;
    rec.omzet += p.harga_jual_customer;
    rec.profit += p.margin_profit;
    const hasIssue =
      p.jumlah_revisi_kendala > 0 ||
      p.status_foto_hasil === "Perlu Revisi" ||
      p.status_pengiriman === "Ada Kendala";
    if (hasIssue) rec.poKendala += 1;
    rec.jumlahKasus += p.jumlah_revisi_kendala;
  });

  const vendorList = [...perfMap.values()]
    .map((v) => ({
      ...v,
      skorKelancaran: v.totalPO > 0 ? (v.totalPO - v.poKendala) / v.totalPO : 1,
    }))
    .sort((a, b) => b.nilaiMitra - a.nilaiMitra || b.totalPO - a.totalPO);

  const activeVendors = vendorList.filter((v) => v.totalPO > 0);
  const avgKelancaran =
    activeVendors.length > 0
      ? activeVendors.reduce((s, v) => s + v.skorKelancaran, 0) / activeVendors.length
      : 0;
  const topVendor = activeVendors[0];
  const perfectVendors = activeVendors.filter((v) => v.poKendala === 0).length;

  // City PO distribution
  const cityMap = new Map();
  pos.forEach((p) => {
    const c = p.daerah_tujuan || "Lainnya";
    cityMap.set(c, (cityMap.get(c) || 0) + 1);
  });
  const sortedCities = [...cityMap.entries()].sort((a, b) => b[1] - a[1]);

  container.innerHTML = `
    <div class="space-y-6 animate-fade-in">
      <!-- 4 KPI Mitra -->
      <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Mitra Aktif Beroperasi</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-brand">
              <i data-lucide="store" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-bold text-ink tabular-nums">${formatNumber(activeVendors.length)} <span class="text-base font-medium text-ink-muted">/ ${formatNumber(mitraMaster.length)}</span></p>
          <p class="mt-1.5 text-xs text-ink-secondary">Menangani ${formatNumber(sortedCities.length)} kota tujuan</p>
        </article>

        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Rata-rata Kelancaran</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-success">
              <i data-lucide="award" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-bold text-profit tabular-nums">${formatPercent(avgKelancaran)}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">${formatNumber(perfectVendors)} mitra mencapai skor 100% bebas kendala</p>
        </article>

        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Mitra Nilai Order Tertinggi</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-warning">
              <i data-lucide="trophy" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-lg font-bold text-ink truncate" title="${escapeHtml(topVendor?.nama_mitra || "-")}">${escapeHtml(topVendor?.nama_mitra || "-")}</p>
          <p class="mt-1.5 text-xs text-ink-secondary tabular-nums">${topVendor ? `${formatRupiah(topVendor.nilaiMitra)} (${topVendor.totalPO} PO)` : "Belum ada data"}</p>
        </article>

        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Kota Terpadat</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-cyan">
              <i data-lucide="map-pin" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-xl font-bold text-ink">${escapeHtml(sortedCities[0]?.[0] || "-")}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">${sortedCities[0] ? `${formatNumber(sortedCities[0][1])} pesanan pada periode ini` : "-"}</p>
        </article>
      </section>

      <!-- Charts Row -->
      <section class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="exec-card p-6">
          <div class="mb-4">
            <h2 class="text-base font-bold text-ink">Peringkat Nilai Order Mitra (Top 10)</h2>
            <p class="text-xs text-ink-secondary mt-0.5">Total nilai belanja mitra berdasarkan pesanan pada periode terpilih</p>
          </div>
          <div class="relative h-80 w-full">
            <canvas id="chart-vendors-rank"></canvas>
          </div>
        </div>

        <div class="exec-card p-6">
          <div class="mb-4">
            <h2 class="text-base font-bold text-ink">Sebaran Jumlah PO per Kota / Daerah Tujuan</h2>
            <p class="text-xs text-ink-secondary mt-0.5">Distribusi volume pesanan di seluruh 15 kota cakupan</p>
          </div>
          <div class="relative h-80 w-full">
            <canvas id="chart-vendors-cities"></canvas>
          </div>
        </div>
      </section>

      <!-- Vendor Ranking Table -->
      <section class="exec-card overflow-hidden">
        <div class="px-6 py-4 card-section-header">
          <h2 class="text-base font-bold text-ink">Tabel Peringkat Performa Mitra</h2>
          <p class="text-xs text-ink-secondary mt-0.5">Evaluasi volume PO, nilai order, jumlah revisi/kendala, dan skor kelancaran (% PO tanpa kendala)</p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse table-exec">
            <thead>
              <tr class="text-[11px] font-semibold uppercase tracking-wider">
                <th class="py-3 px-5 w-12 text-center">#</th>
                <th class="py-3 px-4">Mitra</th>
                <th class="py-3 px-4">Kota / Provinsi</th>
                <th class="py-3 px-4 text-center">Total PO</th>
                <th class="py-3 px-4 text-right">Nilai Order Mitra</th>
                <th class="py-3 px-4 text-right">Kontribusi Profit</th>
                <th class="py-3 px-4 text-center">Revisi/Kendala</th>
                <th class="py-3 px-5">Skor Kelancaran</th>
              </tr>
            </thead>
            <tbody class="text-sm">
              ${vendorList
                .map((v, idx) => {
                  const pctNum = Math.round(v.skorKelancaran * 100);
                  const barColor =
                    pctNum >= 90 ? "progress-fill-success" : pctNum >= 70 ? "progress-fill-warning" : "progress-fill-danger";
                  const txtColor =
                    pctNum >= 90 ? "text-profit" : pctNum >= 70 ? "text-warning" : "text-danger";
                  return `
                    <tr class="row-hover-soft">
                      <td class="py-3.5 px-5 text-center font-bold text-ink-muted tabular-nums">${idx + 1}</td>
                      <td class="py-3.5 px-4">
                        <div class="font-semibold text-ink">${escapeHtml(v.nama_mitra)}</div>
                        <div class="text-xs text-ink-secondary flex items-center gap-2 mt-0.5">
                          <span>${escapeHtml(v.id_mitra)}</span>
                          ${statusBadge(v.status)}
                        </div>
                      </td>
                      <td class="py-3.5 px-4">
                        <div class="font-medium text-ink-strong">${escapeHtml(v.kota)}</div>
                        <div class="text-xs text-ink-secondary">${escapeHtml(v.provinsi)}</div>
                      </td>
                      <td class="py-3.5 px-4 text-center font-bold text-ink tabular-nums">${formatNumber(v.totalPO)}</td>
                      <td class="py-3.5 px-4 text-right font-semibold text-ink tabular-nums">${formatRupiah(v.nilaiMitra)}</td>
                      <td class="py-3.5 px-4 text-right font-semibold text-profit tabular-nums">${formatRupiah(v.profit)}</td>
                      <td class="py-3.5 px-4 text-center">
                        ${
                          v.jumlahKasus > 0
                            ? `<span class="status-badge badge-danger">${formatNumber(v.jumlahKasus)} kasus (${v.poKendala} PO)</span>`
                            : `<span class="text-xs font-medium text-profit-accent">0 kasus</span>`
                        }
                      </td>
                      <td class="py-3.5 px-5 min-w-[170px]">
                        ${
                          v.totalPO === 0
                            ? `<span class="text-xs text-ink-muted">Belum ada PO</span>`
                            : `<div class="flex items-center gap-2.5">
                                <div class="flex-1 h-2 rounded-full progress-track overflow-hidden">
                                  <div class="h-full rounded-full ${barColor}" style="width: ${pctNum}%"></div>
                                </div>
                                <span class="text-xs font-bold tabular-nums w-12 text-right ${txtColor}">${formatPercent(v.skorKelancaran)}</span>
                              </div>`
                        }
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  // Chart 1: Top 10 Vendor Order Value
  const top10 = vendorList.slice(0, 10);
  mountChart("chart-vendors-rank", {
    type: "bar",
    data: {
      labels: top10.map((v) => v.nama_mitra),
      datasets: [
        {
          label: "Nilai Order Mitra",
          data: top10.map((v) => v.nilaiMitra),
          backgroundColor: top10.map((v) =>
            v.skorKelancaran >= 0.9
              ? EXECUTIVE_COLORS.emerald
              : v.skorKelancaran >= 0.7
              ? EXECUTIVE_COLORS.primary
              : EXECUTIVE_COLORS.amber
          ),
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
          callbacks: {
            label: (ctx) => {
              const v = top10[ctx.dataIndex];
              return ` ${formatRupiah(ctx.parsed.x)} · ${v.totalPO} PO · Kelancaran ${formatPercent(v.skorKelancaran)}`;
            },
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: { color: EXECUTIVE_COLORS.grid },
          ticks: { font: CHART_FONT, color: EXECUTIVE_COLORS.tick, callback: (v) => formatRupiahShort(v) },
        },
        y: { grid: { display: false }, ticks: { font: CHART_FONT, color: EXECUTIVE_COLORS.label } },
      },
    },
  });

  // Chart 2: City PO Distribution
  mountChart("chart-vendors-cities", {
    type: "bar",
    data: {
      labels: sortedCities.map(([c]) => c),
      datasets: [
        {
          label: "Jumlah PO",
          data: sortedCities.map(([, n]) => n),
          backgroundColor: EXECUTIVE_COLORS.primary,
          hoverBackgroundColor: EXECUTIVE_COLORS.primaryHover,
          borderRadius: 5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { left: 14, right: 6 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: EXECUTIVE_COLORS.tooltipBg,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => ` ${ctx.parsed.y} pesanan`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { ...CHART_FONT, size: 10 }, color: EXECUTIVE_COLORS.tick, maxRotation: 40, minRotation: 25 },
        },
        y: {
          beginAtZero: true,
          grid: { color: EXECUTIVE_COLORS.grid },
          ticks: { stepSize: 1, font: CHART_FONT, color: EXECUTIVE_COLORS.tick },
        },
      },
    },
  });
}
