// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here by key: tool labels, states, errors, aria-labels, the chrome's
// words. Pages pass uiStringsFor(language) to client tools as props; a client
// component never imports lib/site-config.

export type Language = "en";

export function formatMessage(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : `{${key}}`
  );
}

const strings = {
  // Header / footer chrome
  menuOpen: "Open the menu",
  menuClose: "Close the menu",
  homeLabel: "Grammar Checker AI home",
  footerMadeWith: "Made with ShipSite.ai",

  // Grammar checker tool
  toolRegion: "Grammar checker",
  pasteLabel: "Paste your text",
  pastePlaceholder: "Paste the email, essay or application you are about to send…",
  dialectLabel: "English variety",
  charCounter: "{n} / {max} characters · free check",
  overLimit: "{n} / {max} characters — the free check stops at {max}. Paid plans check up to {paidMax} in one pass.",
  wordCounter: "{n} words",
  checkButton: "Check my text",
  checkWorking: "Checking…",
  checkNotReady: "Paste your text to check it",
  checkingLine: "Checking spelling, punctuation and grammar…",
  progressLabel: "Checking progress",
  emptyError: "Paste some text first — the check needs something to read.",
  overLimitError: "The free check covers up to 3,000 characters. Trim your draft, or check it in two passes.",
  resultRegion: "Check results",
  correctionsTitle: "{n} corrections found",
  correctionsHeading: "Corrections",
  correctionsEmpty: "Your corrections appear here as you check: the original crossed out, the fix in red, and a one-line reason under each.",
  noneFound: "No corrections found — your text reads clean.",
  fix: "Fix",
  keep: "Keep mine",
  undo: "Undo",
  fixAll: "Fix all remaining",
  correctedTitle: "Corrected text",
  copyCorrected: "Copy corrected text",
  copied: "Copied ✓",
  sampleAction: "Try the sample email",
  endPunctuation: "(end punctuation)",

  // Paywall cards
  offerCardTitle: "One pass is not enough for long drafts?",
  offerCardLine1: "Check up to 50,000 characters at once",
  offerCardLine2: "Whole-sentence AI rewrites on a stronger cloud model",
  offerCardLine3: "200 rewrites a month on Pro",
  offerCardButton: "Try Pro — $2 first month",
  offerCardTerms: "Then $9/month. Cancel anytime.",
  offerCardDismiss: "Not now",
  limitCardTitle: "That draft is longer than the free check",
  limitCardWorkaround: "Trim the draft, or check it in two passes.",

  // Contact form
  contactName: "Your email",
  contactNamePlaceholder: "you@example.com",
  contactMessage: "Message",
  contactMessagePlaceholder: "Tell us what went wrong, or what you need…",
  contactSubmit: "Send message",
  contactSending: "Sending…",
  contactSent: "Thanks — your message is stored and we will reply by email.",
  contactError: "Something went wrong sending the message. Please try again.",
  contactInvalid: "Add your email and a short message first.",
} as const;

export type UiStrings = { [K in keyof typeof strings]: string };

const en: UiStrings = { ...strings };

const catalog: Record<Language, UiStrings> = { en };

export function uiStringsFor(_language: string): UiStrings {
  return en;
}
