"use client";

import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  applyCorrections,
  checkLongText,
  countWords,
  type Correction,
  type Dialect,
} from "@/lib/grammar/rules";
import { uiStringsFor } from "@/lib/ui-strings";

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
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const open = useMemo(
    () => corrections.filter((c) => !dismissed.has(c.id)),
    [corrections, dismissed]
  );
  const corrected = useMemo(
    () => (phase === "success" ? applyCorrections(checkedText, open, applied) : ""),
    [phase, checkedText, open, applied]
  );

  function runCheck() {
    if (phase === "working") return;
    // Read the live textarea: programmatic value changes may not fire React's onChange.
    const value = inputRef.current?.value ?? text;
    if (value.trim().length === 0) {
      flushSync(() => {
        setPhase("error");
        setError(s.emptyError);
      });
      inputRef.current?.focus();
      return;
    }
    const found = checkLongText(value, dialect);
    flushSync(() => {
      setCheckedText(value);
      setCorrections(found);
      setApplied(new Set(found.map((c) => c.id)));
      setDismissed(new Set());
      setCopied(false);
      setPhase("success");
    });
  }

  function accept(id: string) {
    setDismissed((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setApplied((prev) => new Set(prev).add(id));
  }
  function dismiss(id: string) {
    setDismissed((prev) => new Set(prev).add(id));
    setApplied((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }
  function fixAll() {
    setDismissed(new Set());
    setApplied(new Set(corrections.map((c) => c.id)));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(corrected);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — the text stays selectable */
    }
  }

  // Marked text: applied fixes highlighted green, the rest struck in red.
  const marked = useMemo(() => {
    if (phase !== "success") return null;
    const parts: React.ReactNode[] = [];
    let cursor = 0;
    const openSorted = [...open].sort((a, b) => a.start - b.start);
    openSorted.forEach((c, i) => {
      if (c.start < cursor) return;
      if (c.start > cursor) parts.push(checkedText.slice(cursor, c.start));
      if (applied.has(c.id)) {
        parts.push(
          <mark key={i} className="mark-fix">
            {c.original === "" ? "" : c.suggestion}
            {c.original === "" ? "." : ""}
          </mark>
        );
      } else {
        parts.push(
          <mark key={i} className="mark-error" title={c.reason}>
            {c.original || "·"}
          </mark>
        );
      }
      cursor = c.end;
    });
    parts.push(checkedText.slice(cursor));
    return parts;
  }, [phase, checkedText, open, applied]);

  const ready = text.trim().length > 0;
  const remaining = corrections.filter((c) => !applied.has(c.id)).length;

  return (
    <div className="tool-card checker" data-tool="grammar-check" data-capability="grammar-check" data-operation="text-transform" data-state={phase}>
      <div className="checker-input">
        <div className="checker-input-head">
          <label htmlFor="check-text">{s.pasteLabel}</label>
          <button type="button" className="link-quiet" data-shipsite-example="grammar-check" onClick={() => { setText(SAMPLE_EMAIL); setPhase("empty"); setError(""); }}>
            {s.exampleLink}
          </button>
        </div>
        {text === SAMPLE_EMAIL && (
          <p className="example-credit" data-shipsite-example-credit>
            Example email written for this site to show typical mistakes, released under CC0.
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
            setText(e.target.value);
            if (phase !== "empty") { setPhase("empty"); setError(""); }
          }}
        />
        <div className="checker-controls">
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
                  <button type="button" className="btn btn-primary" onClick={fixAll} disabled={remaining === 0}>
                    {s.fixAll}
                  </button>
                </div>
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
                        <small className="cl-cat">{c.category}</small>
                      </span>
                      <span className="cl-actions">
                        {!applied.has(c.id) && (
                          <button type="button" className="link-quiet" onClick={() => accept(c.id)}>
                            {s.accept}
                          </button>
                        )}
                        {applied.has(c.id) && !isDismissed && (
                          <button type="button" className="link-quiet" onClick={() => dismiss(c.id)}>
                            {s.dismiss}
                          </button>
                        )}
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
