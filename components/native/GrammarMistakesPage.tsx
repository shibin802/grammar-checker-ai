import { Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "@/lib/md-inline";
import { uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import grammarMistakesContent from "../../content/grammar-mistakes.json";

type Item = { title: string; body: string };
type CopySection = { id: string; title: string; body?: string; items?: Item[] };
type Cta = { label: string; href: string; primary?: boolean };
type Copy = {
  h1: string;
  heroText: string;
  ctas?: Cta[];
  sections?: CopySection[];
  faq?: { question: string; answer: string }[];
};

const copy = grammarMistakesContent as unknown as Copy;
const t = uiStringsFor(siteConfig.language);

function ItemList({ items, scan }: { items: Item[]; scan?: boolean }) {
  return (
    <ul className={scan ? "item-list scan-list" : "item-list"}>
      {items.map((item) => (
        <li key={item.title}>
          <h3>{item.title}</h3>
          <p>{mdLinks(item.body)}</p>
        </li>
      ))}
    </ul>
  );
}

export default function GrammarMistakesPage() {
  const sections = copy.sections ?? [];
  const ctas = copy.ctas ?? [];
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <div className="ss-container page-hero">
          <h1>{copy.h1}</h1>
          <p className="page-lede">{copy.heroText}</p>
          {ctas.length ? (
            <p className="closing-action">
              {ctas.map((cta) => (
                <a key={cta.href} className={cta.primary ? "ss-primary" : undefined} href={cta.href}>
                  {cta.label}
                </a>
              ))}
            </p>
          ) : null}
        </div>
        <div className="ss-container split-row">
          <div className="split-main">
            {sections.map((section) => (
              <Section key={section.id} id={section.id} title={section.title}>
                {section.body ? <p className="section-prose">{mdLinks(section.body)}</p> : null}
                {section.items ? <ItemList items={section.items} scan={section.id === "paste-and-check"} /> : null}
              </Section>
            ))}
          </div>
          <aside className="method-index" aria-label={t.methodIndexTitle}>
            <p>{t.methodIndexTitle}</p>
            <ul>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ul>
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
