/**
 * Halaman 2: Keuangan & Profit (finance)
 */

import { mountChart, CHART_FONT, EXECUTIVE_COLORS } from "../charts.js";
import {
  formatRupiah,
  formatRupiahShort,
  formatPercent,
  formatNumber,
  formatDateID,
  maskBankAccount,
  statusBadge,
  escapeHtml,
} from "../utils.js";

let selectedPayStatus = "ALL";

export function renderFinancePage(container, state, { openPoModal }) {
  const pos = state.filteredPOs;
  const poSet = new Set(pos.map((p) => p.no_po));
  const payments = state.dataset.pembayaran.filter((pay) => poSet.has(pay.no_po));

  // Financial KPIs computed consistently across filtered POs
  const totalLunas = pos
    .filter((p) => p.status_pembayaran === "Lunas")
    .reduce((s, p) => s + p.total_harga_mitra, 0);
  const countLunas = pos.filter((p) => p.status_pembayaran === "Lunas").length;

  const totalPending = pos
    .filter((p) => p.status_pembayaran !== "Lunas")
    .reduce((s, p) => s + p.total_harga_mitra, 0);
  const countDiajukan = pos.filter((p) => p.status_pembayaran === "Diajukan").length;
  const countDiproses = pos.filter((p) => p.status_pembayaran === "Diproses Finance").length;
  const countBelumDiajukan = pos.filter(
    (p) => !p.status_pembayaran || p.status_pembayaran === "Belum Diajukan"
  ).length;

  const totalBiayaTambahan = pos.reduce((s, p) => s + p.biaya_tambahan, 0);
  const countWithExtra = pos.filter((p) => p.biaya_tambahan > 0).length;

  const totalProfit = pos.reduce((s, p) => s + p.margin_profit, 0);
  const totalOmzet = pos.reduce((s, p) => s + p.harga_jual_customer, 0);
  const avgProfitPerPO = pos.length > 0 ? totalProfit / pos.length : 0;
  const avgMargin = totalOmzet > 0 ? totalProfit / totalOmzet : 0;

  // Build table rows for Status Pembayaran Mitra (include all payments matching filter)
  const filteredPayments =
    selectedPayStatus === "ALL"
      ? payments
      : payments.filter((p) => p.status_pembayaran === selectedPayStatus);

  const sumPayNominal = filteredPayments.reduce((s, p) => s + p.nominal_po, 0);
  const sumPayExtra = filteredPayments.reduce((s, p) => s + p.biaya_tambahan, 0);
  const sumPayTotal = filteredPayments.reduce((s, p) => s + p.total_dibayarkan, 0);

  container.innerHTML = `
    <div class="space-y-6 animate-fade-in">
      <!-- 4 KPI Keuangan -->
      <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Tagihan Mitra Lunas</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-success">
              <i data-lucide="check-circle-2" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-bold text-profit tabular-nums">${formatRupiah(totalLunas)}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">${formatNumber(countLunas)} PO sudah ditransfer lunas</p>
        </article>

        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Tagihan Pending</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-warning">
              <i data-lucide="clock-3" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-bold text-warning tabular-nums">${formatRupiah(totalPending)}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">${countDiajukan} Diajukan · ${countDiproses} Finance · ${countBelumDiajukan} Belum Diajukan</p>
        </article>

        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Total Biaya Tambahan</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-brand">
              <i data-lucide="receipt" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-bold text-ink tabular-nums">${formatRupiah(totalBiayaTambahan)}</p>
          <p class="mt-1.5 text-xs text-ink-secondary">Muncul pada ${formatNumber(countWithExtra)} PO dengan custom/ongkir</p>
        </article>

        <article class="exec-card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Rata-rata Profit / PO</span>
            <span class="kpi-icon w-9 h-9 kpi-icon-success">
              <i data-lucide="piggy-bank" class="w-4 h-4"></i>
            </span>
          </div>
          <p class="text-2xl font-bold text-ink tabular-nums">${formatRupiah(avgProfitPerPO)}</p>
          <p class="mt-1.5 text-xs font-medium text-profit">Rata-rata margin bersih ${formatPercent(avgMargin)}</p>
        </article>
      </section>

      <!-- Charts Row -->
      <section class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="exec-card p-6">
          <div class="mb-4">
            <h2 class="text-base font-bold text-ink">Omzet vs. Profit per Kategori Produk</h2>
            <p class="text-xs text-ink-secondary mt-0.5">Kontribusi pendapatan dan margin tiap lini produk</p>
          </div>
          <div class="relative h-72 w-full">
            <canvas id="chart-finance-category"></canvas>
          </div>
        </div>

        <div class="exec-card p-6">
          <div class="mb-4">
            <h2 class="text-base font-bold text-ink">Top Daerah — Kontribusi Omzet &amp; Profit</h2>
            <p class="text-xs text-ink-secondary mt-0.5">10 kota dengan pendapatan terbesar pada periode terpilih</p>
          </div>
          <div class="relative h-72 w-full">
            <canvas id="chart-finance-area"></canvas>
          </div>
        </div>
      </section>

      <!-- Payment Table Read-Only -->
      <section class="exec-card overflow-hidden">
        <div class="px-6 py-4 card-section-header flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-bold text-ink">Status Pembayaran Mitra (Read-Only)</h2>
            <p class="text-xs text-ink-secondary mt-0.5">
              Menampilkan ${formatNumber(filteredPayments.length)} pengajuan · Total Dibayarkan:
              <span class="font-semibold text-ink-strong tabular-nums">${formatRupiah(sumPayTotal)}</span>
            </p>
          </div>
          <div class="flex items-center gap-2">
            <label for="finance-pay-status-filter" class="text-xs font-medium text-ink-secondary">Filter Status:</label>
            <select
              id="finance-pay-status-filter"
              class="text-xs font-medium select-exec rounded-lg px-3 py-2"
            >
              <option value="ALL" ${selectedPayStatus === "ALL" ? "selected" : ""}>Semua Status (${payments.length})</option>
              <option value="Diajukan" ${selectedPayStatus === "Diajukan" ? "selected" : ""}>Diajukan (${payments.filter((x) => x.status_pembayaran === "Diajukan").length})</option>
              <option value="Diproses Finance" ${selectedPayStatus === "Diproses Finance" ? "selected" : ""}>Diproses Finance (${payments.filter((x) => x.status_pembayaran === "Diproses Finance").length})</option>
              <option value="Lunas" ${selectedPayStatus === "Lunas" ? "selected" : ""}>Lunas (${payments.filter((x) => x.status_pembayaran === "Lunas").length})</option>
            </select>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse table-exec">
            <thead>
              <tr class="text-[11px] font-semibold uppercase tracking-wider">
                <th class="py-3 px-5">ID Pengajuan</th>
                <th class="py-3 px-4">No. PO</th>
                <th class="py-3 px-4">Mitra &amp; Rekening (Tersensor)</th>
                <th class="py-3 px-4 text-right">Nominal PO</th>
                <th class="py-3 px-4 text-right">Biaya Tambahan</th>
                <th class="py-3 px-4 text-right">Total Dibayarkan</th>
                <th class="py-3 px-4 text-center">Status</th>
                <th class="py-3 px-5 text-center">Tgl Transfer</th>
              </tr>
            </thead>
            <tbody class="text-sm">
              ${
                filteredPayments.length === 0
                  ? `<tr><td colspan="8" class="py-10 text-center text-ink-secondary">Tidak ada pengajuan pembayaran untuk filter terpilih.</td></tr>`
                  : filteredPayments
                      .map(
                        (pay) => `
                          <tr
                            class="row-clickable"
                            data-open-po="${escapeHtml(pay.no_po)}"
                          >
                            <td class="py-3 px-4 whitespace-nowrap">
                              <div class="font-semibold text-ink-strong tabular-nums">${escapeHtml(pay.id_pengajuan)}</div>
                              <div class="text-xs text-ink-secondary">${formatDateID(pay.tanggal_pengajuan)}</div>
                            </td>
                            <td class="py-3 px-3 po-link tabular-nums whitespace-nowrap">${escapeHtml(pay.no_po)}</td>
                            <td class="py-3 px-3">
                              <div class="font-medium text-ink-strong">${escapeHtml(pay.nama_mitra)}</div>
                              <div class="text-xs text-ink-secondary font-mono">${escapeHtml(maskBankAccount(pay.detail_rekening))}</div>
                            </td>
                            <td class="py-3 px-3 text-right text-ink-strong tabular-nums whitespace-nowrap">${formatRupiah(pay.nominal_po)}</td>
                            <td class="py-3 px-3 text-right text-ink-secondary tabular-nums whitespace-nowrap">${formatRupiah(pay.biaya_tambahan)}</td>
                            <td class="py-3 px-3 text-right font-bold text-ink tabular-nums whitespace-nowrap">${formatRupiah(pay.total_dibayarkan)}</td>
                            <td class="py-3 px-3 text-center">${statusBadge(pay.status_pembayaran)}</td>
                            <td class="py-3 px-4 text-center text-xs text-ink-secondary tabular-nums whitespace-nowrap">${formatDateID(pay.tanggal_transfer)}</td>
                          </tr>
                        `
                      )
                      .join("")
              }
            </tbody>
            ${
              filteredPayments.length > 0
                ? `<tfoot>
                    <tr class="font-bold text-sm">
                      <td colspan="3" class="py-3 px-5">Total (${formatNumber(filteredPayments.length)} Pengajuan)</td>
                      <td class="py-3 px-4 text-right tabular-nums">${formatRupiah(sumPayNominal)}</td>
                      <td class="py-3 px-4 text-right tabular-nums">${formatRupiah(sumPayExtra)}</td>
                      <td class="py-3 px-4 text-right text-profit tabular-nums">${formatRupiah(sumPayTotal)}</td>
                      <td colspan="2"></td>
                    </tr>
                  </tfoot>`
                : ""
            }
          </table>
        </div>
      </section>
    </div>
  `;

  // Bind filter & row click
  const sel = container.querySelector("#finance-pay-status-filter");
  if (sel) {
    sel.addEventListener("change", () => {
      selectedPayStatus = sel.value;
      renderFinancePage(container, state, { openPoModal });
    });
  }
  container.querySelectorAll("[data-open-po]").forEach((tr) => {
    tr.addEventListener("click", () => openPoModal(tr.dataset.openPo));
  });

  // Chart 1: Category Omzet vs Profit
  const catMap = new Map();
  pos.forEach((p) => {
    const k = p.kategori_produk || "Lainnya";
    if (!catMap.has(k)) catMap.set(k, { omzet: 0, profit: 0 });
    catMap.get(k).omzet += p.harga_jual_customer;
    catMap.get(k).profit += p.margin_profit;
  });
  const catEntries = [...catMap.entries()].sort((a, b) => b[1].omzet - a[1].omzet);

  mountChart("chart-finance-category", {
    type: "bar",
    data: {
      labels: catEntries.map(([k]) => k),
      datasets: [
        {
          label: "Omzet",
          data: catEntries.map(([, v]) => v.omzet),
          backgroundColor: EXECUTIVE_COLORS.primary,
          hoverBackgroundColor: EXECUTIVE_COLORS.primaryHover,
          borderRadius: 6,
        },
        {
          label: "Profit Bersih",
          data: catEntries.map(([, v]) => v.profit),
          backgroundColor: EXECUTIVE_COLORS.emerald,
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: { usePointStyle: true, boxWidth: 8, font: CHART_FONT, color: EXECUTIVE_COLORS.tick },
        },
        tooltip: {
          backgroundColor: EXECUTIVE_COLORS.tooltipBg,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${formatRupiah(ctx.parsed.y)}`,
          },
        },
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: CHART_FONT, color: EXECUTIVE_COLORS.tick } },
        y: {
          beginAtZero: true,
          grid: { color: EXECUTIVE_COLORS.grid },
          ticks: { font: CHART_FONT, color: EXECUTIVE_COLORS.tick, callback: (v) => formatRupiahShort(v) },
        },
      },
    },
  });

  // Chart 2: Top 10 Daerah Horizontal Bar (Omzet & Profit)
  const areaMap = new Map();
  pos.forEach((p) => {
    const k = p.daerah_tujuan || "Lainnya";
    if (!areaMap.has(k)) areaMap.set(k, { omzet: 0, profit: 0 });
    areaMap.get(k).omzet += p.harga_jual_customer;
    areaMap.get(k).profit += p.margin_profit;
  });
  const topAreas = [...areaMap.entries()].sort((a, b) => b[1].omzet - a[1].omzet).slice(0, 10);

  mountChart("chart-finance-area", {
    type: "bar",
    data: {
      labels: topAreas.map(([k]) => k),
      datasets: [
        {
          label: "Omzet",
          data: topAreas.map(([, v]) => v.omzet),
          backgroundColor: EXECUTIVE_COLORS.primary,
          hoverBackgroundColor: EXECUTIVE_COLORS.primaryHover,
          borderRadius: 4,
        },
        {
          label: "Profit",
          data: topAreas.map(([, v]) => v.profit),
          backgroundColor: EXECUTIVE_COLORS.emerald,
          borderRadius: 4,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: { usePointStyle: true, boxWidth: 8, font: CHART_FONT, color: EXECUTIVE_COLORS.tick },
        },
        tooltip: {
          backgroundColor: EXECUTIVE_COLORS.tooltipBg,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${formatRupiah(ctx.parsed.x)}`,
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
}
