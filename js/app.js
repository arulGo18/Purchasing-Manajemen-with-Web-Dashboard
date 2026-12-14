/**
 * Main SPA Application Controller — PURCHASING TOKO XYZ (100% READ-ONLY)
 */

import { APP_CONFIG } from "./config.js";
import { fetchDashboardData } from "./api.js";
import { destroyAllCharts } from "./charts.js";
import { formatTimestampWIB, isWithinDateRange, renderIcons } from "./utils.js";
import { renderOverviewPage } from "./pages/overview.js";
import { renderFinancePage } from "./pages/finance.js";
import { renderPo360Page, buildPoDetailModalHTML } from "./pages/po360.js";
import { renderVendorsPage } from "./pages/vendors.js";
import { renderIssuesPage } from "./pages/issues.js";

const PAGE_META = {
  overview: {
    title: "Ringkasan Eksekutif",
    subtitle: "Pantauan pendapatan, biaya mitra, profit, dan performa operasional harian",
  },
  finance: {
    title: "Keuangan & Profit",
    subtitle: "Analisis margin per kategori & area serta status pembayaran mitra",
  },
  po360: {
    title: "Monitoring PO 360°",
    subtitle: "Pencarian, filter lintas-status, dan inspeksi detail penuh tiap pesanan",
  },
  vendors: {
    title: "Performa Mitra & Area",
    subtitle: "Peringkat mitra pelaksana, skor kelancaran, dan sebaran pesanan per kota",
  },
  issues: {
    title: "Kendala & Revisi",
    subtitle: "Pelacakan log revisi foto hasil & kendala pengiriman secara read-only",
  },
};

const state = {
  activePage: "overview",
  mode: "snapshot",
  fetchedAt: null,
  fallbackReason: null,
  dateFrom: "",
  dateTo: "",
  minDate: "",
  maxDate: "",
  dataset: {
    meta: {},
    purchasing360: [],
    mitra: [],
    pembayaran: [],
    kendala: [],
  },
  filteredPOs: [],
};

// DOM References
const dom = {
  pageTitle: document.getElementById("topbar-page-title"),
  pageSubtitle: document.getElementById("topbar-page-subtitle"),
  connectionBadge: document.getElementById("connection-status-badge"),
  lastUpdated: document.getElementById("last-updated-text"),
  refreshBtn: document.getElementById("btn-refresh-data"),
  refreshIcon: document.getElementById("icon-refresh-data"),
  dateFrom: document.getElementById("global-date-from"),
  dateTo: document.getElementById("global-date-to"),
  dateReset: document.getElementById("btn-reset-date"),
  content: document.getElementById("app-content"),
  sidebar: document.getElementById("app-sidebar"),
  sidebarBackdrop: document.getElementById("sidebar-backdrop"),
  openSidebarBtn: document.getElementById("btn-open-sidebar"),
  closeSidebarBtn: document.getElementById("btn-close-sidebar"),
  navButtons: Array.from(document.querySelectorAll("[data-nav-page]")),
  urgentNavCount: document.getElementById("nav-badge-issues"),
  modal: document.getElementById("po-detail-modal"),
  modalBody: document.getElementById("po-detail-modal-body"),
  modalCloseBtn: document.getElementById("btn-close-po-modal"),
  modalCloseFooterBtn: document.getElementById("btn-close-po-modal-footer"),
  spreadsheetLink: document.getElementById("link-open-spreadsheet"),
};

function computeFilteredPOs() {
  state.filteredPOs = state.dataset.purchasing360.filter((po) =>
    isWithinDateRange(po.tanggal_order, state.dateFrom, state.dateTo)
  );
}

function updateConnectionIndicator() {
  if (!dom.connectionBadge) return;
  if (state.mode === "live") {
    dom.connectionBadge.className = "status-badge badge-success";
    dom.connectionBadge.innerHTML =
      '<span class="status-dot-md"></span>Live: Google Sheets';
    dom.connectionBadge.title = "Terhubung real-time ke Google Apps Script Web App";
  } else {
    dom.connectionBadge.className = "status-badge badge-warning";
    dom.connectionBadge.innerHTML =
      '<span class="status-dot-md"></span>Mode Snapshot Lokal';
    dom.connectionBadge.title =
      state.fallbackReason || "Menggunakan data/snapshot.json (API_URL belum diisi di js/config.js)";
  }

  if (dom.lastUpdated) {
    dom.lastUpdated.textContent = `Update: ${formatTimestampWIB(state.fetchedAt)}`;
  }
}

function updateNavActiveState() {
  dom.navButtons.forEach((btn) => {
    const isActive = btn.dataset.navPage === state.activePage;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-current", isActive ? "page" : "false");
  });

  const meta = PAGE_META[state.activePage] || PAGE_META.overview;
  if (dom.pageTitle) dom.pageTitle.textContent = meta.title;
  if (dom.pageSubtitle) dom.pageSubtitle.textContent = meta.subtitle;
  document.title = `${meta.title} — ${APP_CONFIG.APP_TITLE}`;

  // Update open issues badge in sidebar
  if (dom.urgentNavCount) {
    const poSet = new Set(state.filteredPOs.map((p) => p.no_po));
    const openCount = state.dataset.kendala.filter(
      (k) => poSet.has(k.no_po) && k.status_penyelesaian === "Open"
    ).length;
    dom.urgentNavCount.textContent = String(openCount);
    dom.urgentNavCount.classList.toggle("hidden", openCount === 0);
  }
}

function renderActivePage() {
  if (!dom.content) return;
  destroyAllCharts();
  computeFilteredPOs();
  updateNavActiveState();

  const helpers = {
    openPoModal,
    navigateTo,
  };

  switch (state.activePage) {
    case "finance":
      renderFinancePage(dom.content, state, helpers);
      break;
    case "po360":
      renderPo360Page(dom.content, state, helpers);
      break;
    case "vendors":
      renderVendorsPage(dom.content, state, helpers);
      break;
    case "issues":
      renderIssuesPage(dom.content, state, helpers);
      break;
    case "overview":
    default:
      renderOverviewPage(dom.content, state, helpers);
      break;
  }

  renderIcons();
}

function navigateTo(pageKey) {
  if (!PAGE_META[pageKey]) pageKey = "overview";
  state.activePage = pageKey;
  if (window.location.hash !== `#${pageKey}`) {
    history.replaceState(null, "", `#${pageKey}`);
  }
  closeMobileSidebar();
  renderActivePage();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openPoModal(noPo) {
  const po = state.dataset.purchasing360.find((p) => p.no_po === noPo);
  if (!po || !dom.modal || !dom.modalBody) return;
  const relatedIssues = state.dataset.kendala.filter((k) => k.no_po === noPo);
  dom.modalBody.innerHTML = buildPoDetailModalHTML(po, relatedIssues);
  dom.modal.classList.remove("hidden");
  dom.modal.classList.add("flex");
  document.body.classList.add("overflow-hidden");
  renderIcons();
}

function closePoModal() {
  if (!dom.modal) return;
  dom.modal.classList.add("hidden");
  dom.modal.classList.remove("flex");
  document.body.classList.remove("overflow-hidden");
}

function openMobileSidebar() {
  if (!dom.sidebar || !dom.sidebarBackdrop) return;
  dom.sidebar.classList.remove("-translate-x-full");
  dom.sidebarBackdrop.classList.remove("hidden");
}

function closeMobileSidebar() {
  if (!dom.sidebar || !dom.sidebarBackdrop) return;
  dom.sidebar.classList.add("-translate-x-full");
  dom.sidebarBackdrop.classList.add("hidden");
}

async function loadData(isManualRefresh = false) {
  if (dom.refreshBtn) dom.refreshBtn.disabled = true;
  if (dom.refreshIcon) dom.refreshIcon.classList.add("is-spinning");

  if (!isManualRefresh && dom.content) {
    dom.content.innerHTML = `
      <div class="exec-card p-12 flex flex-col items-center justify-center gap-3 text-ink-secondary">
        <div class="w-8 h-8 rounded-full border-2 spinner-brand is-spinning"></div>
        <p class="text-sm font-medium">Memuat data operasional PURCHASING TOKO XYZ...</p>
      </div>
    `;
  }

  try {
    const result = await fetchDashboardData();
    state.mode = result.mode;
    state.fetchedAt = result.fetchedAt;
    state.fallbackReason = result.fallbackReason;
    state.dataset = result.data;

    // Initialize global date boundaries once on first load
    const dates = state.dataset.purchasing360
      .map((p) => p.tanggal_order)
      .filter(Boolean)
      .sort();
    if (dates.length > 0) {
      state.minDate = dates[0];
      state.maxDate = dates[dates.length - 1];
      if (!state.dateFrom) state.dateFrom = state.minDate;
      if (!state.dateTo) state.dateTo = state.maxDate;
      if (dom.dateFrom) {
        dom.dateFrom.min = state.minDate;
        dom.dateFrom.max = state.maxDate;
        dom.dateFrom.value = state.dateFrom;
      }
      if (dom.dateTo) {
        dom.dateTo.min = state.minDate;
        dom.dateTo.max = state.maxDate;
        dom.dateTo.value = state.dateTo;
      }
    }

    updateConnectionIndicator();
    renderActivePage();
  } catch (err) {
    console.error("[APP] Gagal memuat data:", err);
    if (dom.content) {
      dom.content.innerHTML = `
        <div class="exec-card alert-danger-card p-8 text-center space-y-2">
          <p class="text-base font-bold text-danger">Gagal memuat data dashboard</p>
          <p class="text-xs text-danger">${err.message || "Terjadi kesalahan saat membaca sumber data."}</p>
        </div>
      `;
    }
  } finally {
    if (dom.refreshBtn) dom.refreshBtn.disabled = false;
    if (dom.refreshIcon) dom.refreshIcon.classList.remove("is-spinning");
  }
}

function initEvents() {
  // Sidebar navigation
  dom.navButtons.forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.navPage));
  });

  // Hash navigation support
  window.addEventListener("hashchange", () => {
    const h = window.location.hash.replace(/^#/, "");
    if (PAGE_META[h] && h !== state.activePage) {
      state.activePage = h;
      renderActivePage();
    }
  });

  // Global Date Filters
  if (dom.dateFrom) {
    dom.dateFrom.addEventListener("change", () => {
      state.dateFrom = dom.dateFrom.value;
      renderActivePage();
    });
  }
  if (dom.dateTo) {
    dom.dateTo.addEventListener("change", () => {
      state.dateTo = dom.dateTo.value;
      renderActivePage();
    });
  }
  if (dom.dateReset) {
    dom.dateReset.addEventListener("click", () => {
      state.dateFrom = state.minDate;
      state.dateTo = state.maxDate;
      if (dom.dateFrom) dom.dateFrom.value = state.dateFrom;
      if (dom.dateTo) dom.dateTo.value = state.dateTo;
      renderActivePage();
    });
  }

  // Refresh Data button
  if (dom.refreshBtn) {
    dom.refreshBtn.addEventListener("click", () => loadData(true));
  }

  // Mobile sidebar controls
  if (dom.openSidebarBtn) dom.openSidebarBtn.addEventListener("click", openMobileSidebar);
  if (dom.closeSidebarBtn) dom.closeSidebarBtn.addEventListener("click", closeMobileSidebar);
  if (dom.sidebarBackdrop) dom.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  // Modal close handlers
  if (dom.modalCloseBtn) dom.modalCloseBtn.addEventListener("click", closePoModal);
  if (dom.modalCloseFooterBtn) dom.modalCloseFooterBtn.addEventListener("click", closePoModal);
  if (dom.modal) {
    dom.modal.addEventListener("click", (e) => {
      if (e.target === dom.modal) closePoModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePoModal();
  });

  // Spreadsheet reference link (read-only external link)
  if (dom.spreadsheetLink && APP_CONFIG.SPREADSHEET_URL) {
    dom.spreadsheetLink.href = APP_CONFIG.SPREADSHEET_URL;
  }
}

// Bootstrap
const initialHash = window.location.hash.replace(/^#/, "");
if (PAGE_META[initialHash]) {
  state.activePage = initialHash;
}
initEvents();
renderIcons();
loadData(false);
