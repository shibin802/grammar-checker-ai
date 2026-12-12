import type { CSSProperties } from "react";
import { uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";

// Trust furniture for the entry offer (conversion bet
// trust-payment-marks-refund-line): the payment marks the checkout accepts and
// the honest cancel line under the subscription terms. It renders wherever the
// $2 first-month Pro offer appears — the pricing page's Pro card and the
// in-tool paywall card (components/Paywall.tsx Checkout) — with the site's own
// tokens, so it reads as part of each card on desktop and mobile alike. No
// external images: the marks are plain styled spans.

const t = uiStringsFor(siteConfig.language);

const marksRow: CSSProperties = {
  margin: 0,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "6px",
  fontSize: "0.8125rem",
  color: "var(--text-muted, inherit)",
};

const mark: CSSProperties = {
  display: "inline-block",
  padding: "2px 8px",
  border: "1px solid var(--line, rgba(127, 127, 127, 0.35))",
  borderRadius: "999px",
  fontSize: "0.75rem",
  fontWeight: 600,
  letterSpacing: "0.02em",
  lineHeight: 1.5,
  color: "var(--text, inherit)",
  whiteSpace: "nowrap",
};

const cancel: CSSProperties = {
  margin: 0,
  fontSize: "0.875rem",
  color: "var(--text-muted, inherit)",
};

const marks = [t.payMarkVisa, t.payMarkMastercard, t.payMarkApplePay, t.payMarkGooglePay];

/**
 * The cancel line (when the subscription terms allow it) and the payment marks,
 * under an offer's button and terms. Alignment follows the card it sits in:
 * "start" beside left-set copy (the pricing tier cards), "center" under a
 * full-width centred button and centred terms (the paywall card).
 */
export function OfferTrust({ cancelLine = t.pricingCancelAnytime, align = "start" }: { cancelLine?: string | null; align?: "start" | "center" }) {
  const centered = align === "center";
  return (
    <div style={{ display: "grid", gap: "6px", justifyItems: centered ? "center" : "start", marginTop: "0.5rem" }}>
      {cancelLine?.trim() ? <p style={{ ...cancel, textAlign: centered ? "center" : "left" }}>{cancelLine}</p> : null}
      <p style={{ ...marksRow, justifyContent: centered ? "center" : "flex-start", textAlign: centered ? "center" : "left" }}>
        <span>{t.pricingPayMarks}</span>
        {marks.map((name) => (
          <span key={name} style={mark}>{name}</span>
        ))}
      </p>
    </div>
  );
}
