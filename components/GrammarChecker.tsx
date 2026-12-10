"use client";

// The site's one tool: the free on-device grammar check.
// Ported from the earlier live build (lib/grammar/rules.ts engine unchanged);
// restyled to the approved proofing-desk design and wired to the paywall cards
// (components/Paywall.tsx) at the moments the pricing contract defines:
// the character limit (limit) and the paid rewrite after the result (result).

import { useMemo, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  applyCorrections,
  checkLongText,
  checkText,
  countWords,
  MAX_CHARS,
} from "@/lib/grammar/rules";
import type { Correction, Dialect } from "@/lib/grammar/rules";
import { formatMessage } from "@/lib/ui-strings";
import { reportEvent } from "@/lib/analytics";
import { uiStringsFor } from "@/lib/ui-strings";
import { LimitCard, OfferCard, PaywallMoments } from "@/components/Paywall";
import type { PaywallOffer } from "@/components/Paywall";

type Phase = "empty" | "working" | "success" | "error";

// The example email, written for this site to show typical mistakes, CC0.
const SAMPLE_EMAIL = `Hi Daniel,

thanks for you're email — I wanted to check in about the design draft you sent over yesterday. Me and Ana both looked through it, and there is a few things that we would like to change. The header looks fine, but the color scheme should of been warmer; also their are too many menus on the settings page, its confusing.

Could we discuss it tomorrow at 10am? I have send you the notes I took, please review it before our meeting. Your work has being really great so far, I'm looking forward to the next steps.

Best regards,
Marta`;

const DIALECT_OPTIONS: { value: Dialect; label: string }[] = [
  { value: "en-US", label: "en-US" },
  { value: "en-GB", label: "en-GB" },
  { value: "en-CA", label: "en-CA" },
  { value: "en-AU", label: "en-AU" },
];

const catSlug = (category: string) => category.replace(/\s+/g, "-");

// The entry offer, from the pricing contract: Pro's first month at $2,
// then $9/month. Every paywall card takes this one offer.
const ENTRY_OFFER: PaywallOffer = {
  id: "pro-intro",
  tierId: "pro",
  button: "Get Pro — $2 first month",
  terms: "then $9/month",
  href: "/api/pay/checkout?plan=pro",
};

function Checker() {
  const s = uiStringsFor("en");
  const [text, setText] = useState("");
  const [dialect, setDialect] = useState<Dialect>("en-US");
  const [phase, setPhase] = useState<Phase>("empty");
  const [corrections, setCorrections] = useState<Correction[]>([]);
  const [checkedText, setCheckedText] = useState("");
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [past, setPast] = useState<Array<{ applied: Set<string>; dismissed: Set<string> }>>([]);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // Events contract (owner-accounts.md): task_start when a check begins,
  // task_error when it fails, and one tool_job at the visitor's first action
  // after the result or the failure (play/download/adjust/retry/another/leave).
  const attemptId = useRef(0);
  const job = useRef<Record<string, unknown> | null>(null);
  const jobClosed = useRef(true);
  function reportJob(next: string) {
    if (jobClosed.current || !job.current) return;
    reportEvent("tool_job", { ...job.current, next });
    jobClosed.current = true;
  }
  useEffect(() => {
    const onLeave = () => reportJob("leave");
    window.addEventListener("pagehide", onLeave);
    return () => window.removeEventListener("pagehide", onLeave);
  }, []);

  const open = useMemo(
    () => corrections.filter((c) => !dismissed.has(c.id)),
    [corrections, dismissed]
  );
  const corrected = useMemo(
    () => (phase === "success" ? applyCorrections(checkedText, open, applied) : ""),
    [phase, checkedText, open, applied]
  );
  // The example email has a fixed set of planted errors, counted with the
  // engine itself so the badge always matches what a check reports.
  const planted = useMemo(() => checkText(SAMPLE_EMAIL, "en-US").length, []);
  const catCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of open) counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
    return [...counts.entries()];
  }, [open]);

  // The free plan's own limit: 3,000 characters on the device; Pro checks 10,000.
  const overFreeLimit = text.length > MAX_CHARS;

  function runCheck() {
    if (phase === "working") return;
    reportJob("retry");
    // Read the live textarea: programmatic value changes may not fire React's onChange.
    const value = inputRef.current?.value ?? text;
    attemptId.current += 1;
    const attempt = attemptId.current;
    const started = performance.now();
    if (value.trim().length === 0) {
      const ms = Math.round(performance.now() - started);
      reportEvent("task_error", { attempt_id: attempt, reason: "empty_input" });
      job.current = { attempt_id: attempt, outcome: "fail", reason: "empty_input", ms, lane: "browser" };
      jobClosed.current = false;
      flushSync(() => {
        setPhase("error");
        setError(s.emptyError);
      });
      inputRef.current?.focus();
      return;
    }
    if (value.length > MAX_CHARS) {
      const ms = Math.round(performance.now() - started);
      reportEvent("task_error", { attempt_id: attempt, reason: "over_limit" });
      job.current = { attempt_id: attempt, outcome: "fail", reason: "over_limit", ms, lane: "browser" };
      jobClosed.current = false;
      flushSync(() => {
        setPhase("error");
        setError(s.overLimitError);
      });
      inputRef.current?.focus();
      return;
    }
    reportEvent("task_start", { attempt_id: attempt, task: "grammar_check" });
    const found = checkLongText(value, dialect);
    const ms = Math.round(performance.now() - started);
    flushSync(() => {
      setCheckedText(value);
      setCorrections(found);
      setApplied(new Set(found.map((c) => c.id)));
      setDismissed(new Set());
      setCopied(false);
      setPast([]);
      job.current = {
        attempt_id: attempt,
        outcome: "success",
        ms,
        lane: "browser",
        chars: value.length,
        words: countWords(value),
        corrections: found.length,
      };
      jobClosed.current = false;
      setPhase("success");
    });
  }

  function snapshot() {
    setPast((prev) => [...prev, { applied: new Set(applied), dismissed: new Set(dismissed) }]);
  }

  function accept(id: string) {
    reportJob("adjust");
    snapshot();
    setDismissed((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setApplied((prev) => new Set(prev).add(id));
  }

  function dismiss(id: string) {
    reportJob("adjust");
    snapshot();
    setApplied((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setDismissed((prev) => new Set(prev).add(id));
  }

  function undo() {
    reportJob("adjust");
    const last = past[past.length - 1];
    if (!last) return;
    setPast((prev) => prev.slice(0, -1));
    setApplied(last.applied);
    setDismissed(last.dismissed);
  }

  function fixAll() {
    reportJob("adjust");
    snapshot();
    setApplied(new Set(open.map((c) => c.id)));
    setDismissed(new Set());
  }

  function clear() {
    reportJob("another");
    setText("");
    setPhase("empty");
    setError("");
    inputRef.current?.focus();
  }

  function copy() {
    reportJob("export");
    navigator.clipboard?.writeText(corrected).then(
      () => setCopied(true),
      () => setCopied(false)
    );
  }

  // The text with its marks: accepted fixes as toggles that can be kept or
  // reverted, open errors as toggles that can be accepted. Corrections are
  // drawn on the checked text so every reported fix is visibly applied.
  const marked = useMemo<React.ReactNode | null>(() => {
    if (phase !== "success") return null;
    const parts: React.ReactNode[] = [];
    let cursor = 0;
    const ordered = [...corrections].sort((a, b) => a.start - b.start);
    ordered.forEach((c, i) => {
      if (c.start < cursor) return;
      if (c.start > cursor) parts.push(checkedText.slice(cursor, c.start));
      if (applied.has(c.id) && !dismissed.has(c.id)) {
        parts.push(
          <mark key={i} className="mark-fix">
            <button
              type="button"
              className="mark-toggle"
              title={s.keep}
              aria-label={`${s.keep}: ${c.original === "" ? s.endPunctuation : c.original}`}
              onClick={() => dismiss(c.id)}
            >
              {c.original === "" ? "." : c.suggestion}
            </button>
          </mark>
        );
      } else {
        parts.push(
          <mark key={i} className={`mark-error cat-${catSlug(c.category)}`} title={c.reason}>
            <button
              type="button"
              className="mark-toggle"
              aria-label={`${s.fix}: ${c.original || "·"} → ${c.suggestion}`}
              onClick={() => accept(c.id)}
            >
              {c.original || "·"}
            </button>
          </mark>
        );
      }
      cursor = c.end;
    });
    parts.push(checkedText.slice(cursor));
    return parts;
  }, [phase, checkedText, corrections, applied, dismissed, s, accept, dismiss]);

  const ready = text.trim().length > 0;
  const remaining = corrections.filter((c) => !applied.has(c.id)).length;

  return (
    <div className="tool-card checker" data-tool="grammar-check" data-capability="grammar-check" data-operation="text-transform" data-state={phase}>
      <div className="checker-input">
        <div className="checker-input-head">
          <label htmlFor="check-text">{s.pasteLabel}</label>
          <button
            type="button"
            className="link-quiet"
            data-shipsite-example="grammar-check"
            onClick={() => {
              reportJob("another");
              setText(SAMPLE_EMAIL);
              setPhase("empty");
              setError("");
            }}
          >
            {s.sampleAction}
          </button>
        </div>
        {text === SAMPLE_EMAIL && (
          <p className="example-credit" data-shipsite-example-credit>
            Example email written for this site to show typical mistakes,{" "}
            <strong className="planted-count" data-shipsite-planted>{planted}</strong>{" "}
            planted errors, released under CC0.
          </p>
        )}
        <textarea
          id="check-text"
          ref={inputRef}
          data-tool-input="text"
          name="text"
          rows={11}
          value={text}
          placeholder={s.pastePlaceholder}
          onChange={(e) => {
            reportJob("another");
            setText(e.target.value);
            if (phase !== "empty") { setPhase("empty"); setError(""); }
          }}
        />
        {overFreeLimit && phase !== "success" && (
          <LimitCard
            offer={ENTRY_OFFER}
            title={s.limitCardTitle}
            limit={{ free: MAX_CHARS, paid: 10000, unit: "character" }}
            freeLabel="Free"
            paidLabel="Pro"
            workaround={s.limitCardWorkaround}
          />
        )}
        <div className="checker-controls">
          <details className="more-options">
            <summary>More options</summary>
            <div className="select-wrap">
              <label className="visually-hidden" htmlFor="check-dialect">{s.dialectLabel}</label>
              <select
                id="check-dialect"
                data-tool-input="dialect"
                name="dialect"
                value={dialect}
                onChange={(e) => setDialect(e.target.value as Dialect)}
                aria-label={s.dialectLabel}
              >
                {DIALECT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            {text.length > 0 && (
              <button type="button" className="link-quiet" data-tool-action="clear" onClick={clear}>
                Clear
              </button>
            )}
          </details>
          <span className="word-count">{formatMessage(s.wordCounter, { n: countWords(text) })}</span>
          <span className="char-count" aria-live="polite">
            {formatMessage(s.charCounter, { n: text.length, max: MAX_CHARS })}
          </span>
        </div>
        <div className="capability-actions">
          <button
            type="button"
            className={`btn btn-primary primary check-btn${!ready && phase !== "working" ? " not-ready" : ""}`}
            data-tool-action="check"
            aria-disabled={!ready && phase !== "working" ? "true" : undefined}
            data-jtbd-action="check-text"
            onClick={runCheck}
          >
            {phase === "working" ? s.checkWorking : ready ? s.checkButton : s.checkNotReady}
          </button>
        </div>
      </div>

      <div className="checker-output" data-tool-output role="region" aria-label={s.resultRegion} aria-live="polite">
        {error !== "" && <p className="form-error" role="alert">{error}</p>}
        {phase === "success" && marked !== null && (
          <div className="checker-result">
            {open.length === 0 ? (
              <p className="clean-note">{s.noneFound}</p>
            ) : (
              <>
                <div className="result-head">
                  <h3>{formatMessage(s.correctionsTitle, { n: open.length })}</h3>
                  <div className="result-actions">
                    <button type="button" className="btn btn-secondary" onClick={undo} disabled={past.length === 0} data-tool-action="undo">
                      {s.undo}
                    </button>
                    <button type="button" className="btn btn-primary" onClick={fixAll} disabled={remaining === 0}>
                      {s.fixAll}
                    </button>
                  </div>
                </div>
                {catCounts.length > 0 && (
                  <div className="cat-legend" role="group" aria-label="Correction categories">
                    {catCounts.map(([cat, n]) => (
                      <span key={cat} className={`cat-chip cat-${catSlug(cat)}`}>
                        <span className="cat-dot" aria-hidden="true" />
                        {cat}
                        <span className="cat-n">{n}</span>
                      </span>
                    ))}
                  </div>
                )}
                <div className="marked-text" tabIndex={0}>{marked}</div>
                <div className="corrected-box">
                  <h3>{s.correctedTitle}</h3>
                  <p className="corrected-text">{corrected}</p>
                  <button type="button" className="btn btn-secondary" onClick={copy}>
                    {copied ? s.copied : s.copyCorrected}
                  </button>
                </div>
                <ol className="correction-list">
                  {corrections.map((c) => {
                    const isDismissed = dismissed.has(c.id);
                    return (
                    <li key={c.id} className={isDismissed ? "dismissed" : applied.has(c.id) ? "applied" : "open"}>
                      <span className="cl-text">
                        <strong className={applied.has(c.id) ? "fix" : undefined}>
                          {c.original === "" ? `(${s.endPunctuation})` : c.original}
                          {!applied.has(c.id) && c.suggestion !== "" ? ` → ${c.suggestion}` : ""}
                          {applied.has(c.id) && c.original !== "" ? ` → ${c.suggestion}` : ""}
                        </strong>
                        <small>{c.reason}</small>
                        <small className={`cl-cat cat-${catSlug(c.category)}`}>{c.category}</small>
                      </span>
                    </li>
                    );
                  })}
                </ol>
              </>
            )}
            {/* The result moment: the paid rewrite the free check cannot do. */}
            <OfferCard
              moment="result"
              offer={ENTRY_OFFER}
              title={s.offerCardTitle}
              bullets={[
                "Cloud rewrites that rebuild whole sentences — 200 a month",
                "Checks up to 10,000 characters",
                "Priority processing, on our server",
              ]}
              workaround="The free on-device check keeps working as-is."
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function GrammarChecker() {
  return (
    <PaywallMoments>
      <Checker />
    </PaywallMoments>
  );
}
