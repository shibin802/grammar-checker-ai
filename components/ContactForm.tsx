"use client";

import { useState } from "react";
import { uiStringsFor } from "@/lib/ui-strings";

// The contact form: posts to the site's own Worker, which stores the message
// in D1 and answers with whether it was kept.
export default function ContactForm() {
  const s = uiStringsFor("en");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!email || !message) {
      setStatus(s.contactInvalid);
      return;
    }
    setBusy(true);
    setStatus(s.contactSending);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message }),
      });
      if (response.ok) {
        setStatus(s.contactSent);
        form.reset();
      } else {
        setStatus(s.contactError);
      }
    } catch {
      setStatus(s.contactError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="contact-form" data-shipsite-contact onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="contact-email">{s.contactName}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={s.contactNamePlaceholder}
        />
      </div>
      <div className="field">
        <label htmlFor="contact-message">{s.contactMessage}</label>
        <textarea
          id="contact-message"
          name="message"
          rows={7}
          required
          placeholder={s.contactMessagePlaceholder}
        />
      </div>
      <button className="btn btn-primary" type="submit" disabled={busy} aria-busy={busy}>
        {busy ? s.contactSending : s.contactSubmit}
      </button>
      <p data-shipsite-status role="status" aria-live="polite" className="form-status">
        {status}
      </p>
    </form>
  );
}
