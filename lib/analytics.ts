// Client-side event reporting (owner-accounts.md, "Events"). Aggregate
// counts only: no visitor id, no cookie, no storage beyond one
// sessionStorage flag that marks a tab's first page_view as an entrance.
type Props = Record<string, unknown>;

export function reportEvent(event: string, props: Props = {}) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({ event, props, ts: Date.now(), path: window.location.pathname });
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon("/api/_site/events", new Blob([body], { type: "application/json" }));
      return;
    }
  } catch {
    /* fall through to fetch */
  }
  void fetch("/api/_site/events", {
    method: "POST",
    body,
    headers: { "content-type": "application/json" },
    keepalive: true,
  }).catch(() => {});
}

/** Props for a page_view: entrance on a tab's first view or an external referrer. */
export function pageViewProps(): Props {
  let entrance = false;
  try {
    if (!window.sessionStorage.getItem("gc-entrance-seen")) {
      entrance = true;
      window.sessionStorage.setItem("gc-entrance-seen", "1");
    }
  } catch {
    entrance = true;
  }
  try {
    if (document.referrer && new URL(document.referrer).host !== window.location.host) {
      entrance = true;
    }
  } catch {
    /* opaque referrer — the flag decides */
  }
  return { entrance };
}
