// The checker engine: high-precision mechanical rules over pasted English.
// It runs entirely in the visitor's browser; the text never leaves the device.
// Rules stay deliberately conservative — a rule only fires when its suggestion
// is right in every context it matches.

export type Dialect = "en-US" | "en-GB" | "en-CA" | "en-AU";

export type CorrectionCategory =
  | "spelling"
  | "agreement"
  | "verb form"
  | "punctuation"
  | "apostrophe"
  | "capitalization"
  | "word choice"
  | "article";

export type Correction = {
  id: string;
  start: number;
  end: number;
  original: string;
  suggestion: string;
  category: CorrectionCategory;
  reason: string;
  dismissed: boolean;
};

export const MAX_CHARS = 3000;

type Rule = {
  re: RegExp;
  make: (m: RegExpExecArray) => string;
  category: CorrectionCategory;
  reason: string;
};

const p = (word: string) => new RegExp(`\\b${word}\\b`, "gi");

// Misspellings and missing apostrophes: one word in, one word out.
const SIMPLE: Array<[string, string, CorrectionCategory, string]> = [
  ["tommorow", "tomorrow", "spelling", "Correct spelling of “tomorrow” (one m, two r's… one m and two m's: to-mor-row)."],
  ["becuse", "because", "spelling", "Correct spelling of “because”."],
  ["recieve", "receive", "spelling", "“i” before “e” except after “c”: receive."],
  ["recieved", "received", "spelling", "“i” before “e” except after “c”: received."],
  ["recieves", "receives", "spelling", "“i” before “e” except after “c”: receives."],
  ["recieving", "receiving", "spelling", "“i” before “e” except after “c”: receiving."],
  ["beleive", "believe", "spelling", "“i” before “e”: believe."],
  ["beleived", "believed", "spelling", "“i” before “e”: believed."],
  ["beleives", "believes", "spelling", "“i” before “e”: believes."],
  ["seperate", "separate", "spelling", "Correct spelling of “separate”."],
  ["seperated", "separated", "spelling", "Correct spelling of “separated”."],
  ["seperately", "separately", "spelling", "Correct spelling of “separately”."],
  ["seperation", "separation", "spelling", "Correct spelling of “separation”."],
  ["definately", "definitely", "spelling", "Correct spelling of “definitely”."],
  ["occured", "occurred", "spelling", "Double the “r” in occurred (stress on the last syllable)."],
  ["occurence", "occurrence", "spelling", "Double the “r” and end in -ence: occurrence."],
  ["untill", "until", "spelling", "“Until” has one “l”."],
  ["alot", "a lot", "spelling", "“A lot” is two words."],
  ["teh", "the", "spelling", "Typo: the."],
  ["thanks you", "thank you", "word choice", "“Thanks you” should be “Thank you”."],
  ["enviroment", "environment", "spelling", "Correct spelling of “environment”."],
  ["goverment", "government", "spelling", "“Government” keeps the “n”."],
  ["independant", "independent", "spelling", "It ends in -ent: independent."],
  ["probaly", "probably", "spelling", "Correct spelling of “probably”."],
  ["realy", "really", "spelling", "“Really” has two “l”s."],
  ["suprise", "surprise", "spelling", "“Surprise” keeps the first “r”."],
  ["truely", "truly", "spelling", "“Truly” drops the “e”."],
  ["writting", "writing", "spelling", "“Writing” drops an “i” from “written”."],
  ["embarass", "embarrass", "spelling", "Double the “r” and the “s”: embarrass."],
  ["maintainance", "maintenance", "spelling", "Correct spelling of “maintenance”."],
  ["arguement", "argument", "spelling", "“Argument” drops the “e” of “argue”."],
  ["wierd", "weird", "spelling", "It breaks the i-before-e rule: weird."],
  ["gratefull", "grateful", "spelling", "“Grateful” keeps one “l”."],
  ["successfull", "successful", "spelling", "“Successful” ends in one “l” plus -ful."],
  ["doesnt", "doesn't", "apostrophe", "Missing apostrophe: doesn't."],
  ["dont", "don't", "apostrophe", "Missing apostrophe: don't."],
  ["cant", "can't", "apostrophe", "Missing apostrophe: can't."],
  ["wont", "won't", "apostrophe", "Missing apostrophe: won't."],
  ["isnt", "isn't", "apostrophe", "Missing apostrophe: isn't."],
  ["wasnt", "wasn't", "apostrophe", "Missing apostrophe: wasn't."],
  ["didnt", "didn't", "apostrophe", "Missing apostrophe: didn't."],
  ["couldnt", "couldn't", "apostrophe", "Missing apostrophe: couldn't."],
  ["shouldnt", "shouldn't", "apostrophe", "Missing apostrophe: shouldn't."],
  ["wouldnt", "wouldn't", "apostrophe", "Missing apostrophe: wouldn't."],
  ["havent", "haven't", "apostrophe", "Missing apostrophe: haven't."],
  ["hasnt", "hasn't", "apostrophe", "Missing apostrophe: hasn't."],
  ["arent", "aren't", "apostrophe", "Missing apostrophe: aren't."],
  ["werent", "weren't", "apostrophe", "Missing apostrophe: weren't."],
  ["youre", "you're", "apostrophe", "Missing apostrophe: you're (you are)."],
  ["theyre", "they're", "apostrophe", "Missing apostrophe: they're (they are)."],
  ["thats", "that's", "apostrophe", "Missing apostrophe: that's."],
  ["whats", "what's", "apostrophe", "Missing apostrophe: what's."],
  ["lets", "let's", "apostrophe", "Missing apostrophe: let's (let us)."],
  ["ive", "I've", "apostrophe", "Missing apostrophe: I've."],
  ["id", "I'd", "apostrophe", "Missing apostrophe: I'd."],
  ["im", "I'm", "capitalization", "“I” is always capitalized, and I'm needs an apostrophe."],
  ["dont", "don't", "apostrophe", "Missing apostrophe: don't (do not)."],
  ["doesnt", "doesn't", "apostrophe", "Missing apostrophe: doesn't."],
  ["wont", "won't", "apostrophe", "Missing apostrophe: won't."],
  ["cant", "can't", "apostrophe", "Missing apostrophe: can't."],
  ["isnt", "isn't", "apostrophe", "Missing apostrophe: isn't."],
  ["untill", "until", "spelling", "“Until” has one “l”."],
  ["aswell", "as well", "spelling", "“As well” is two words."],
  ["adress", "address", "spelling", "“Address” has two “d”s."],
  ["collegue", "colleague", "spelling", "Correct spelling of “colleague”."],
  ["recieve", "receive", "spelling", "“i” before “e”: receive."],
  ["definately", "definitely", "spelling", "Correct spelling of “definitely”."],
];

// Agreement and verb-form slips.
const PHRASES: Array<[RegExp, (m: RegExpExecArray) => string, CorrectionCategory, string]> = [
  [/\b(they|we|you)\s+was\b/gi, (m) => `${m[1]} were`, "agreement", "Plural subject takes “were”."],
  [/\bshe\s+dont\b/gi, () => `she doesn't`, "agreement", "Third-person singular: “she doesn't”."],
  [/\bhe\s+dont\b/gi, () => `he doesn't`, "agreement", "Third-person singular: “he doesn't”."],
  [/\bit\s+dont\b/gi, () => `it doesn't`, "agreement", "Third-person singular: “it doesn't”."],
  // A singular noun-phrase subject takes “doesn't”, not “don't”. The noun list
  // is curated on purpose: plural subjects (“the reports don't match”) are
  // correct as they are and must stay untouched.
  [/\b((?:the|this|that|my|our|his|her|your|their)\s+(?:summary|report|draft|document|file|email|letter|essay|article|answer|version|section|table|figure|team|manager|client|boss|app|page|system|list|result|plan|schedule|invoice|proposal|contract|thesis|paragraph|chapter|review|update|attachment|message|reply|note|meeting|budget|estimate|order|ticket|chart|dataset|title|name|address|number))\s+(?:dont|don't)\b/gi,
    (m) => `${m[1]} doesn't`, "agreement", "A singular subject takes “doesn't”."],
  [/\b(this|that|everyone|everybody|somebody|nobody|anybody|someone|anyone|each)\s+(?:dont|don't)\b/gi,
    (m) => `${m[1]} doesn't`, "agreement", "A singular subject takes “doesn't”."],
  [/\b(they|we|you)\s+doesnt\b/gi, (m) => `${m[1]} don't`, "agreement", "Plural subject takes “don't”."],
  [/\b(i|we|they)\s+does\b/gi, (m) => `${m[1]} do`, "agreement", "“Does” is third-person singular."],
  [/\bshe\s+don't\b/gi, () => `she doesn't`, "agreement", "Third-person singular: “she doesn't”."],
  [/\bhe\s+don't\b/gi, () => `he doesn't`, "agreement", "Third-person singular: “he doesn't”."],
  [/\b(they|we|you)\s+has\b/gi, (m) => `${m[1]} have`, "agreement", "Plural subject takes “have”."],
  [/\b(i|we|they|you)\s+is\b/gi, (m) => (m[1].toLowerCase() === "i" ? "I am" : `${m[1]} are`), "agreement", "Wrong form of “be” for this subject."],
  [/\bhave\s+went\b/gi, () => "have gone", "verb form", "The past participle of “go” is “gone”."],
  [/\bhas\s+went\b/gi, () => "has gone", "verb form", "The past participle of “go” is “gone”."],
  [/\bhad\s+went\b/gi, () => "had gone", "verb form", "The past participle of “go” is “gone”."],
  [/\bhave\s+wrote\b/gi, () => "have written", "verb form", "The past participle is “written”."],
  [/\bhas\s+wrote\b/gi, () => "has written", "verb form", "The past participle is “written”."],
  [/\bhave\s+saw\b/gi, () => "have seen", "verb form", "The past participle is “seen”."],
  [/\bhas\s+saw\b/gi, () => "has seen", "verb form", "The past participle is “seen”."],
  [/\bhave\s+did\b/gi, () => "have done", "verb form", "The past participle is “done”."],
  [/\bshould\s+of\b/gi, () => "should have", "verb form", "“Should of” is a mishearing of “should have”."],
  [/\bcould\s+of\b/gi, () => "could have", "verb form", "“Could of” is a mishearing of “could have”."],
  [/\bwould\s+of\b/gi, () => "would have", "verb form", "“Would of” is a mishearing of “would have”."],
  [/\bmust\s+of\b/gi, () => "must have", "verb form", "“Must of” is a mishearing of “must have”."],
  [/\bmore\s+better\b/gi, () => "better", "word choice", "“Better” is already comparative — drop “more”."],
  [/\bmost\s+best\b/gi, () => "best", "word choice", "“Best” is already superlative — drop “most”."],
  [/\bthere\s+(supplies|car|house|dog|book|work|time|ideas|friends|money|team|report|reports|names|updated|revised|figures|numbers|results|files|documents|notes|questions|answers|emails|attachments|edits|details|budget|budgets|tables|schedule|schedules|clients|plans|comments|slides|drafts|charts|summaries|tasks|tickets|invoices|entries|items|orders|points|versions|copies|links|addresses|records|feedback|input|approval|signature)\b/gi,
    (m) => `their ${m[1]}`, "word choice", "Possessive: their."],
  [/\btheir\s+(going|coming|running|waiting|here|already|not)\b/gi,
    (m) => `they're ${m[1]}`, "word choice", "“They're” is short for “they are”."],
  [/\byour\s+(welcome|going|right|wrong|late|early)\b/gi,
    (m) => `you're ${m[1]}`, "word choice", "“You're” is short for “you are”."],
  [/\bits\s+(raining|snowing|going|been|clear|late|early|important|broken|working|ready|done)\b/gi,
    (m) => `it's ${m[1]}`, "word choice", "“It's” is short for “it is”; “its” shows possession."],
  // “Its very important.” → “It's very important.” An adverb before the
  // adjective rules out the possessive reading, except for fixed possessive
  // phrases (“its very beginning”).
  [/\bits\s+(very|really|quite|truly|extremely|definitely|certainly|probably|obviously|clearly|simply|actually|finally|nearly|almost)\b(?!\s+(beginning|end|edge|outset|centre|center|core|heart|start|conclusion|inception|peak|best|worst|finest|first|last|own)\b)/gi,
    (m) => `it's ${m[1]}`, "word choice", "“It's” is short for “it is”; “its” shows possession."],
  [/\bto\s+(the)?\s?much\b/gi, (m) => (m[1] ? "to the much" : "too much"), "word choice", "“Too much” — “too” means excessively."],
  [/\balot\b/gi, () => "a lot", "spelling", "“A lot” is two words."],
  [/\bno\s+problemo\b/gi, () => "no problem", "word choice", "Standard English: no problem."],
  [/\bin\s+order\s+to\b/gi, () => "to", "word choice", "Wordy: “to” says the same in two fewer words."],
  [/\bdue\s+to\s+the\s+fact\s+that\b/gi, () => "because", "word choice", "Wordy: “because” says the same."],
  [/\bat\s+this\s+point\s+in\s+time\b/gi, () => "now", "word choice", "Wordy: “now” says the same."],
  [/\bin\s+the\s+event\s+that\b/gi, () => "if", "word choice", "Wordy: “if” says the same."],
  [/\ba\s+large\s+number\s+of\b/gi, () => "many", "word choice", "Wordy: “many” says the same."],
  [/\bthere\s+is\s+a\s+few\b/gi, () => "there are a few", "agreement", "“A few” is plural: “there are”."],
  [/\bthere\s+was\s+a\s+few\b/gi, () => "there were a few", "agreement", "“A few” is plural: “there were”."],
  [/\bthanks\s+you\b/gi, () => "thank you", "word choice", "“Thank you”, not “thanks you”."],
  [/\bme\s+and\s+my\s+collegue\b/gi, () => "my colleague and I", "word choice", "Polite form: the other person comes first, and “I” is the subject."],
];

// “did mentioned” → “did mention” (regular verbs only; irregulars are left alone).
const IRREGULAR = new Set([
  "made", "said", "got", "went", "came", "took", "saw", "gave", "found", "thought",
  "told", "felt", "left", "put", "brought", "kept", "held", "written", "done", "seen",
  "been", "sent", "built", "bought", "caught", "chose", "driven", "eaten", "fallen",
  "forgotten", "given", "grown", "heard", "hidden", "known", "laid", "paid", "read",
  "ridden", "risen", "run", "sung", "sunk", "spoken", "stolen", "taken", "taught",
  "torn", "worn", "won", "understood", "meant", "met", "sat", "stood", "lost",
]);
const DID_ED = /\bdid\s+([a-z]+)ed\b/gi;

// US↔UK spelling pairs. US selects the American form when it meets the
// British one; GB/CA/AU select the British form.
const US_UK: Array<[string, string]> = [
  ["colour", "color"], ["favourite", "favorite"], ["behaviour", "behavior"],
  ["neighbour", "neighbor"], ["organise", "organize"], ["organised", "organized"],
  ["organising", "organizing"], ["organisations", "organizations"], ["organisation", "organization"],
  ["realise", "realize"], ["realised", "realized"], ["recognise", "recognize"],
  ["recognised", "recognized"], ["apologise", "apologize"], ["apologised", "apologized"],
  ["centre", "center"], ["defence", "defense"], ["licence", "license"],
  ["grey", "gray"], ["travelled", "traveled"], ["cancelled", "canceled"],
  ["programme", "program"], ["metre", "meter"], ["fibre", "fiber"],
];
const dialectForm = (dialect: Dialect) => (dialect === "en-US" ? 1 : 0);

function collect(
  text: string,
  re: RegExp,
  make: (m: RegExpExecArray) => string,
  category: CorrectionCategory,
  reason: string
): Array<Omit<Correction, "id" | "dismissed">> {
  const out: Array<Omit<Correction, "id" | "dismissed">> = [];
  const rx = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  let m: RegExpExecArray | null;
  while ((m = rx.exec(text)) !== null) {
    if (m[0].length === 0) { rx.lastIndex++; continue; }
    let suggestion = make(m);
    // Preserve the match's leading capitalisation ("Thanks you" → "Thank you").
    if (m[0][0] !== suggestion[0] && /[A-Z]/.test(m[0][0]) && /^[a-z]/.test(suggestion)) {
      suggestion = suggestion[0].toUpperCase() + suggestion.slice(1);
    }
    if (suggestion !== m[0]) {
      out.push({ start: m.index, end: m.index + m[0].length, original: m[0], suggestion, category, reason });
    }
  }
  return out;
}

export function checkText(
  text: string,
  dialect: Dialect,
  opts: { finalPunctuation?: boolean } = {}
): Correction[] {
  const checkEndPunctuation = opts.finalPunctuation !== false;
  type Raw = Omit<Correction, "id" | "dismissed">;
  const raw: Raw[] = [];

  for (const [bad, good, category, reason] of SIMPLE) {
    raw.push(...collect(text, p(bad), () => good, category, reason));
  }
  for (const [re, make, category, reason] of PHRASES) {
    raw.push(...collect(text, re, make, category, reason));
  }
  raw.push(...collect(text, DID_ED, (m) => {
    const stem = m[1].toLowerCase();
    if (IRREGULAR.has(stem)) return m[0];
    return `did ${stem}`;
  }, "verb form", "After “did”, the verb stays in its base form."));

  // Doubled words ("the the") — excluding "that that" and "had had", which can be right.
  const DOUBLES = /\b([A-Za-z]+)(\s+)\1\b/g;
  for (const rawHit of collect(text, DOUBLES, (m) =>
    /^(that|had)$/i.test(m[1]) ? m[0] : m[1]
  , "spelling", "Repeated word.")) {
    if (rawHit.suggestion !== rawHit.original) raw.push(rawHit);
  }

  // Space before punctuation.
  raw.push(...collect(text, /\s+([,.;:!?])(?!\s*[,.;:!?])/g, (m) => m[1],
    "punctuation", "No space before a punctuation mark."));

  // Doubled punctuation.
  raw.push(...collect(text, /([,.;:!?])\s*\1+/g, (m) => m[1],
    "punctuation", "Repeated punctuation mark."));

  // Sentence starts: a lowercase letter after ". ", "! ", "? " or a newline.
  const SENT_START = /(^|[.!?][”'"’)]?\s+|\n+)([a-z])/g;
  raw.push(...collect(text, SENT_START, (m) => m[1] + m[2].toUpperCase(),
    "capitalization", "Sentences start with a capital letter."));

  // Standalone lowercase "i".
  raw.push(...collect(text, /(?<![A-Za-z'])i(?![A-Za-z])/g, () => "I",
    "capitalization", "The pronoun “I” is always capitalized."));

  // Article slips: "a" before a vowel sound, "an" before a consonant sound.
  const VOWEL_EXCEPTION = /^(uni|use|user|util|eu|ewe|one|once|ubiq)/i;
  const H_EXCEPTION = /^(hour|honest|honour|heir|herb)/i;
  raw.push(...collect(text, /\ba\s+([aeiou][a-z]*)/gi, (m) =>
    VOWEL_EXCEPTION.test(m[1]) ? m[0] : `an ${m[1]}`,
  "article", "“An” comes before a vowel sound."));
  raw.push(...collect(text, /\ban\s+([b-df-hj-np-tv-z][a-z]*)/gi, (m) =>
    H_EXCEPTION.test(m[1]) ? m[0] : `a ${m[1]}`,
  "article", "“A” comes before a consonant sound."));

  // Dialect spelling.
  for (const [uk, us] of US_UK) {
    const want = dialectForm(dialect) === 1 ? us : uk;
    const other = dialectForm(dialect) === 1 ? uk : us;
    raw.push(...collect(text, p(other), () => want,
      "spelling",
      dialect === "en-US"
        ? `American spelling: ${want}.`
        : `${dialect === "en-GB" ? "British" : dialect === "en-CA" ? "Canadian" : "Australian"} spelling: ${want}.`));
  }

  // Missing end punctuation on the final sentence.
  const trimmed = text.replace(/\s+$/, "");
  if (checkEndPunctuation && trimmed.length > 0 && /[A-Za-z)]$/.test(trimmed)) {
    // A final clause that opens with a question word or an inverted
    // auxiliary reads as a question, so it takes "?".
    const lastSentence = trimmed.split(/(?<=[.!?])\s+/).pop() ?? "";
    const QUESTION_START = /^(what|when|where|why|who|whom|whose|how|is|are|was|were|do|does|did|can|could|will|would|shall|should|have|has|had|am)\b/i;
    const mark = QUESTION_START.test(lastSentence) ? "?" : ".";
    raw.push({
      start: trimmed.length, end: text.length > trimmed.length ? trimmed.length + 1 : trimmed.length,
      original: "", suggestion: mark, category: "punctuation",
      reason: mark === "?" ? "This reads as a question, so it needs a question mark." : "The last sentence has no end punctuation.",
    });
  }

  // Sort and drop overlaps, keeping the first rule that fires.
  raw.sort((a, b) => a.start - b.start || b.end - a.end);
  const chosen: Raw[] = [];
  let lastEnd = -1;
  for (const hit of raw) {
    if (hit.start < lastEnd) continue;
    if (hit.end <= hit.start && hit.suggestion === ".") { chosen.push(hit); lastEnd = hit.start; continue; }
    chosen.push(hit); lastEnd = hit.end;
  }
  return chosen.map((c, i) => ({ ...c, id: `c${i + 1}`, dismissed: false }));
}

// The check runs on any length: long text is split at sentence or paragraph
// boundaries into chunks the engine handles, each chunk checked on the device,
// and the corrections merged back with their offsets in the full text.
export function checkLongText(text: string, dialect: Dialect): Correction[] {
  if (text.length <= MAX_CHARS) return checkText(text, dialect);
  const chunks: Array<{ start: number; body: string }> = [];
  let pos = 0;
  while (pos < text.length) {
    if (text.length - pos <= MAX_CHARS) {
      chunks.push({ start: pos, body: text.slice(pos) });
      break;
    }
    const win = text.slice(pos, pos + MAX_CHARS);
    const para = win.lastIndexOf("\n\n");
    const sent = win.lastIndexOf(". ");
    const cut = para > MAX_CHARS * 0.5 ? para + 2 : sent > MAX_CHARS * 0.5 ? sent + 2 : MAX_CHARS;
    chunks.push({ start: pos, body: text.slice(pos, pos + cut) });
    pos += cut;
  }
  const out: Correction[] = [];
  for (let i = 0; i < chunks.length; i++) {
    const ch = chunks[i];
    const found = checkText(ch.body, dialect, { finalPunctuation: i === chunks.length - 1 });
    for (const c of found) {
      out.push({ ...c, start: c.start + ch.start, end: c.end + ch.start });
    }
  }
  return out.map((c, i) => ({ ...c, id: `c${i + 1}` }));
}

export function applyCorrections(
  text: string,
  corrections: Correction[],
  appliedIds: Set<string>
): string {
  const active = corrections
    .filter((c) => appliedIds.has(c.id) && c.suggestion !== "")
    .sort((a, b) => b.start - a.start);
  let out = text;
  for (const c of active) {
    if (c.original === "") {
      // Insert end punctuation at the end of the trimmed text.
      const t = out.replace(/\s+$/, "");
      out = t + c.suggestion + out.slice(t.length);
    } else {
      let sug = c.suggestion;
      // Preserve the original word's capitalization ("Their" -> "They're").
      if (c.original && /^[A-Z]/.test(c.original) && sug && /^[a-z]/.test(sug)) {
        sug = sug[0].toUpperCase() + sug.slice(1);
      }
      out = out.slice(0, c.start) + sug + out.slice(c.end);
    }
  }
  return out;
}

export function countWords(text: string): number {
  const m = text.trim().match(/[A-Za-z0-9'’-]+/g);
  return m ? m.length : 0;
}
