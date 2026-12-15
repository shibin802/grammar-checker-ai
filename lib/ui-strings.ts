// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // — chrome —
  skipToContent: "Skip to content",
  menu: "Menu",

  // — the grammar check tool —
  toolAria: "Grammar Checker",
  toolLabel: "Paste English text",
  toolPlaceholder: "Paste your essay, email or application…",
  toolSample: "Their going too the store later, and its  closed.",
  toolReady: "Check my text",
  toolWorking: "Checking…",
  toolNotReady: "Paste some text first",
  toolClear: "Clear",
  toolTrySample: "Try a sample text",
  toolStageReading: "Reading your text…",
  toolStageSpelling: "Checking spelling…",
  toolStageGrammar: "Checking grammar…",
  toolStagePunctuation: "Checking punctuation…",
  toolStageBuilding: "Building the corrected text…",
  toolPrivacyNote:
    "Runs entirely in your browser — nothing you paste leaves your device.",
  toolCounter: "{count} / 2,000 characters",
  toolLimitNote:
    "This paste is {count} characters — past the free plan's 2,000-character coverage. Pro raises the ceiling to 30,000.",
  toolLimitLink: "See plans",
  toolErrorEmpty: "Paste some text to check first.",
  toolErrorEngine: "The check could not finish this time — try again. Nothing about your text caused it.",
  correctionsTitle: "Corrections",
  correctionsEmpty:
    "Corrections appear here as proofreading marks.",
  correctionsFound: "{count} corrections found.",
  correctionFound: "1 correction found.",
  noMistakes: "No mistakes found in this text.",
  correctedTitle: "Corrected text",
  copyCorrected: "Copy corrected text",
  copied: "Copied ✓",
  copyFailed: "Copy failed — select the text and copy it by hand.",
  acceptFix: "Accept fix",
  dismissFix: "Dismiss fix",
  fixApplied: "Fix applied",
  fixDismissed: "Dismissed",
  categorySpelling: "Spelling",
  categoryGrammar: "Grammar",
  categoryPunctuation: "Punctuation",
  outputCounts: "Spelling {spelling}, Grammar {grammar}, Punctuation {punctuation}",

  // — the engine's why-lines, keyed by rule —
  ruleMisspelling: "Misspelled word — the standard spelling is “{fix}”.",
  ruleConfused: "Confused words: {pair}.",
  ruleDoubled: "The same word twice in a row.",
  ruleApostrophe: "Missing apostrophe.",
  ruleAgreement: "Subject–verb agreement — “{subject}” takes “{fix}”.",
  ruleWouldOf: "“{was}” should be “{fix}”.",
  ruleCommaSpace: "No space before the punctuation mark, one space after it.",
  ruleSpaceAfter: "One space after the punctuation mark.",
  ruleSpaceBefore: "Remove the space before the punctuation mark.",
  ruleDoubleSpace: "Extra spaces between words.",
  rulePeriodSpace: "One space after the sentence ends.",
  ruleSentenceCase: "A sentence starts with a capital letter.",
  rulePronounI: "The pronoun “I” is always capitalized.",
  ruleArticle: "Use “{fix}” before “{word}”.",

  // — home page scaffold words —
  faqTitle: "Frequently asked questions",
  closingTitle: "Check your text before you send it",
  closingLine:
    "Paste the draft, read the marks, accept or dismiss each fix, copy the result — the whole check finishes on this page.",
  closingAction: "Check my text free",
  figureCredit: "{credit} via {source}",
  figureSource: "Pexels",

  // — contact form —
  contactTitle: "Send a message",
  contactEmailLabel: "Email for the reply",
  contactEmailHint: "Used only to answer this message.",
  contactMessageLabel: "Your message",
  contactMessagePlaceholder: "What happened, what you expected, and what it relates to…",
  contactSend: "Send message",
  contactSending: "Sending…",
  contactStatusOk: "Your message was stored. A person reads every message and normally replies within a few days.",
  contactStatusError: "The message could not be stored just now — try again in a moment.",
  contactStatusInvalid: "Add your email and a message before sending.",

  // — pricing page —
  pricingFreeCta: "Use the checker free",
  pricingPaidSoon: "Coming soon",
  pricingToggleMonthly: "Monthly",
  pricingToggleYearly: "Yearly",
  pricingBillingLabel: "Billing period",
  pricingRecommended: "Recommended",
  pricingCancelAnytime: "Cancel anytime.",
  pricingPayMarks: "We accept",
  payMarkVisa: "Visa",
  payMarkMastercard: "Mastercard",
  payMarkApplePay: "Apple Pay",
  payMarkGooglePay: "Google Pay",

  // — methodology page —
  methodIndexTitle: "On this page",
  methodSampleTitle: "A real check, marked up",
  methodSampleCaption: "The checker's own output on one sentence: the struck text, the fix in red serif, the reason under it.",
  methodSampleAria: "Correction markup sample",
  methodHandOff: "Check your text",

  // — document pages (legal, pricing tables) —
  legalUpdated: "Last updated {date}",
  tableChecked: "Checked {date}",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
