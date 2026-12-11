// The selling funnel's runtime (platform-owned: the build writes it from
// shared/selling-funnel.ts FUNNEL_RUNTIME_SOURCE every time, so an edit here never ships).
// It reports paywall_shown and cta_click from the data-shipsite-paywall / data-shipsite-cta
// marks the site's paywall cards and checkout buttons carry. The first install on a page
// wins; a reporting error never touches the page.

let installed = false;

function funnelProps(el) {
  const out = {};
  const moment = el.getAttribute("data-shipsite-moment");
  const offer = el.getAttribute("data-shipsite-offer");
  const variant = el.getAttribute("data-shipsite-variant");
  const experiment = el.getAttribute("data-experiment");
  if (moment) out.moment = moment;
  if (offer) out.offer = offer;
  if (variant) out.variant = variant;
  if (experiment) out.experiment = experiment;
  return out;
}

function visible(el) {
  if (!el.isConnected) return false;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 1 || rect.height <= 1) return false;
  const style = window.getComputedStyle(el);
  return style.display !== "none" && style.visibility !== "hidden";
}

export function installShipsiteFunnel(track) {
  if (installed) return;
  installed = true;
  const shown = new WeakSet();
  const watching = new WeakSet();
  let io = null;

  const markShown = (el) => {
    if (shown.has(el)) return;
    shown.add(el);
    try { track("paywall_shown", funnelProps(el)); } catch { /* the page keeps working */ }
  };

  const watch = (el) => {
    if (shown.has(el) || watching.has(el)) return;
    watching.add(el);
    if (io) { io.observe(el); return; }
    if (visible(el)) markShown(el);
  };

  const scan = () => {
    document.querySelectorAll("[data-shipsite-paywall]").forEach(watch);
  };

  scan();
  if (typeof MutationObserver === "function") {
    new MutationObserver(scan).observe(document.documentElement, { subtree: true, childList: true });
  }
  if (typeof IntersectionObserver === "function") {
    io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) markShown(entry.target);
      }
    }, { threshold: 0.2 });
    scan();
  }

  document.addEventListener("click", (event) => {
    const node = event.target;
    const el = node && typeof node.closest === "function" ? node.closest("[data-shipsite-cta]") : null;
    if (!el) return;
    try { track("cta_click", funnelProps(el)); } catch { /* the page keeps working */ }
  }, true);
}
