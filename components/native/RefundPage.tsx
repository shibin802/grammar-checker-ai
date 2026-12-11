import { Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "@/lib/md-inline";
import { uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import refundContent from "../../content/refund.json";

type Item = { title: string; body: string };
type CopySection = { id: string; title: string; body?: string; items?: Item[] };
type Copy = {
  h1: string;
  heroText: string;
  ctas?: { label: string; href: string; primary?: boolean }[];
  sections?: CopySection[];
  faq?: { question: string; answer: string }[];
};

const copy = refundContent as unknown as Copy;
const t = uiStringsFor(siteConfig.language);

export default function RefundPage() {
  const sections = copy.sections ?? [];
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <div className="ss-container page-hero">
          <h1>{copy.h1}</h1>
          <p className="page-lede">{copy.heroText}</p>
          <div className="cta-row">
            {(copy.ctas ?? []).map((cta) => (
              <a key={cta.label} className={cta.primary ? "ss-primary" : "ss-secondary"} href={cta.href}>
                {cta.label}
              </a>
            ))}
          </div>
        </div>
        <div className="ss-container">
          <div className="doc-column">
            {sections.map((section) => (
              <Section key={section.id} id={section.id} title={section.title}>
                {section.body ? <p className="section-prose">{mdLinks(section.body)}</p> : null}
                {section.items?.length ? (
                  <ul className="item-list">
                    {section.items.map((item) => (
                      <li key={item.title}>
                        <h3>{item.title}</h3>
                        <p>{mdLinks(item.body)}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Section>
            ))}
            {copy.faq?.length ? (
              <Section id="faq" title={t.faqTitle}>
                <dl className="faq-dl">
                  {copy.faq.map((qa) => (
                    <div key={qa.question} className="faq-item">
                      <dt>{qa.question}</dt>
                      <dd>{mdLinks(qa.answer)}</dd>
                    </div>
                  ))}
                </dl>
              </Section>
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
