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
    setBusy(true);
    setStatus(s.contactSending);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
        }),
      });
      if (response.ok) {
        setStatus(s.contactSuccess);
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
        <label htmlFor="contact-email">Your email (for the reply)</label>
        <input id="contact-email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="contact-message">Your message</label>
        <textarea id="contact-message" name="message" rows={7} required />
      </div>
      <button className="btn btn-primary" type="submit" disabled={busy} aria-busy={busy}>
        Send the message
      </button>
      <p data-shipsite-status role="status" aria-live="polite" className="form-status">
        {status}
      </p>
    </form>
  );
}
