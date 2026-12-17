// The on-device grammar engine behind browser-grammar-check: a pure
// TypeScript rule pass over the pasted text — misspellings, missing
// apostrophes, confused words, doubled words, subject–verb agreement, a/an,
// sentence starts, and punctuation spacing. Every rule returns a minimal
// span (the flagged word or mark) with its replacement, so the correction
// rows can show the proofreading mark and the corrected text can be built
// from the accepted spans alone. No network, no storage.

export type GrammarCategory = "Spelling" | "Grammar" | "Punctuation";

export type GrammarIssue = {
  id: number;
  /** The ui-strings key of this rule's why-line. */
  rule: string;
  start: number;
  end: number;
  was: string;
  fix: string;
  category: GrammarCategory;
  params: Record<string, string>;
};

export type GrammarStage = "reading" | "spelling" | "grammar" | "punctuation" | "building";
export type GrammarCounts = { spelling: number; grammar: number; punctuation: number };
export type GrammarCheck = { issues: GrammarIssue[]; corrected: string; counts: GrammarCounts; words: number };

type RawIssue = Omit<GrammarIssue, "id">;

function escapeRe(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchCase(original: string, replacement: string): string {
  if (!replacement) return replacement;
  // An all-caps source word stays all caps ("TEH" -> "THE"). A sentence-start
  // capital ("Their") keeps its single capital: the branch below handles it.
  if (original.length > 1 && original === original.toUpperCase() && /[A-Z]/.test(original)) {
    return replacement.toUpperCase();
  }
  const first = original[0];
  const replFirst = replacement[0];
  if (first && replFirst && first !== first.toLowerCase() && replFirst === replFirst.toLowerCase()) {
    return replFirst.toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function prevWord(text: string, index: number): string | null {
  const match = /([A-Za-z']+)\s*$/.exec(text.slice(0, index));
  return match ? match[1].toLowerCase() : null;
}

// — misspellings (Spelling) —

const MISSPELLINGS: Record<string, string> = {
  tommorow: "tomorrow", tommorrow: "tomorrow", tomorow: "tomorrow",
  definately: "definitely", definatly: "definitely",
  seperate: "separate", seperated: "separated", seperates: "separates", seperating: "separating", seperately: "separately",
  recieve: "receive", recieved: "received", recieves: "receives", recieving: "receiving",
  beleive: "believe", beleives: "believes", beleived: "believed", beleiving: "believing", beleif: "belief",
  acheive: "achieve", acheives: "achieves", acheived: "achieved",
  occured: "occurred", occuring: "occurring", occurance: "occurrence", occurence: "occurrence",
  existance: "existence", enviroment: "environment", enviromental: "environmental",
  goverment: "government", independant: "independent", independance: "independence",
  occassion: "occasion", occassionally: "occasionally",
  untill: "until", wich: "which", becuase: "because", becasue: "because", becuse: "because",
  teh: "the", adn: "and", nad: "and", taht: "that", thier: "their",
  alot: "a lot", aswell: "as well", eachother: "each other", everytime: "every time",
  infront: "in front", ofcourse: "of course", incase: "in case",
  embarass: "embarrass", embarassed: "embarrassed", embarassing: "embarrassing", embarassment: "embarrassment",
  maintainance: "maintenance", maintainence: "maintenance",
  accomodate: "accommodate", accomodation: "accommodation",
  begining: "beginning", calender: "calendar", cemetary: "cemetery",
  collegue: "colleague", comming: "coming", commited: "committed",
  concious: "conscious", curiousity: "curiosity",
  decieve: "deceive", decieved: "deceived",
  dilemna: "dilemma", famouse: "famous", finaly: "finally", foriegn: "foreign",
  fourty: "forty", freind: "friend", gaurd: "guard", grammer: "grammar",
  garantee: "guarantee", hierachy: "hierarchy", hopefull: "hopeful",
  imaginery: "imaginary", immediatly: "immediately", intrest: "interest",
  knowlege: "knowledge", libary: "library", lisence: "license",
  milennium: "millennium", millenium: "millennium", neccessary: "necessary", noticable: "noticeable",
  paralell: "parallel", perseverence: "perseverance", persistant: "persistent",
  posession: "possession", prefered: "preferred", publically: "publicly",
  questionaire: "questionnaire", realy: "really", reciept: "receipt",
  recomend: "recommend", refered: "referred", relevent: "relevant", irrelevent: "irrelevant",
  religous: "religious", remeber: "remember", resturant: "restaurant",
  rythm: "rhythm", rythem: "rhythm", schedual: "schedule", secratary: "secretary",
  succesful: "successful", successfull: "successful", succes: "success",
  suprise: "surprise", suprised: "surprised", suprising: "surprising",
  truely: "truly", unfortunatly: "unfortunately", unusualy: "unusually",
  whereever: "wherever", wierd: "weird", writting: "writing", writen: "written",
  yeild: "yield", speach: "speech", strenght: "strength",
  tendancy: "tendency", threshhold: "threshold", tounge: "tongue",
  useage: "usage", vaccum: "vacuum", whith: "with",
  arguement: "argument", arguements: "arguments",
  diffrent: "different", excercise: "exercise", experiance: "experience", expirence: "experience",
  futher: "further", intergrate: "integrate", interupt: "interrupt",
  labratory: "laboratory", liason: "liaison", mispell: "misspell",
  oppurtunity: "opportunity", probaly: "probably", propably: "probably",
  responsibilty: "responsibility", similer: "similar", stategy: "strategy",
  varient: "variant", wonderfull: "wonderful", cheif: "chief", concieted: "conceited",
};

function misspellings(text: string): RawIssue[] {
  const found: RawIssue[] = [];
  for (const [wrong, right] of Object.entries(MISSPELLINGS)) {
    const re = new RegExp(`\\b${escapeRe(wrong)}\\b`, "gi");
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      found.push({
        rule: "ruleMisspelling", start: m.index, end: m.index + m[0].length,
        was: m[0], fix: matchCase(m[0], right), category: "Spelling", params: { fix: right },
      });
    }
  }
  return found;
}

// — missing apostrophes (Punctuation) —

const APOSTROPHES: Record<string, string> = {
  dont: "don't", doesnt: "doesn't", didnt: "didn't", cant: "can't", wont: "won't",
  wouldnt: "wouldn't", couldnt: "couldn't", shouldnt: "shouldn't",
  isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't",
  hasnt: "hasn't", havent: "haven't", hadnt: "hadn't",
  youre: "you're", theyre: "they're",
  wouldve: "would've", couldve: "could've", shouldve: "should've",
  im: "I'm", ive: "I've", whats: "what's", thats: "that's", whos: "who's", heres: "here's", theres: "there's",
};

function apostrophes(text: string): RawIssue[] {
  const found: RawIssue[] = [];
  for (const [wrong, right] of Object.entries(APOSTROPHES)) {
    const re = new RegExp(`\\b${escapeRe(wrong)}\\b`, "gi");
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      found.push({
        rule: "ruleApostrophe", start: m.index, end: m.index + m[0].length,
        was: m[0], fix: matchCase(m[0], right), category: "Punctuation", params: {},
      });
    }
  }
  return found;
}

// — confused words (Spelling) —

type Confused = { re: RegExp; fix: string; pair: string; wordIndex?: number };

const CONFUSED: Confused[] = [
  { re: /\b(their|there)\s+(going|coming|welcome|right|wrong|late|early|ready|happy|planning|trying|looking)\b/gi, fix: "they're", pair: "their / they're" },
  { re: /\btheir\s+(is|are|was|were)\b/gi, fix: "there", pair: "their / there" },
  { re: /\bits\s+(a|an|the|not|been|going|raining|time|true|only|just|important)\b/gi, fix: "it's", pair: "its / it's" },
  { re: /\bits\s+closed\b(?=\s*[.!?])/gi, fix: "it's", pair: "its / it's" },
  { re: /\byour\s+(going|welcome|right|wrong|late|early|ready|doing|asking|talking)\b/gi, fix: "you're", pair: "your / you're" },
  { re: /\btoo\s+(the|a|an|my|his|her|our|their|this|that|work|school|him|them|us|me)\b/gi, fix: "to", pair: "to / too" },
  { re: /\bto\s+(much|many|late|early|big|small|fast|slow|long|short|hard|easy|hot|cold|old|young|high|low|expensive|difficult|far|often|soon)\b/gi, fix: "too", pair: "to / too" },
  { re: /\b(better|worse|more|less|bigger|smaller|larger|older|younger|faster|slower|higher|lower|greater|cheaper|rather|other)\s+then\b/gi, fix: "than", pair: "then / than", wordIndex: 1 },
  { re: /\b(the|an)\s+affect\b/gi, fix: "effect", pair: "affect / effect", wordIndex: 1 },
];

function confused(text: string): RawIssue[] {
  const found: RawIssue[] = [];
  for (const rule of CONFUSED) {
    rule.re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.re.exec(text))) {
      const want = rule.wordIndex ?? 0;
      const words = /\S+/g;
      words.lastIndex = 0;
      let seen = 0;
      let wordMatch: RegExpExecArray | null;
      while ((wordMatch = words.exec(m[0]))) {
        if (seen === want) {
          const start = m.index + wordMatch.index;
          const word = wordMatch[0];
          found.push({
            rule: "ruleConfused", start, end: start + word.length,
            was: word, fix: matchCase(word, rule.fix), category: "Spelling", params: { pair: rule.pair },
          });
          break;
        }
        seen += 1;
      }
    }
  }
  return found;
}

// — subject–verb agreement (Grammar) —

const THIRD: Record<string, string> = {
  go: "goes", do: "does", have: "has", want: "wants", need: "needs", say: "says", think: "thinks",
  know: "knows", come: "comes", make: "makes", take: "takes", live: "lives", write: "writes",
  read: "reads", speak: "speaks", study: "studies", try: "tries", feel: "feels", look: "looks",
  seem: "seems", work: "works", play: "plays", like: "likes",
};

const AUX = new Set([
  "do", "does", "did", "will", "would", "shall", "should", "can", "could", "may", "might", "must",
  "to", "not", "let", "cannot", "wont", "won't", "dont", "don't", "doesnt", "doesn't", "didnt", "didn't",
]);

const AGREEMENT: { re: RegExp; fix?: string }[] = [
  { re: /\b(he|she|it)\s+(go|do|have|want|need|say|think|know|come|make|take|live|write|read|speak|study|try|feel|look|seem|work|play|like)\b/gi },
  { re: /\b(they|we|you)\s+(was)\b/gi, fix: "were" },
  { re: /\b(he|she|it)\s+(were)\b/gi, fix: "was" },
  { re: /\b(they|we|you)\s+(has)\b/gi, fix: "have" },
  { re: /\b(he|she|it)\s+(have)\b/gi, fix: "has" },
  { re: /\bi\s+(is)\b/gi, fix: "am" },
  { re: /\b(they|we|you)\s+(is)\b/gi, fix: "are" },
  { re: /\bi\s+(are)\b/gi, fix: "am" },
  { re: /\bi\s+(has)\b/gi, fix: "have" },
  { re: /\b(they|we|you)\s+(doesn't)\b/gi, fix: "don't" },
  { re: /\b(he|she|it)\s+(don't)\b/gi, fix: "doesn't" },
];

function agreement(text: string): RawIssue[] {
  const found: RawIssue[] = [];
  for (const rule of AGREEMENT) {
    rule.re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.re.exec(text))) {
      if (AUX.has(prevWord(text, m.index) ?? "")) continue;
      const subject = m[1];
      const verb = m[2];
      const fix = rule.fix ?? THIRD[verb.toLowerCase()];
      if (!fix) continue;
      const start = m.index + m[0].length - verb.length;
      found.push({
        rule: "ruleAgreement", start, end: start + verb.length,
        was: verb, fix: matchCase(verb, fix), category: "Grammar", params: { subject, fix },
      });
    }
  }
  return found;
}

// — "would of" (Grammar) —

function wouldOf(text: string): RawIssue[] {
  const found: RawIssue[] = [];
  const re = /\b(would|could|should|must|might)\s+of\b(?!\s+course)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const fix = `${m[1].toLowerCase()} have`;
    found.push({
      rule: "ruleWouldOf", start: m.index, end: m.index + m[0].length,
      was: m[0], fix: matchCase(m[1], fix), category: "Grammar", params: { was: m[0], fix },
    });
  }
  return found;
}

// — doubled words (Spelling) —

const DOUBLED_OK = new Set(["that", "had", "very"]);

function doubled(text: string): RawIssue[] {
  const found: RawIssue[] = [];
  const re = /\b([A-Za-z]+)(\s+)\1\b/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (DOUBLED_OK.has(m[1].toLowerCase())) continue;
    found.push({
      rule: "ruleDoubled", start: m.index, end: m.index + m[0].length,
      was: m[0], fix: m[1], category: "Spelling", params: {},
    });
  }
  return found;
}

// — a / an (Grammar) —

const A_VOWEL_EXEMPT = /^(uni|usu|util|uten|uk|ub|eur|eul|eup|euc)/;
const A_VOWEL_EXACT = new Set([
  "use", "used", "useful", "useless", "user", "users", "using", "uses", "usual", "usually",
  "one", "once", "onetime",
]);
const AN_CONSONANT_OK = new Set([
  "hour", "hours", "honest", "honestly", "honesty", "honour", "honourable", "honor", "honorable",
  "heir", "heirs", "heirloom",
]);

function article(text: string): RawIssue[] {
  const found: RawIssue[] = [];
  const reA = /\ba\s+([A-Za-z]\w*)/g;
  let m: RegExpExecArray | null;
  while ((m = reA.exec(text))) {
    const word = m[1];
    const lw = word.toLowerCase();
    if (!/^[aeiou]/.test(lw) || lw === "i") continue;
    if (A_VOWEL_EXEMPT.test(lw) || A_VOWEL_EXACT.has(lw)) continue;
    if (/^[A-Z]{2,}$/.test(word)) continue;
    found.push({
      rule: "ruleArticle", start: m.index, end: m.index + 1,
      was: "a", fix: "an", category: "Grammar", params: { word, fix: "an" },
    });
  }
  const reAn = /\ban\s+([A-Za-z]\w*)/g;
  while ((m = reAn.exec(text))) {
    const word = m[1];
    const lw = word.toLowerCase();
    if (/^[aeiou]/.test(lw) || lw.startsWith("x")) continue;
    if (AN_CONSONANT_OK.has(lw)) continue;
    if (/^[A-Z]{2,}$/.test(word)) continue;
    found.push({
      rule: "ruleArticle", start: m.index, end: m.index + 2,
      was: "an", fix: "a", category: "Grammar", params: { word, fix: "a" },
    });
  }
  return found;
}

// — the pronoun I (Grammar) —

function pronounI(text: string): RawIssue[] {
  const found: RawIssue[] = [];
  const re = /\bi\b(?!\.[A-Za-z])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    found.push({
      rule: "rulePronounI", start: m.index, end: m.index + 1,
      was: "i", fix: "I", category: "Grammar", params: {},
    });
  }
  return found;
}

// — sentence starts (Grammar) —

const ABBREV_END = /(e\.g|i\.e|etc|vs|mr|mrs|ms|dr|prof|st|jr|sr|inc|ltd|co|corp|approx|fig|vol|ch|pp|no|dept|univ|est|min|max)\.$/i;

function sentenceCase(text: string): RawIssue[] {
  const found: RawIssue[] = [];
  const first = text[0];
  if (first && /[a-z]/.test(first)) {
    found.push({ rule: "ruleSentenceCase", start: 0, end: 1, was: first, fix: first.toUpperCase(), category: "Grammar", params: {} });
  }
  const re = /([.!?])\s+([a-z])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (ABBREV_END.test(text.slice(0, m.index + 1))) continue;
    const start = m.index + m[0].length - 1;
    const letter = m[2];
    found.push({ rule: "ruleSentenceCase", start, end: start + 1, was: letter, fix: letter.toUpperCase(), category: "Grammar", params: {} });
  }
  return found;
}

// — punctuation spacing (Punctuation) —

const PUNCT_ABBREV = /(mr|mrs|ms|dr|prof|st|jr|sr|etc|vs|inc|ltd|co|approx|fig|vol|no|pp|ch|dept|est)$/i;

function punctuationSpacing(text: string): RawIssue[] {
  const found: RawIssue[] = [];
  let m: RegExpExecArray | null;
  // " ,word": no space before the mark, one after it.
  const re1 = / +([,;:])(?=[A-Za-z])/g;
  while ((m = re1.exec(text))) {
    found.push({ rule: "ruleCommaSpace", start: m.index, end: m.index + m[0].length, was: m[0], fix: `${m[1]} `, category: "Punctuation", params: {} });
  }
  // "word,word": one space after the mark.
  const re2 = /([,;:])([A-Za-z])/g;
  while ((m = re2.exec(text))) {
    found.push({ rule: "ruleSpaceAfter", start: m.index, end: m.index + 1, was: m[1], fix: `${m[1]} `, category: "Punctuation", params: {} });
  }
  // "word ," with no letter right after: drop the space before the mark.
  const re3 = / +([,.;:!?])(?![A-Za-z])/g;
  while ((m = re3.exec(text))) {
    found.push({ rule: "ruleSpaceBefore", start: m.index, end: m.index + m[0].length, was: m[0], fix: m[1], category: "Punctuation", params: {} });
  }
  // "end.He": one space after the sentence ends.
  const re4 = /([a-z])\.([A-Z][a-z])/g;
  while ((m = re4.exec(text))) {
    const wordMatch = /([A-Za-z]+)\.$/.exec(text.slice(0, m.index + 1));
    if (wordMatch && PUNCT_ABBREV.test(wordMatch[1])) continue;
    found.push({ rule: "rulePeriodSpace", start: m.index + 1, end: m.index + 2, was: ".", fix: ". ", category: "Punctuation", params: {} });
  }
  // Runs of two or more spaces between words.
  const re5 = /(\S)( {2,})(?=\S)/g;
  while ((m = re5.exec(text))) {
    found.push({ rule: "ruleDoubleSpace", start: m.index + 1, end: m.index + 1 + m[2].length, was: m[2], fix: " ", category: "Punctuation", params: {} });
  }
  return found;
}

// — assembly —

function resolve(raw: RawIssue[]): GrammarIssue[] {
  const sorted = [...raw].sort((a, b) => a.start - b.start || b.end - a.end);
  const kept: GrammarIssue[] = [];
  let lastEnd = -1;
  for (const issue of sorted) {
    if (issue.start < lastEnd) continue;
    kept.push({ ...issue, id: kept.length });
    lastEnd = issue.end;
  }
  return kept;
}

/** The corrected text with the given (accepted) issues applied in order. */
export function applyFixes(text: string, issues: GrammarIssue[]): string {
  const ordered = [...issues].sort((a, b) => a.start - b.start);
  let out = "";
  let pos = 0;
  for (const issue of ordered) {
    if (issue.start < pos) continue;
    out += text.slice(pos, issue.start) + issue.fix;
    pos = issue.end;
  }
  return out + text.slice(pos);
}

/** The whole pass, in stages so the wait can show its progress. */
export async function checkText(text: string, onProgress?: (progress: { fraction: number; stage: GrammarStage }) => void): Promise<GrammarCheck> {
  const frame = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
  const raw: RawIssue[] = [];
  onProgress?.({ fraction: 0.08, stage: "reading" });
  await frame();
  onProgress?.({ fraction: 0.3, stage: "spelling" });
  raw.push(...misspellings(text), ...apostrophes(text), ...confused(text), ...doubled(text));
  await frame();
  onProgress?.({ fraction: 0.55, stage: "grammar" });
  raw.push(...agreement(text), ...wouldOf(text), ...article(text), ...pronounI(text), ...sentenceCase(text));
  await frame();
  onProgress?.({ fraction: 0.78, stage: "punctuation" });
  raw.push(...punctuationSpacing(text));
  await frame();
  onProgress?.({ fraction: 0.92, stage: "building" });
  const issues = resolve(raw);
  const corrected = applyFixes(text, issues);
  const counts: GrammarCounts = { spelling: 0, grammar: 0, punctuation: 0 };
  for (const issue of issues) counts[issue.category.toLowerCase() as keyof GrammarCounts] += 1;
  await frame();
  onProgress?.({ fraction: 1, stage: "building" });
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return { issues, corrected, counts, words };
}
