/**
 * Halaman 3: Monitoring PO 360° (po360)
 * Search + 4 Dropdown Filters + Paginated Read-Only Table + Click-Row Detail Modal
 */

import {
  formatRupiah,
  formatPercent,
  formatNumber,
  formatDateID,
  maskBankAccount,
  statusBadge,
  escapeHtml,
  renderIcons,
} from "../utils.js";

const filters = {
  search: "",
  daerah: "ALL",
  kategori: "ALL",
  statusAkhir: "ALL",
  statusBayar: "ALL",
  page: 1,
  pageSize: 12,
};

export function renderPo360Page(container, state, { openPoModal }) {
  const allPos = state.filteredPOs;

  const uniqueDaerah = [...new Set(allPos.map((p) => p.daerah_tujuan).filter(Boolean))].sort();
  const uniqueKategori = [...new Set(allPos.map((p) => p.kategori_produk).filter(Boolean))].sort();
  const uniqueStatusAkhir = ["Selesai & Lunas", "Dalam Proses", "Butuh Tindakan"];
  const uniqueStatusBayar = ["Lunas", "Diproses Finance", "Diajukan", "Belum Diajukan"];

  const q = filters.search.trim().toLowerCase();
  const matched = allPos.filter((p) => {
    if (filters.daerah !== "ALL" && p.daerah_tujuan !== filters.daerah) return false;
    if (filters.kategori !== "ALL" && p.kategori_produk !== filters.kategori) return false;
    if (filters.statusAkhir !== "ALL" && p.status_akhir_po !== filters.statusAkhir) return false;
    if (filters.statusBayar !== "ALL" && (p.status_pembayaran || "Belum Diajukan") !== filters.statusBayar) return false;
    if (q) {
      const hay = `${p.no_po} ${p.nama_mitra} ${p.daerah_tujuan} ${p.kategori_produk} ${p.detail_produk} ${p.pic_tele_cs}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(matched.length / filters.pageSize));
  if (filters.page > totalPages) filters.page = totalPages;
  if (filters.page < 1) filters.page = 1;
  const startIdx = (filters.page - 1) * filters.pageSize;
  const pageItems = matched.slice(startIdx, startIdx + filters.pageSize);

  const sumOmzet = matched.reduce((s, p) => s + p.harga_jual_customer, 0);
  const sumProfit = matched.reduce((s, p) => s + p.margin_profit, 0);
  const hasActiveFilter =
    Boolean(q) ||
    filters.daerah !== "ALL" ||
    filters.kategori !== "ALL" ||
    filters.statusAkhir !== "ALL" ||
    filters.statusBayar !== "ALL";

  container.innerHTML = `
    <div class="space-y-5 animate-fade-in">
      <!-- Search & Filters Bar -->
      <section class="exec-card p-5">
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3">
          <div class="xl:col-span-4 relative">
            <i data-lucide="search" class="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            <input
              id="po360-search"
              type="search"
              value="${escapeHtml(filters.search)}"
              placeholder="Cari No_PO, Nama Mitra, Daerah, Produk..."
              class="w-full pl-9 pr-3 py-2 text-sm input-exec rounded-lg"
            />
          </div>

          <div class="xl:col-span-2">
            <select id="po360-filter-daerah" class="w-full py-2 px-3 text-xs font-medium select-exec rounded-lg">
              <option value="ALL">Semua Daerah</option>
              ${uniqueDaerah.map((d) => `<option value="${escapeHtml(d)}" ${filters.daerah === d ? "selected" : ""}>${escapeHtml(d)}</option>`).join("")}
            </select>
          </div>

          <div class="xl:col-span-2">
            <select id="po360-filter-kategori" class="w-full py-2 px-3 text-xs font-medium select-exec rounded-lg">
              <option value="ALL">Semua Kategori</option>
              ${uniqueKategori.map((k) => `<option value="${escapeHtml(k)}" ${filters.kategori === k ? "selected" : ""}>${escapeHtml(k)}</option>`).join("")}
            </select>
          </div>

          <div class="xl:col-span-2">
            <select id="po360-filter-status-akhir" class="w-full py-2 px-2.5 text-xs font-medium select-exec rounded-lg">
              <option value="ALL">Status Akhir: Semua</option>
              ${uniqueStatusAkhir.map((st) => `<option value="${escapeHtml(st)}" ${filters.statusAkhir === st ? "selected" : ""}>${escapeHtml(st)}</option>`).join("")}
            </select>
          </div>

          <div class="xl:col-span-2">
            <select id="po360-filter-status-bayar" class="w-full py-2 px-2.5 text-xs font-medium select-exec rounded-lg">
              <option value="ALL">Bayar: Semua</option>
              ${uniqueStatusBayar.map((sb) => `<option value="${escapeHtml(sb)}" ${filters.statusBayar === sb ? "selected" : ""}>${escapeHtml(sb)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="mt-3.5 pt-3.5 border-t border-soft flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Menampilkan <strong class="text-ink">${formatNumber(matched.length)}</strong> dari ${formatNumber(allPos.length)} PO</span>
            <span>Omzet terfilter: <strong class="text-brand tabular-nums">${formatRupiah(sumOmzet)}</strong></span>
            <span>Profit terfilter: <strong class="text-profit tabular-nums">${formatRupiah(sumProfit)}</strong></span>
          </div>
          <div class="flex items-center gap-3">
            ${
              hasActiveFilter
                ? `<button id="po360-reset-filters" type="button" class="inline-flex items-center gap-1 text-danger hover:opacity-80 font-semibold transition-opacity">
                    <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>Reset Filter
                  </button>`
                : ""
            }
            <span class="text-ink-muted">Klik baris mana saja untuk membuka Modal Detail 360°</span>
          </div>
        </div>
      </section>

      <!-- Full Data Table -->
      <section class="exec-card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse table-exec">
            <thead>
              <tr class="text-[11px] font-semibold uppercase tracking-wider">
                <th class="py-3 px-4">No. PO</th>
                <th class="py-3 px-3">Daerah &amp; Mitra</th>
                <th class="py-3 px-3">Kategori &amp; Produk</th>
                <th class="py-3 px-3 text-right">Harga Jual</th>
                <th class="py-3 px-3 text-right">Biaya Mitra</th>
                <th class="py-3 px-3 text-right">Profit &amp; Margin</th>
                <th class="py-3 px-3 text-center">Foto / Kirim</th>
                <th class="py-3 px-3 text-center">Pembayaran</th>
                <th class="py-3 px-4 text-center">Status Akhir</th>
              </tr>
            </thead>
            <tbody class="text-sm">
              ${
                pageItems.length === 0
                  ? `<tr><td colspan="9" class="py-12 text-center text-ink-secondary">Tidak ada pesanan yang cocok dengan pencarian atau filter.</td></tr>`
                  : pageItems
                      .map(
                        (po) => `
                          <tr
                            class="row-clickable group"
                            data-open-po="${escapeHtml(po.no_po)}"
                          >
                            <td class="py-3.5 px-4 whitespace-nowrap">
                              <div class="po-link group-hover:underline tabular-nums">${escapeHtml(po.no_po)}</div>
                              <div class="text-xs text-ink-secondary">${formatDateID(po.tanggal_order)}</div>
                            </td>
                            <td class="py-3.5 px-3">
                              <div class="font-semibold text-ink-strong">${escapeHtml(po.nama_mitra)}</div>
                              <div class="text-xs text-ink-secondary">${escapeHtml(po.daerah_tujuan)} · PIC: ${escapeHtml(po.pic_tele_cs)}</div>
                            </td>
                            <td class="py-3.5 px-3 max-w-xs">
                              <div class="font-medium text-ink-strong">${escapeHtml(po.kategori_produk)}</div>
                              <div class="text-xs text-ink-secondary line-clamp-1">${escapeHtml(po.detail_produk)}</div>
                            </td>
                            <td class="py-3.5 px-3 text-right font-semibold text-ink tabular-nums whitespace-nowrap">${formatRupiah(po.harga_jual_customer)}</td>
                            <td class="py-3.5 px-3 text-right text-ink-secondary tabular-nums whitespace-nowrap">${formatRupiah(po.total_harga_mitra)}</td>
                            <td class="py-3.5 px-3 text-right whitespace-nowrap">
                              <div class="font-bold text-profit tabular-nums">${formatRupiah(po.margin_profit)}</div>
                              <div class="text-[11px] font-semibold text-ink-secondary tabular-nums">${formatPercent(po.persentase_margin)}</div>
                            </td>
                            <td class="py-3.5 px-3 text-center">
                              <div class="flex flex-col items-center gap-1">
                                ${statusBadge(po.status_foto_hasil, "Belum Turun")}
                                ${statusBadge(po.status_pengiriman, "Belum Turun")}
                              </div>
                            </td>
                            <td class="py-3.5 px-3 text-center">${statusBadge(po.status_pembayaran, "Belum Diajukan")}</td>
                            <td class="py-3.5 px-4 text-center">
                              ${statusBadge(po.status_akhir_po)}
                              ${
                                po.jumlah_revisi_kendala > 0
                                  ? `<div class="mt-1 text-[11px] font-semibold text-danger">${po.jumlah_revisi_kendala} catatan kendala</div>`
                                  : ""
                              }
                            </td>
                          </tr>
                        `
                      )
                      .join("")
              }
            </tbody>
          </table>
        </div>

        <!-- Pagination Bar -->
        <div class="px-5 py-3.5 table-pagination flex flex-wrap items-center justify-between gap-3 text-xs">
          <div class="flex items-center gap-2 text-ink-secondary">
            <span>Baris per halaman:</span>
            <select id="po360-page-size" class="select-exec rounded-md px-2 py-1 font-medium">
              ${[10, 12, 20, 55]
                .map((n) => `<option value="${n}" ${filters.pageSize === n ? "selected" : ""}>${n}</option>`)
                .join("")}
            </select>
            <span class="ml-2 text-ink-secondary">
              ${matched.length === 0 ? "0" : `${startIdx + 1}–${Math.min(startIdx + filters.pageSize, matched.length)}`} dari ${formatNumber(matched.length)} PO
            </span>
          </div>
          <div class="flex items-center gap-1.5">
            <button
              id="po360-prev"
              type="button"
              ${filters.page <= 1 ? "disabled" : ""}
              class="px-3 py-1.5 rounded-lg font-semibold btn-pager"
            >Sebelumnya</button>
            <span class="px-3 py-1.5 font-semibold text-ink-strong tabular-nums">Hal ${filters.page} / ${totalPages}</span>
            <button
              id="po360-next"
              type="button"
              ${filters.page >= totalPages ? "disabled" : ""}
              class="px-3 py-1.5 rounded-lg font-semibold btn-pager"
            >Berikutnya</button>
          </div>
        </div>
      </section>
    </div>
  `;

  // Event listeners
  const rerender = () => {
    renderPo360Page(container, state, { openPoModal });
    renderIcons();
  };

  const searchInput = container.querySelector("#po360-search");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const posCursor = e.target.selectionStart;
      filters.search = e.target.value;
      filters.page = 1;
      rerender();
      const refreshed = container.querySelector("#po360-search");
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(posCursor, posCursor);
      }
    });
  }

  const bindSelect = (id, key) => {
    const el = container.querySelector(id);
    if (el) {
      el.addEventListener("change", () => {
        filters[key] = el.value;
        filters.page = 1;
        rerender();
      });
    }
  };
  bindSelect("#po360-filter-daerah", "daerah");
  bindSelect("#po360-filter-kategori", "kategori");
  bindSelect("#po360-filter-status-akhir", "statusAkhir");
  bindSelect("#po360-filter-status-bayar", "statusBayar");

  const pageSizeEl = container.querySelector("#po360-page-size");
  if (pageSizeEl) {
    pageSizeEl.addEventListener("change", () => {
      filters.pageSize = parseInt(pageSizeEl.value, 10) || 12;
      filters.page = 1;
      rerender();
    });
  }

  const resetBtn = container.querySelector("#po360-reset-filters");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      filters.search = "";
      filters.daerah = "ALL";
      filters.kategori = "ALL";
      filters.statusAkhir = "ALL";
      filters.statusBayar = "ALL";
      filters.page = 1;
      rerender();
    });
  }

  const prevBtn = container.querySelector("#po360-prev");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (filters.page > 1) {
        filters.page -= 1;
        rerender();
      }
    });
  }
  const nextBtn = container.querySelector("#po360-next");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      if (filters.page < totalPages) {
        filters.page += 1;
        rerender();
      }
    });
  }

  container.querySelectorAll("[data-open-po]").forEach((tr) => {
    tr.addEventListener("click", () => openPoModal(tr.dataset.openPo));
  });
}

/**
 * Renders the Modal Detail PO 360° body HTML for a single PO record.
 */
export function buildPoDetailModalHTML(po, relatedIssues) {
  const maskedRek = maskBankAccount(po.rekening_mitra);
  return `
    <div class="space-y-6">
      <!-- Top Summary Header -->
      <div class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-soft">
        <div>
          <div class="flex items-center gap-2.5 flex-wrap">
            <h3 class="text-xl font-extrabold text-ink tabular-nums">${escapeHtml(po.no_po)}</h3>
            ${statusBadge(po.status_akhir_po)}
            ${statusBadge(po.status_turun_data)}
          </div>
          <p class="text-xs text-ink-secondary mt-1">
            Order masuk: <strong class="text-ink-strong">${formatDateID(po.tanggal_order)}${po.jam_order ? ` · ${escapeHtml(po.jam_order)} WIB` : ""}</strong>
            &nbsp;|&nbsp; PIC Tele/CS: <strong class="text-ink-strong">${escapeHtml(po.pic_tele_cs)}</strong>
          </p>
        </div>
        <div class="text-right">
          <div class="text-[11px] uppercase tracking-wider font-semibold text-ink-muted">Profit Bersih</div>
          <div class="text-xl font-extrabold text-profit tabular-nums">${formatRupiah(po.margin_profit)}</div>
          <div class="text-xs font-semibold text-profit-accent tabular-nums">Margin ${formatPercent(po.persentase_margin)}</div>
        </div>
      </div>

      <!-- Detail Pesanan & Rincian Finansial -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-xl modal-subcard p-4 space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-ink-secondary flex items-center gap-1.5">
            <i data-lucide="package" class="w-3.5 h-3.5 text-brand-bright"></i>Detail Pesanan
          </h4>
          <dl class="space-y-2 text-sm">
            <div class="flex justify-between gap-3">
              <dt class="text-ink-secondary">Daerah Tujuan</dt>
              <dd class="font-semibold text-ink-strong text-right">${escapeHtml(po.daerah_tujuan)}</dd>
            </div>
            <div class="flex justify-between gap-3">
              <dt class="text-ink-secondary">Kategori</dt>
              <dd class="font-semibold text-ink-strong text-right">${escapeHtml(po.kategori_produk)}</dd>
            </div>
            <div>
              <dt class="text-ink-secondary text-xs mb-0.5">Deskripsi Produk</dt>
              <dd class="text-ink-strong text-xs leading-relaxed modal-subcard-white rounded-lg p-2.5">${escapeHtml(po.detail_produk)}</dd>
            </div>
            <div class="flex justify-between gap-3 pt-1">
              <dt class="text-ink-secondary text-xs">Perubahan Produk</dt>
              <dd class="text-xs font-medium text-ink-strong text-right">${escapeHtml(po.perubahan_produk || "Tidak Ada")}</dd>
            </div>
          </dl>
        </div>

        <div class="rounded-xl modal-subcard p-4 space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-ink-secondary flex items-center gap-1.5">
            <i data-lucide="calculator" class="w-3.5 h-3.5 text-profit-accent"></i>Rincian Finansial
          </h4>
          <dl class="space-y-2 text-sm">
            <div class="flex justify-between">
              <dt class="text-ink-secondary">Harga Jual Customer</dt>
              <dd class="font-bold text-brand tabular-nums">${formatRupiah(po.harga_jual_customer)}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-ink-secondary">Harga Standar Mitra</dt>
              <dd class="font-medium text-ink-strong tabular-nums">${formatRupiah(po.harga_standar)}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-ink-secondary">Biaya Tambahan</dt>
              <dd class="font-medium text-ink-strong tabular-nums">${formatRupiah(po.biaya_tambahan)}</dd>
            </div>
            <div class="flex justify-between pt-1.5 border-t border-subtle">
              <dt class="font-semibold text-ink-strong">Total Biaya Mitra</dt>
              <dd class="font-bold text-ink tabular-nums">${formatRupiah(po.total_harga_mitra)}</dd>
            </div>
            <div class="flex justify-between modal-highlight-profit -mx-1 px-2.5 py-2 rounded-lg">
              <dt class="font-bold text-profit">Margin Profit (${formatPercent(po.persentase_margin)})</dt>
              <dd class="font-extrabold text-profit tabular-nums">${formatRupiah(po.margin_profit)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- Info Mitra & Pembayaran (Rekening Disensor) -->
      <div class="rounded-xl modal-subcard-white p-4">
        <h4 class="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-3 flex items-center gap-1.5">
          <i data-lucide="building-2" class="w-3.5 h-3.5 text-brand-bright"></i>Informasi Mitra &amp; Pembayaran
        </h4>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <div class="text-xs text-ink-secondary">Mitra Pelaksana</div>
            <div class="font-bold text-ink">${escapeHtml(po.nama_mitra)}</div>
            <div class="text-xs text-ink-secondary">${escapeHtml(po.id_mitra)} · WA: ${escapeHtml(po.no_wa_mitra)}</div>
          </div>
          <div>
            <div class="text-xs text-ink-secondary flex items-center gap-1">
              Rekening Mitra <span class="text-[10px] px-1.5 py-0.5 rounded tag-censored font-semibold">Tersensor</span>
            </div>
            <div class="font-mono text-xs font-semibold text-ink-strong mt-0.5">${escapeHtml(maskedRek)}</div>
          </div>
          <div>
            <div class="text-xs text-ink-secondary mb-1">Status Pembayaran (${escapeHtml(po.id_pengajuan)})</div>
            <div class="flex items-center gap-2 flex-wrap">
              ${statusBadge(po.status_pembayaran, "Belum Diajukan")}
              ${po.tanggal_transfer ? `<span class="text-xs text-ink-secondary">Transfer: ${formatDateID(po.tanggal_transfer)}</span>` : ""}
            </div>
          </div>
        </div>
      </div>

      <!-- Progres Foto Hasil & Foto Lokasi -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-xl modal-subcard-white p-4">
          <div class="flex items-center justify-between mb-2.5">
            <h4 class="text-xs font-bold uppercase tracking-wider text-ink-secondary">Progres Foto Hasil</h4>
            ${statusBadge(po.status_foto_hasil, "Belum Diproses")}
          </div>
          <dl class="space-y-1.5 text-xs">
            <div class="flex justify-between"><dt class="text-ink-secondary">Target Upload</dt><dd class="font-medium text-ink-strong tabular-nums">${escapeHtml(po.target_foto_hasil || "-")}</dd></div>
            <div class="flex justify-between"><dt class="text-ink-secondary">Waktu Upload</dt><dd class="font-medium text-ink-strong tabular-nums">${escapeHtml(po.waktu_upload_hasil || "Belum diunggah")}</dd></div>
            <div class="flex justify-between items-center"><dt class="text-ink-secondary">Konfirmasi Tele/CS</dt><dd>${statusBadge(po.konfirmasi_hasil_tele_cs, "Belum")}</dd></div>
          </dl>
        </div>

        <div class="rounded-xl modal-subcard-white p-4">
          <div class="flex items-center justify-between mb-2.5">
            <h4 class="text-xs font-bold uppercase tracking-wider text-ink-secondary">Progres Foto Lokasi &amp; Kirim</h4>
            ${statusBadge(po.status_pengiriman, "Belum Diproses")}
          </div>
          <dl class="space-y-1.5 text-xs">
            <div class="flex justify-between"><dt class="text-ink-secondary">Target Tiba</dt><dd class="font-medium text-ink-strong tabular-nums">${escapeHtml(po.target_foto_lokasi || "-")}</dd></div>
            <div class="flex justify-between"><dt class="text-ink-secondary">Waktu Upload Lokasi</dt><dd class="font-medium text-ink-strong tabular-nums">${escapeHtml(po.waktu_upload_lokasi || "Belum diunggah")}</dd></div>
            <div class="flex justify-between items-center"><dt class="text-ink-secondary">Konfirmasi Tele/CS</dt><dd>${statusBadge(po.konfirmasi_lokasi_tele_cs, "Belum")}</dd></div>
          </dl>
        </div>
      </div>

      <!-- Riwayat Revisi & Kendala -->
      <div class="rounded-xl modal-subcard-white p-4">
        <div class="flex items-center justify-between mb-3">
          <h4 class="text-xs font-bold uppercase tracking-wider text-ink-secondary flex items-center gap-1.5">
            <i data-lucide="history" class="w-3.5 h-3.5 text-danger"></i>Riwayat Revisi &amp; Kendala (${formatNumber(relatedIssues.length)})
          </h4>
        </div>
        ${
          relatedIssues.length === 0
            ? `<div class="rounded-lg modal-issue-ok px-4 py-3 text-xs font-medium flex items-center gap-2">
                <i data-lucide="shield-check" class="w-4 h-4"></i>Tidak Ada Kendala — pesanan berjalan tanpa catatan revisi atau hambatan.
              </div>`
            : `<div class="space-y-2.5">
                ${relatedIssues
                  .map(
                    (iss) => `
                      <div class="rounded-lg modal-issue-item p-3 text-xs">
                        <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <div class="flex items-center gap-2">
                            <span class="font-bold text-ink-strong">${formatDateID(iss.tanggal_kejadian)}</span>
                            ${statusBadge(iss.tahap_masalah)}
                            <span class="font-semibold text-ink-strong">${escapeHtml(iss.jenis_kendala)}</span>
                          </div>
                          ${statusBadge(iss.status_penyelesaian)}
                        </div>
                        <p class="text-ink-secondary leading-relaxed">${escapeHtml(iss.detail_revisi_atau_kendala)}</p>
                      </div>
                    `
                  )
                  .join("")}
              </div>`
        }
      </div>
    </div>
  `;
}
