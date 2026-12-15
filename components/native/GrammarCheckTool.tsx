"use client";

// The free grammar check. The whole job runs here, on the visitor's device:
// lib/grammar-engine holds the dictionary and the rules, this component only
// drives the states (idle → working → result, error) and renders them. No
// network request carries the text, nothing is stored.
import { useEffect, useMemo, useRef, useState } from "react";
import { applyFixes, checkText, type GrammarIssue } from "@/lib/grammar-engine";
import { formatMessage, type UiStringKey, type UiStrings } from "@/lib/ui-strings";
import { track } from "@/lib/shipsite-events";

const FREE_LIMIT = 2000;

type Phase = "idle" | "working" | "result" | "error";

// Whitespace-only flagged spans (the double-space and spacing fixes) read as
// open-box marks, the way a proofreader writes a space.
function displaySpan(value: string): string {
  if (!/[A-Za-z]/.test(value)) {
    return value.replace(/ /g, "␣") || "␣";
  }
  return value;
}

const STAGE_KEYS: Record<string, UiStringKey> = {
  reading: "toolStageReading",
  spelling: "toolStageSpelling",
  grammar: "toolStageGrammar",
  punctuation: "toolStagePunctuation",
  building: "toolStageBuilding",
};

export default function GrammarCheckTool({ strings: t }: { strings: UiStrings }) {
  // The first screen asks for the visitor's own text: the box starts empty and
  // the sample sits behind a quiet link, not pre-filled as a decision to undo.
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [issues, setIssues] = useState<GrammarIssue[]>([]);
  const [dismissed, setDismissed] = useState<ReadonlySet<number>>(new Set());
  const [progress, setProgress] = useState({ fraction: 0, stage: "reading" });
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [copyNote, setCopyNote] = useState<"copied" | "failed" | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const noteTimer = useRef<number | null>(null);

  const activeIssues = useMemo(
    () => issues.filter((issue) => !dismissed.has(issue.id)),
    [issues, dismissed],
  );
  const corrected = useMemo(() => applyFixes(text, activeIssues), [text, activeIssues]);

  // A result left on screen must never go stale: as soon as the text under it
  // changes, re-run the check quietly so the marks and the corrected text
  // always describe the text the visitor is looking at — and the corrected
  // text never keeps an error the checker still claims to catch.
  useEffect(() => {
    if (phase !== "result") return;
    const timer = window.setTimeout(() => {
      if (!text.trim()) {
        setIssues([]);
        setDismissed(new Set());
        setPhase("idle");
        return;
      }
      checkText(text)
        .then((result) => {
          setIssues(result.issues);
          setDismissed(new Set());
        })
        .catch(() => {
          /* keep the previous result; the next full run refreshes it */
        });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [text, phase]);
  const hasText = text.trim().length > 0;
  const over = text.length > FREE_LIMIT;

  const counts = useMemo(() => {
    const c = { spelling: 0, grammar: 0, punctuation: 0 };
    for (const issue of issues) {
      c[issue.category.toLowerCase() as "spelling" | "grammar" | "punctuation"] += 1;
    }
    return c;
  }, [issues]);

  const stageText = t[STAGE_KEYS[progress.stage] ?? "toolStageReading"] ?? t.toolStageReading;

  async function run() {
    if (phase === "working") return;
    if (!hasText) {
      setError({ code: "empty_text", message: t.toolErrorEmpty });
      setPhase("error");
      inputRef.current?.focus();
      return;
    }
    setPhase("working");
    setError(null);
    setCopyNote(null);
    setProgress({ fraction: 0.05, stage: "reading" });
    try {
      const result = await checkText(text, (p) => setProgress(p));
      setIssues(result.issues);
      setDismissed(new Set());
      setProgress({ fraction: 1, stage: "building" });
      setPhase("result");
    } catch {
      setError({ code: "engine_error", message: t.toolErrorEngine });
      setPhase("error");
    }
  }

  function toggle(id: number) {
    setDismissed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        // The flag was off (the correction not applied); this press accepts it.
        track("suggestion_accept", { issue_id: id });
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(corrected);
      ok = true;
    } catch {
      const el = document.createElement("textarea");
      el.value = corrected;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      el.remove();
    }
    setCopyNote(ok ? "copied" : "failed");
    if (noteTimer.current) window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setCopyNote(null), 2500);
  }

  function clear() {
    setText("");
    setPhase("idle");
    setIssues([]);
    setDismissed(new Set());
    setError(null);
    setCopyNote(null);
    setProgress({ fraction: 0, stage: "reading" });
    inputRef.current?.focus();
  }

  function editText(value: string) {
    setText(value);
    if (phase === "error") {
      setPhase("idle");
      setError(null);
    }
  }

  const foundLine =
    issues.length === 0
      ? t.noMistakes
      : issues.length === 1
        ? t.correctionFound
        : formatMessage(t.correctionsFound, { count: issues.length.toLocaleString("en-US") });

  return (
    <section
      className="ss-tool tool-card"
      data-capability="browser-grammar-check"
      data-operation="tool-spec"
      data-state={phase}
      data-error={error?.code}
      aria-label={t.toolAria}
    >
      <form noValidate onSubmit={(event) => { event.preventDefault(); void run(); }}>
        <div className="ss-tool-body" data-split="">
          <div className="ss-tool-part tool-input">
            <label className="field-label" htmlFor="text">{t.toolLabel}</label>
            <textarea
              ref={inputRef}
              id="text"
              data-tool-input="text"
              className="field tool-paste"
              value={text}
              onChange={(event) => editText(event.target.value)}
              placeholder={t.toolPlaceholder}
              rows={8}
              spellCheck={false}
            />
            <p className="counter-row">
              <span className="counter" data-over={over || undefined}>
                {formatMessage(t.toolCounter, { count: text.length.toLocaleString("en-US") })}
              </span>
              {!hasText && phase !== "working" && phase !== "result" ? (
                <button
                  type="button"
                  className="link-quiet"
                  onClick={() => {
                    setText(t.toolSample);
                    inputRef.current?.focus();
                  }}
                >
                  {t.toolTrySample}
                </button>
              ) : null}
            </p>
            {over && (
              <p className="limit-note">
                {formatMessage(t.toolLimitNote, { count: text.length.toLocaleString("en-US") })}{" "}
                <a href="/pricing/">{t.toolLimitLink}</a>
              </p>
            )}
            {phase === "working" && (
              <>
                <p className="stage-line" role="status">{stageText}</p>
                <div
                  className="progress"
                  role="progressbar"
                  aria-label={t.toolWorking}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress.fraction * 100)}
                >
                  <div className="progress-fill" style={{ width: `${Math.round(progress.fraction * 100)}%` }} />
                </div>
              </>
            )}
            {error && <p className="field-error" role="alert">{error.message}</p>}
            <div className="capability-actions">
              <button
                type="submit"
                className="ss-primary primary"
                data-jtbd-action
                aria-disabled={!hasText || phase === "working"}
              >
                {phase === "working" ? t.toolWorking : hasText ? t.toolReady : t.toolNotReady}
              </button>
              {hasText ? (
                <button type="button" className="ss-secondary" onClick={clear}>{t.toolClear}</button>
              ) : null}
            </div>
            <p className="privacy-note">{t.toolPrivacyNote}</p>
          </div>
          <div className="ss-tool-part tool-margin">
            <h2 className="tool-heading">{t.correctionsTitle}</h2>
            {phase === "result" && issues.length === 0 ? (
              <p className="margin-empty">{t.noMistakes}</p>
            ) : phase === "result" ? (
              <>
                <p className="note-count">{foundLine}</p>
                <ul className="note-list" aria-label={t.correctionsTitle}>
                  {issues.map((issue) => {
                    const off = dismissed.has(issue.id);
                    return (
                      <li className="note" key={issue.id}>
                        <p className="note-cat">{t[`category${issue.category}`]}</p>
                        <p className="markup-row">
                          <s className="struck">{displaySpan(issue.was)}</s>
                          <span aria-hidden="true">→</span>
                          <em className="fix">{displaySpan(issue.fix)}</em>
                        </p>
                        <p className="why">{formatMessage(t[issue.rule as UiStringKey] ?? issue.rule, issue.params)}</p>
                        <div className="note-actions">
                          <button
                            type="button"
                            className={off ? "note-toggle accept-fix" : "note-toggle"}
                            aria-pressed={!off}
                            onClick={() => toggle(issue.id)}
                          >
                            {off ? t.acceptFix : t.dismissFix}
                          </button>
                          <span className="note-state">{off ? t.fixDismissed : t.fixApplied}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <p className="margin-empty">{t.correctionsEmpty}</p>
            )}
          </div>
        </div>
        {phase === "result" && (
          <div className="result">
            <div className="result-head">
              <h2 className="tool-heading">{t.correctedTitle}</h2>
              <button type="button" className="ss-secondary result-copy" data-shipsite-export="corrected-text" onClick={() => void copy()}>
                {copyNote === "copied" ? t.copied : copyNote === "failed" ? t.copyFailed : t.copyCorrected}
              </button>
            </div>
            <p className="result-status" role="status">{foundLine}</p>
            <div data-tool-output>
              <p className="corrected">{corrected}</p>
              {issues.length > 0 && (
                <p className="output-counts">
                  {formatMessage(t.outputCounts, {
                    spelling: counts.spelling,
                    grammar: counts.grammar,
                    punctuation: counts.punctuation,
                  })}
                </p>
              )}
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
