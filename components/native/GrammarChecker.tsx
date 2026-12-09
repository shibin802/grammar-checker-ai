"use client";

import { useMemo, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  applyCorrections,
  checkLongText,
  checkText,
  countWords,
  MAX_CHARS,
  type Correction,
  type Dialect,
} from "@/lib/grammar/rules";
import { uiStringsFor } from "@/lib/ui-strings";
import { reportEvent } from "@/lib/analytics";

const SAMPLE_EMAIL = `Hi Sarah,

Thanks you for the quick reply. Me and my collegue have reviewed the draft report yesterday, and we think its almost ready to send to the client. There is a few points we want to adress first:

- The summary dont match the numbers in table 3, i think because of the updated figures from March.
- Their going to need the final version by Friday, so lets not wait untill Thursday to finish the edits.
- Also we should of changed the title of the second section, it still says the old project name.

I have went through the appendix aswell and it looks fine. Please seperate the two budget tables and tommorow morning I will send you the final PDF.

Best regards,
Daniel`;

const DIALECT_OPTIONS: Array<{ value: Dialect; label: string }> = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "en-CA", label: "English (CA)" },
  { value: "en-AU", label: "English (AU)" },
];

type Phase = "empty" | "working" | "success" | "error";

const catSlug = (category: string) => category.replace(/\s+/g, "-");

export default function GrammarChecker() {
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
    setDismissed((prev) => new Set(prev).add(id));
    setApplied((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }
  function fixAll() {
    reportJob("adjust");
    snapshot();
    setDismissed(new Set());
    setApplied(new Set(corrections.map((c) => c.id)));
  }
  function undo() {
    reportJob("adjust");
    const last = past[past.length - 1];
    if (!last) return;
    setApplied(last.applied);
    setDismissed(last.dismissed);
    setPast(past.slice(0, -1));
  }
  function clear() {
    reportJob("another");
    setText("");
    setCheckedText("");
    setCorrections([]);
    setApplied(new Set());
    setDismissed(new Set());
    setPast([]);
    setError("");
    setCopied(false);
    setPhase("empty");
    inputRef.current?.focus();
  }

  async function copy() {
    reportJob("download");
    try {
      await navigator.clipboard.writeText(corrected);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — the text stays selectable */
    }
  }

  // Marked text: applied fixes highlighted green (click to dismiss that one),
  // everything not yet fixed struck in red (click to accept it). The marks
  // are the per-item accept/dismiss controls; no second copy of each button.
  const marked = useMemo(() => {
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
              title={s.dismiss}
              aria-label={`${s.dismiss}: ${c.original === "" ? "end punctuation" : c.original}`}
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
              aria-label={`${s.accept}: ${c.original || "·"} → ${c.suggestion}`}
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
  }, [phase, checkedText, corrections, applied, dismissed, s]);

  const ready = text.trim().length > 0;
  const remaining = corrections.filter((c) => !applied.has(c.id)).length;

  return (
    <div className="tool-card checker" data-tool="grammar-check" data-capability="grammar-check" data-operation="text-transform" data-state={phase}>
      <div className="checker-input">
        <div className="checker-input-head">
          <label htmlFor="check-text">{s.pasteLabel}</label>
          <button type="button" className="link-quiet" data-shipsite-example="grammar-check" onClick={() => { reportJob("another"); setText(SAMPLE_EMAIL); setPhase("empty"); setError(""); }}>
            {s.exampleLink}
          </button>
        </div>
        {text === SAMPLE_EMAIL && (
          <p className="example-credit" data-shipsite-example-credit>
            Example email written for this site to show typical mistakes,{" "}
            <strong className="planted-count" data-shipsite-planted>{s.plantedCount(planted)}</strong>, released under CC0.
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
                {s.clear}
              </button>
            )}
          </details>
          <span className="word-count">{s.wordCounter(countWords(text))}</span>
          <span className="char-count" aria-live="polite">
            {s.charCounter(text.length)}
          </span>
        </div>
        <div className="capability-actions">
          <button
            type="button"
            className={`btn btn-primary primary check-btn${!ready && phase !== "working" ? " not-ready" : ""}`}
            data-tool-action="check"
            data-jtbd-action="check-text"
            onClick={runCheck}
          >
            {phase === "working" ? s.checkWorking : ready ? s.checkReady : s.checkNotReady}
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
                  <h3>{s.correctionsTitle(open.length)}</h3>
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
                          {c.original === "" ? "(end punctuation)" : c.original}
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
          </div>
        )}
      </div>
    </div>
  );
}
