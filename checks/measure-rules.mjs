// Offline measurement: the rule library against sentences with known answers.
// Each expectation is written by hand here, independent of the library.
import { checkText, checkLongText, applyCorrections } from "../lib/grammar/rules.ts";

const cases = [
  { name: "agreement", text: "She don't like it.", expect: /doesn't/ },
  { name: "tense", text: "I have went to the shop.", expect: /gone/ },
  { name: "doubled word", text: "This is is wrong.", expect: /This is wrong/ },
  { name: "spelling US", text: "I separated the files seperately.", dialect: "en-US", expect: [/separately/] },
  { name: "should of", text: "We should of left earlier.", expect: /should have/ },
  { name: "its/it's", text: "Its raining again.", expect: /It's raining/ },
  { name: "end punctuation", text: "What time is it", expect: /What time is it\?/ },
  { name: "clean text untouched", text: "She doesn't like it. The report is ready.", expect: null, clean: true },
];

let ok = true;
for (const c of cases) {
  const found = checkText(c.text, c.dialect ?? "en-US");
  if (c.clean) {
    const good = found.length === 0;
    console.log(`MEASURE {"name":"rules ${c.name}","ok":${good},"value":${found.length},"unit":"corrections","detail":"clean text expected 0"}`);
    if (!good) ok = false;
    continue;
  }
  const exps = Array.isArray(c.expect) ? c.expect : [c.expect];
  const corrected = applyCorrections(c.text, found, new Set(found.map((x) => x.id)));
  const good = exps.every((e) => e.test(corrected)) && corrected !== c.text;
  console.log(`MEASURE {"name":"rules ${c.name}","ok":${good},"value":${found.length},"unit":"corrections","detail":"${corrected.replace(/"/g, "'").slice(0, 80)}"}`);
  if (!good) ok = false;
}

const longText = "Teh report is due tommorow. ".repeat(400).trim();
const longFound = checkLongText(longText, "en-US");
const longOk = longFound.length === 800 && longFound.every((c) => c.start >= 0 && c.end <= longText.length);
console.log(`MEASURE {"name":"long text checked on device","ok":${longOk},"value":${longFound.length},"unit":"corrections","detail":"${longText.length} chars, offsets in range"}`);
if (!longOk) ok = false;

process.exit(ok ? 0 : 1);
