"use client";

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type SendState = "idle" | "sending" | "ok" | "error" | "invalid";

/** The contact form — the way a visitor reaches the site's owner. The page's
 *  own Worker (POST /api/contact) stores the message in the site's D1 table;
 *  the status line says whether it was stored. */
export default function ContactForm({ t }: { t: UiStrings }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<{ state: SendState; text: string }>({ state: "idle", text: "" });
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!email.trim() || !message.trim()) {
      setStatus({ state: "invalid", text: t.contactStatusInvalid });
      return;
    }
    setBusy(true);
    setStatus({ state: "sending", text: t.contactSending });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), message: message.trim(), page: "/contact/" }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      if (res.ok && data?.ok) {
        setStatus({ state: "ok", text: t.contactStatusOk });
        setMessage("");
      } else {
        setStatus({ state: "error", text: t.contactStatusError });
      }
    } catch {
      setStatus({ state: "error", text: t.contactStatusError });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="tool-card contact-card" data-shipsite-contact onSubmit={submit}>
      <h2 className="tool-heading">{t.contactTitle}</h2>
      <div className="contact-fields">
        <label className="field-label" htmlFor="contact-email">
          {t.contactEmailLabel}
        </label>
        <input
          id="contact-email"
          className="field contact-input"
          type="email"
          name="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <p className="field-hint">{t.contactEmailHint}</p>
        <label className="field-label" htmlFor="contact-message">
          {t.contactMessageLabel}
        </label>
        <textarea
          id="contact-message"
          className="field tool-paste contact-message"
          name="message"
          required
          rows={7}
          placeholder={t.contactMessagePlaceholder}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </div>
      <div className="capability-actions">
        <button type="submit" className="ss-primary" aria-busy={busy || status.state === "sending"}>
          {busy || status.state === "sending" ? t.contactSending : t.contactSend}
        </button>
      </div>
      <p className="contact-status" data-shipsite-status role="status" aria-live="polite">
        {status.text}
      </p>
    </form>
  );
}
