import { Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "@/lib/md-inline";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import { checkText } from "@/lib/grammar-engine";
import methodologyContent from "../../content/methodology.json";

type Item = { title: string; body: string };
type CopySection = { id: string; title: string; body?: string; steps?: Item[]; items?: Item[] };
type Copy = { h1: string; heroText: string; sections?: CopySection[]; faq?: { question: string; answer: string }[] };

const copy = methodologyContent as unknown as Copy;
const t = uiStringsFor(siteConfig.language);

function ItemList({ items }: { items: Item[] }) {
  return (
    <ul className="item-list">
      {items.map((item) => (
        <li key={item.title}>
          <h3>{item.title}</h3>
          <p>{mdLinks(item.body)}</p>
        </li>
      ))}
    </ul>
  );
}

function StepList({ steps }: { steps: Item[] }) {
  return (
    <ol className="check-steps">
      {steps.map((step) => (
        <li key={step.title}>
          <h3>{step.title}</h3>
          <p>{mdLinks(step.body)}</p>
        </li>
      ))}
    </ol>
  );
}

// The worked example is the checker's own output on a sentence with real
// mistakes, computed by the same engine the home page's tool runs: struck
// source text, the fix, the reason the tool prints.
function displaySpan(text: string) {
  return /[A-Za-z]/.test(text) ? text : text.replace(/ /g, "␣");
}

async function WorkedSample() {
  const sample = t.toolSample ?? "";
  const check = await checkText(sample);
  return (
    <figure className="method-sample" aria-label={t.methodSampleAria}>
      <figcaption className="method-sample-title">{t.methodSampleTitle}</figcaption>
      <p className="method-sample-source">{displaySpan(sample)}</p>
      <div className="method-sample-fixes">
        {check.issues.map((issue, index) => (
          <div key={index}>
            <div className="markup-row">
              <s className="struck">{displaySpan(issue.was)}</s>
              <span className="fix">{displaySpan(issue.fix)}</span>
            </div>
            <p className="why">{formatMessage(t[issue.rule as keyof typeof t] ?? issue.rule, issue.params)}</p>
          </div>
        ))}
      </div>
      <figcaption className="method-sample-caption">{t.methodSampleCaption}</figcaption>
    </figure>
  );
}

export default function MethodologyPage() {
  const sections = copy.sections ?? [];
  const byId = (id: string) => sections.find((section) => section.id === id);
  const mainSections = ["free-check", "what-it-flags", "deep-check"]
    .map(byId)
    .filter((section): section is CopySection => Boolean(section));
  const asideSections = ["limits", "why-local-first"]
    .map(byId)
    .filter((section): section is CopySection => Boolean(section));
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <div className="ss-container page-hero">
          <h1>{copy.h1}</h1>
          <p className="page-lede">{copy.heroText}</p>
        </div>
        <div className="ss-container split-row">
          <div className="split-main">
            {mainSections.map((section) => (
              <Section key={section.id} id={section.id} title={section.title}>
                {section.body ? <p className="section-prose">{mdLinks(section.body)}</p> : null}
                {section.id === "free-check" && section.steps?.length ? (
                  <>
                    <StepList steps={section.steps} />
                    <a className="ss-primary check-handoff" href="/#check">
                      {t.methodHandOff}
                    </a>
                  </>
                ) : null}
                {section.id === "what-it-flags" ? <WorkedSample /> : null}
                {section.items ? <ItemList items={section.items} /> : null}
              </Section>
            ))}
          </div>
          <aside className="method-aside">
            {asideSections.map((section) => (
              <Section key={section.id} id={section.id} title={section.title}>
                {section.body ? <p className="section-prose">{mdLinks(section.body)}</p> : null}
              </Section>
            ))}
          </aside>
        </div>
        {copy.faq && copy.faq.length ? (
          <div className="ss-container">
            <div className="doc-column">
              <Section id="faq" title={t.faqTitle}>
                <dl className="faq-dl">
                  {copy.faq.map((entry) => (
                    <div key={entry.question}>
                      <dt>{entry.question}</dt>
                      <dd>{mdLinks(entry.answer)}</dd>
                    </div>
                  ))}
                </dl>
              </Section>
            </div>
          </div>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
