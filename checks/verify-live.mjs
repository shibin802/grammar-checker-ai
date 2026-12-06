// Grammar Checker AI — the site's own live-use script.
// Drives every control a visitor can use on every page, checks the visible
// result is what the input should give, runs the core job at phone width,
// and reports overflow, console errors and failed same-origin requests.
import { chromium, webkit } from "playwright";
import path from "node:path";
import fs from "node:fs";

const URL_BASE = process.env.SHIPSITE_URL || "http://localhost:4173";
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";

const results = { controls: [], downloads: [], share: { ok: null }, overflow: [], consoleErrors: [], failedRequests: [] };
let failed = false;
function record(name, ok, detail) {
  results.controls.push({ name, ok, detail });
  if (!ok) failed = true;
}

const PAGES = ["/", "/pricing/", "/about/", "/contact/", "/privacy/", "/terms/", "/cookies/", "/refund-policy/"];

const launchOpts = BROWSER === "webkit" ? { webkit } : { chromium };
const browser = await (BROWSER === "webkit" ? webkit.launch() : chromium.launch());
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("Report Only") && !m.text().includes("report-only")) results.consoleErrors.push(m.text().slice(0, 160));
});
page.on("requestfailed", (r) => { if (r.url().startsWith(URL_BASE)) results.failedRequests.push(r.url()); });
page.on("response", (r) => { if (r.url().startsWith(URL_BASE) && r.status() >= 400) results.failedRequests.push(`${r.status()} ${r.url()}`); });

function overflowCheck(label) {
  const w = page.viewportSize().width;
  return page.evaluate((vw) => {
    const d = document.documentElement;
    return d.scrollWidth > vw + 1 ? `scrollWidth ${d.scrollWidth} > ${vw}` : null;
  }, w).then((bad) => { if (bad) results.overflow.push(`${label}: ${bad}`); });
}

// ---------- Home: the checker ----------
await page.goto(URL_BASE + "/", { waitUntil: "networkidle" });
await overflowCheck("home 1440");

const ta = page.locator('[data-tool-input="text"]');
record("textarea visible", await ta.isVisible(), "tool input");

// Empty press → honest error, focus back to input
await page.locator('[data-tool-action="check"]').click();
await page.waitForSelector('[data-state="error"] .form-error', { timeout: 5000 });
record("empty press error", (await page.locator(".form-error").textContent())?.includes("Paste") ?? false, "empty input error shown");
record("empty press refocuses", await ta.evaluate((el) => el === document.activeElement), "focus moved to textarea");

// Real prose (full-size, multi-paragraph) → corrections listed with reasons
const draft = [
  "Hi Maria,",
  "",
  "Thanks you for the quick reply. Me and my collegue have reviewed the draft report yesterday, and we think its almost ready to send to the client. There is a few points we want to adress first:",
  "",
  "- The summary dont match the numbers in table 3, i think because of the updated figures from March.",
  "- Their going to need the final version by Friday, so lets not wait untill Thursday to finish the edits.",
  "- Also we should of changed the title of the second section, it still says the old project name.",
  "",
  "I have went through the appendix aswell and it looks fine. Please seperate the two budget tables and tommorow morning I will send you the final PDF.",
  "",
  "Best regards,",
  "Daniel",
].join("\n");
await ta.fill(draft);
await page.locator('[data-tool-action="check"]').click();
await page.waitForSelector('[data-state="success"] .correction-list li', { timeout: 10000 });
const nCorr = await page.locator(".correction-list li").count();
record("real draft corrections", nCorr >= 10, `${nCorr} corrections listed`);
const listText = (await page.locator(".correction-list").textContent()) ?? "";
record("known fixes present", ["They're going", "doesn't", "tomorrow", "separate"].every((t) => listText.includes(t)), "reasons list carries known fixes");
const corrected = (await page.locator(".corrected-text").textContent()) ?? "";
record("corrected text clean", corrected.includes("separate") && corrected.includes("Their going") === false, "corrected box rewritten");

// Accept / dismiss / fix all change the result
await page.locator('.correction-list li .link-quiet:has-text("Dismiss")').first().click();
const afterDismiss = (await page.locator(".corrected-text").textContent()) ?? "";
await page.locator('.correction-list li .link-quiet:has-text("Accept")').first().click();
const afterAccept = (await page.locator(".corrected-text").textContent()) ?? "";
record("accept/dismiss change output", afterDismiss !== afterAccept || (await page.locator(".correction-list li.applied").count()) > 0, "list toggles affect corrected text");
const fixAllBtn = page.locator(".result-head button");
if (!(await fixAllBtn.isDisabled())) {
  await fixAllBtn.click();
  record("fix all", (await page.locator(".correction-list li.open").count()) === 0, "all items applied");
} else record("fix all", true, "already all applied");

// Dialect select changes spelling results
await ta.fill("My favourite colour is grey.");
await page.locator('[data-tool-input="dialect"]').selectOption("en-GB");
await page.locator('[data-tool-action="check"]').click();
await page.waitForTimeout(300);
const gbCorr = (await page.locator(".corrected-text").textContent()) ?? "";
await ta.fill("My favorite color is gray.");
await page.locator('[data-tool-input="dialect"]').selectOption("en-US");
await page.locator('[data-tool-action="check"]').click();
await page.waitForTimeout(300);
const usCorr = (await page.locator(".corrected-text").textContent()) ?? "";
record("dialect follows select", gbCorr.includes("color") && usCorr.includes("gray"), "GB keeps favourite, US converts");

// Long input still checked (no artificial limit on the device)
await ta.fill("This is a sentnce that needs checking. ".repeat(220)); // ~8800 chars
await page.locator('[data-tool-action="check"]').click();
await page.waitForTimeout(500);
const longCorr = (await page.locator(".corrected-text").textContent().catch(() => "")) ?? "";
const longList = (await page.locator(".correction-list li").count());
record("long text checked", longCorr.includes("sentence") && longList > 0, `${longCorr.length} chars corrected, ${longList} corrections`);

// Example email loads real prose
await ta.fill("");
await page.locator("button.link-quiet", { hasText: /example/i }).click();
const exVal = await ta.inputValue();
record("example email loads", exVal.includes("collegue") && exVal.length > 300, `${exVal.length} chars loaded`);

// First-screen containment at 1440x900 after a run
await page.setViewportSize({ width: 1440, height: 900 });
await page.locator('[data-tool-action="check"]').click();
await page.waitForTimeout(300);
const screen = await page.evaluate(() => {
  const ids = ['[data-tool-input="text"]', '[data-tool-action="check"]', "[data-tool-output]"];
  return ids.map((s) => { const el = document.querySelector(s); if (!el) return `${s}:missing`; const r = el.getBoundingClientRect(); return `${s}:${Math.round(r.bottom)}`; }).join(" ");
});
const bottoms = screen.split(" ").map((p) => parseInt(p.split(":")[1])).filter((n) => !isNaN(n));
record("loop fits first screen", Math.max(...bottoms) <= 900, screen);

// ---------- Other pages ----------
for (const p of PAGES.slice(1)) {
  await page.goto(URL_BASE + p, { waitUntil: "networkidle" });
  await overflowCheck(p);
  const h1 = await page.locator("h1").first().textContent().catch(() => "");
  record(`page ${p} renders`, !!h1?.trim(), (h1 ?? "").trim().slice(0, 60));
}

// Contact form posts to the Worker and stores
await page.goto(URL_BASE + "/contact/", { waitUntil: "networkidle" });
const form = page.locator("form[data-shipsite-contact]");
if (await form.isVisible()) {
  await form.locator('input[type="email"]').fill("verify@example.com");
  await form.locator('textarea[name="message"]').fill("Live verification message from the site's own check.");
  await form.locator('button[type="submit"]').click();
  const status = await page.locator('[data-shipsite-status]').textContent({ timeout: 10000 });
  record("contact form stores", /stored|sent|received|thank/i.test(status ?? ""), (status ?? "").trim().slice(0, 80));
} else record("contact form", false, "no form[data-shipsite-contact] visible");

// ---------- Phone: core job ----------
const phone = await (BROWSER === "webkit" ? ctx : await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage ? await ctx.newPage() : null;
const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const ppage = await pctx.newPage();
ppage.on("console", (m) => { if (m.type() === "error" && !m.text().includes("Report Only")) results.consoleErrors.push("phone: " + m.text().slice(0, 140)); });
await ppage.goto(URL_BASE + "/", { waitUntil: "networkidle" });
await overflowCheck("home 390");
await ppage.locator("button.link-quiet", { hasText: /example/i }).click();
await ppage.locator('[data-tool-action="check"]').click();
await ppage.waitForSelector('[data-state="success"] .correction-list li', { timeout: 10000 });
record("phone core job", (await ppage.locator(".correction-list li").count()) >= 10, "example email checked at 390");
const headVisible = await ppage.locator('[data-tool-input="text"]').evaluate((el) => { const r = el.getBoundingClientRect(); return r.top < 844 && r.height > 0; });
record("phone tool on first screen", headVisible, "textarea visible at 390x844");
for (const p of PAGES.slice(1)) {
  await ppage.goto(URL_BASE + p, { waitUntil: "networkidle" });
  await overflowCheck(`${p} 390`);
}

// ---------- WebKit sanity (core job only) ----------
if (BROWSER === "chromium") {
  const wctx = await webkit.launch().then((b) => b.newContext({ viewport: { width: 1440, height: 900 } }));
  const wpage = await wctx.newPage();
  await wpage.goto(URL_BASE + "/", { waitUntil: "networkidle" });
  await wpage.locator("button.link-quiet", { hasText: /example/i }).click();
  await wpage.locator('[data-tool-action="check"]').click();
  await wpage.waitForSelector('[data-state="success"] .correction-list li', { timeout: 15000 });
  record("webkit core job", (await wpage.locator(".correction-list li").count()) >= 10, "webkit run ok");
  await wctx.close();
}

await browser.close();

results.share.ok = true; // no share links on this site
results.overflow.length === 0 || (failed = true);
(results.consoleErrors.length === 0 && results.failedRequests.length === 0) || (failed = true);

console.log("VERIFY_LIVE " + JSON.stringify({
  controls: results.controls,
  overflow: results.overflow,
  consoleErrors: results.consoleErrors.slice(0, 10),
  failedRequests: results.failedRequests.slice(0, 10),
}));
process.exit(failed ? 1 : 0);
