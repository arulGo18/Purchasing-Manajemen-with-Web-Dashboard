/**
 * Chart.js instance lifecycle manager & executive theme defaults.
 */

const activeCharts = new Map();

export function destroyAllCharts() {
  for (const chart of activeCharts.values()) {
    try {
      chart.destroy();
    } catch (_) {
      // Ignore already destroyed chart
    }
  }
  activeCharts.clear();
}

export function mountChart(canvasId, config) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !window.Chart) return null;

  if (activeCharts.has(canvasId)) {
    try {
      activeCharts.get(canvasId).destroy();
    } catch (_) {
      // Ignore
    }
    activeCharts.delete(canvasId);
  }

  const ctx = canvas.getContext("2d");
  const chart = new window.Chart(ctx, config);
  activeCharts.set(canvasId, chart);
  return chart;
}

export const CHART_FONT = {
  family: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  size: 11,
};

function cssToken(name, fallback) {
  if (typeof window === "undefined" || !window.getComputedStyle) return fallback;
  const val = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

export const EXECUTIVE_COLORS = {
  get primary() {
    return cssToken("--chart-primary", "#0EA5E9");
  },
  get primaryHover() {
    return cssToken("--chart-primary-hover", "#0284C7");
  },
  get primarySoft() {
    return cssToken("--chart-primary-soft", "rgba(14, 165, 233, 0.15)");
  },
  get indigo() {
    return this.primary;
  },
  get indigoSoft() {
    return this.primarySoft;
  },
  get secondary() {
    return cssToken("--chart-secondary", "#BAE6FD");
  },
  get secondaryBorder() {
    return cssToken("--chart-secondary-border", "#7DD3FC");
  },
  get secondarySoft() {
    return cssToken("--chart-secondary-soft", "rgba(125, 211, 252, 0.35)");
  },
  get slate() {
    return cssToken("--chart-tick", "#526D8A");
  },
  get slateSoft() {
    return this.secondarySoft;
  },
  get emerald() {
    return cssToken("--chart-profit", "#0D9488");
  },
  get emeraldSoft() {
    return cssToken("--chart-profit-soft", "rgba(13, 148, 136, 0.16)");
  },
  get amber() {
    return cssToken("--chart-amber", "#F59E0B");
  },
  get amberSoft() {
    return cssToken("--chart-amber-soft", "rgba(245, 158, 11, 0.16)");
  },
  get rose() {
    return cssToken("--chart-rose", "#F43F5E");
  },
  get roseSoft() {
    return cssToken("--chart-rose-soft", "rgba(244, 63, 94, 0.14)");
  },
  get sky() {
    return cssToken("--brand-600", "#0284C7");
  },
  get cyan() {
    return cssToken("--chart-cyan", "#06B6D4");
  },
  get grid() {
    return cssToken("--chart-grid", "#E3F0FC");
  },
  get tick() {
    return cssToken("--chart-tick", "#526D8A");
  },
  get label() {
    return cssToken("--chart-label", "#173A5E");
  },
  get tooltipBg() {
    return cssToken("--chart-tooltip-bg", "#0C2340");
  },
};
