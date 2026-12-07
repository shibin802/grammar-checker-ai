// Every word the site's own code writes for a visitor (tool labels, states,
// errors, aria-labels) comes from here by key. A client tool never imports
// lib/site-config; its page passes uiStringsFor(language) as props.

export type UiStrings = {
  pasteLabel: string;
  pastePlaceholder: string;
  dialectLabel: string;
  exampleLink: string;
  charCounter: (n: number) => string;
  checkNotReady: string;
  checkReady: string;
  checkWorking: string;
  correctionsTitle: (n: number) => string;
  fixAll: string;
  accept: string;
  dismiss: string;
  undo: string;
  clear: string;
  wordCounter: (n: number) => string;
  plantedCount: (n: number) => string;
  copyCorrected: string;
  copied: string;
  correctedTitle: string;
  markedTitle: string;
  emptyError: string;
  limitError: (max: number) => string;
  noneFound: string;
  listTitle: string;
  dismissAll: string;
  resultRegion: string;
  closingTitle: string;
  closingBody: string;
  closingCta: string;
  rulesUpdated: string;
  contactIntro: string;
  contactSending: string;
  contactSuccess: string;
  contactError: string;
};

const EN: UiStrings = {
  pasteLabel: "Paste your text",
  pastePlaceholder: "Paste the email, essay or cover letter you want checked…",
  dialectLabel: "English",
  exampleLink: "Load an example email",
  charCounter: (n) => `${n.toLocaleString("en-US")} characters`,
  checkNotReady: "Paste some text to check",
  checkReady: "Check my text",
  checkWorking: "Checking your text…",
  correctionsTitle: (n) =>
    n === 1 ? "1 correction" : `${n} corrections`,
  fixAll: "Fix all",
  accept: "Accept",
  dismiss: "Dismiss",
  undo: "Undo last change",
  clear: "Clear",
  wordCounter: (n) => `${n.toLocaleString("en-US")} words`,
  plantedCount: (n) => `${n} planted errors in this example`,
  copyCorrected: "Copy corrected text",
  copied: "Copied",
  correctedTitle: "Corrected text",
  markedTitle: "Marked text",
  emptyError: "Paste some text to check.",
  limitError: (max) =>
    `This check takes up to ${max.toLocaleString(
      "en-US"
    )} characters. Split the draft and check it in parts.`,
  noneFound: "No corrections found — this draft reads clean.",
  listTitle: "What we found",
  dismissAll: "Dismiss all",
  resultRegion: "Check result",
  closingTitle: "Check your text now",
  closingBody:
    "Paste a draft, see the corrections on your own device, and copy the clean version back. Nothing is uploaded and no account is needed.",
  closingCta: "Check my text",
  rulesUpdated: "Correction rules last updated",
  contactIntro: "What should we know?",
  contactSending: "Sending…",
  contactSuccess: "Thank you — your message was stored and will be read.",
  contactError: "Something went wrong sending your message. Please try again.",
};

export function uiStringsFor(_language: string): UiStrings {
  // The site publishes in English only; later languages add their own table.
  return EN;
}
