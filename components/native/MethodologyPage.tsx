import { Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "@/lib/md-inline";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import { checkText } from "@/lib/grammar-engine";
import methodologyContent from "../../content/methodology.json";

type Item = { title: string; body: string };
type Step = { title: string; body: string };
type Figure = { src: string; alt: string; credit?: string; sourceUrl?: string };
type CopySection = { id: string; title: string; body?: string; items?: Item[]; steps?: Step[]; image?: Figure; table?: { caption?: string; columns?: string[]; rows?: { cells: string[] }[]; lastCheckedAt?: string } };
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

// The worked example is the checker's own output on a sentence with four real
// mistakes, computed by the same engine the home page's tool runs (same sample):
// struck source text, the fix in red serif, the reason the tool prints.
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
  const mainSections = ["what-it-flags", "common-mistakes", "two-layers", "deep-check", "not-do"]
    .map(byId)
    .filter((section): section is CopySection => Boolean(section));
  const lateSections = ["your-text", "limits"].map(byId).filter((s): s is CopySection => Boolean(s));
  const closing = byId("closing");
  return (
    <>
      <SiteHeader path="/methodology/" />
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
                {section.id === "common-mistakes" ? <WorkedSample /> : null}
                {section.items ? <ItemList items={section.items} /> : null}
                {section.steps ? (
                  <ol className="steps-list">
                    {section.steps.map((step) => (
                      <li key={step.title}>
                        <h3 className="step-title">{step.title}</h3>
                        <p className="step-body">{mdLinks(step.body)}</p>
                      </li>
                    ))}
                  </ol>
                ) : null}
                {section.image ? (
                  <figure className="ss-figure">
                    <img src={section.image.src} alt={section.image.alt} loading="lazy" />
                    <figcaption>
                      {section.image.credit && section.image.sourceUrl ? (
                        <a href={section.image.sourceUrl}>{section.image.credit}</a>
                      ) : (
                        section.image.credit
                      )}
                    </figcaption>
                  </figure>
                ) : null}
                {section.id === "what-it-flags" && section.table ? (
                  <figure className="ss-table-figure">
                    <div className="ss-table-wrap">
                      <table className="ss-table">
                        <caption>{section.table.caption}</caption>
                        <thead>
                          <tr>
                            {section.table.columns?.map((column) => (
                              <th key={column} scope="col">{column}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows?.map((row, index) => (
                            <tr key={index}>
                              {row.cells.map((cell, cellIndex) => (
                                <td key={cellIndex}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {section.table?.lastCheckedAt ? (
                      <p className="table-date">
                        {formatMessage(t.tableChecked, { date: section.table.lastCheckedAt })}
                      </p>
                    ) : null}
                  </figure>
                ) : null}
              </Section>
            ))}
          </div>
          <aside className="method-index" aria-label={t.methodIndexTitle}>
            <p>{t.methodIndexTitle}</p>
            <ul>
              {mainSections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
        <div className="ss-container split-row">
          <div className="split-main">
            {lateSections.map((section) => (
              <Section key={section.id} id={section.id} title={section.title}>
                {section.body ? <p className="section-prose">{mdLinks(section.body)}</p> : null}
                {section.items ? <ItemList items={section.items} /> : null}
              </Section>
            ))}
          </div>
          {closing ? (
            <div className="split-aside">
              <Section id={closing.id} title={closing.title}>
                {closing.body ? <p className="section-prose">{mdLinks(closing.body)}</p> : null}
                <p className="closing-action">
                  <a className="ss-primary" href="/#check">{t.methodHandOff}</a>
                </p>
              </Section>
            </div>
          ) : null}
        </div>
        {copy.faq && copy.faq.length ? (
          <div className="ss-container">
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
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
