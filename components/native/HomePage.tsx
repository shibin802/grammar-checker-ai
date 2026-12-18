import type { ReactNode } from "react";
import { HeroTool, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import GrammarCheckTool from "@/components/native/GrammarCheckTool";
import ResultsProof from "@/components/native/ResultsProof";
import { siteConfig } from "@/lib/site-config";
import { formatMessage, uiStringsFor, type UiStrings } from "@/lib/ui-strings";
import homeContent from "@/content/home.json";

// The home page: the tool's first screen is the comp's — ink band, headline,
// one sentence, and the check itself — with the approved sections below it,
// rendered in content.home.json's order.
type SectionImage = { src: string; alt: string; credit?: string; sourceUrl?: string };
type SectionStep = { title: string; body: string };
type HomeSection = {
  id: string;
  title: string;
  body?: string;
  steps?: SectionStep[];
  items?: SectionStep[];
  image?: SectionImage;
  table?: SectionTable;
  example?: SectionExample;
};
type SectionTable = { caption?: string; columns: string[]; rows: { cells: string[] }[] };
type SectionExample = { label: string; wrong: string; fixed: string; note: string; cta: string };
type HomeFaq = { question: string; answer: string };
type HomeContent = { h1: string; heroText: string; lastUpdated?: string; sections: HomeSection[]; faq?: HomeFaq[] };

const content = homeContent as unknown as HomeContent;

const MD_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

function mdLinks(text: string): ReactNode {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  MD_LINK.lastIndex = 0;
  while ((match = MD_LINK.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const [, label, href] = match;
    const external = /^https?:\/\//.test(href);
    nodes.push(
      <a
        key={`${match.index}-${href}`}
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {label}
      </a>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function Figure({
  image,
  creditTemplate,
  sourceLabel,
}: {
  image: SectionImage;
  creditTemplate: string;
  sourceLabel: string;
}) {
  return (
    <figure className="ss-figure">
      <img src={image.src} alt={image.alt} loading="lazy" />
      <figcaption>
        {image.credit ? formatMessage(creditTemplate, { credit: image.credit }) : null}
        {image.sourceUrl ? (
          <>
            {" — "}
            <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">
              {sourceLabel}
            </a>
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// "11 December 2026" -> "2026-12-11", for the <time dateTime> marker.
function isoDate(value: string): string {
  const match = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(value.trim());
  if (!match) return value;
  const month = MONTHS.findIndex((name) => name.toLowerCase() === match[2].toLowerCase());
  if (month === -1) return value;
  return `${match[3]}-${String(month + 1).padStart(2, "0")}-${match[1].padStart(2, "0")}`;
}

// A code-drawn table the content asks for: a scanning anchor in a long text
// run, using the layout kit's styled table.
function SectionTableBlock({ table }: { table: SectionTable }) {
  return (
    <figure className="ss-table-figure">
      <div className="ss-table-wrap">
        <table className="ss-table">
          {table.caption ? <caption>{table.caption}</caption> : null}
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th key={column} scope="col">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, index) => (
              <tr key={index}>
                {row.cells.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

// The labeled synthetic example block (conversion experiment deep-check-example-trust):
// one clearly-marked illustrative example under the free-vs-deep table, never
// presented as a real user's result, no counts or reviews.
function SectionExampleBlock({ example }: { example: SectionExample }) {
  return (
    <figure className="deep-example">
      <figcaption className="deep-example-label">{example.label}</figcaption>
      <p className="deep-example-line is-wrong">{example.wrong}</p>
      <p className="deep-example-line is-fixed">{example.fixed}</p>
      <p className="deep-example-note">{example.note}</p>
      <p className="deep-example-cta">{mdLinks(example.cta)}</p>
    </figure>
  );
}

// One shared rule for every section's figure and table: they follow the
// section's own content in the body flow, so a short aside never strands a
// half-empty column beside a taller block.
function renderSection(section: HomeSection, t: UiStrings): ReactNode {
  const figure = section.image ? (
    <Figure image={section.image} creditTemplate={t.figureCredit} sourceLabel={t.figureSource} />
  ) : undefined;
  if (section.steps && section.steps.length > 0) {
    return (
      <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
        <ol className="steps-list">
          {section.steps.map((step) => (
            <li key={step.title}>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-body">{mdLinks(step.body)}</p>
            </li>
          ))}
        </ol>
        {section.table ? <SectionTableBlock table={section.table} /> : null}
        {section.example ? <SectionExampleBlock example={section.example} /> : null}
        {figure}
      </Section>
    );
  }
  if (section.items && section.items.length > 0) {
    return (
      <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
        <div className="cards-grid">
          {section.items.map((item) => (
            <article key={item.title} className="ss-card">
              <h3>{item.title}</h3>
              <p>{mdLinks(item.body)}</p>
            </article>
          ))}
        </div>
        {section.table ? <SectionTableBlock table={section.table} /> : null}
        {section.example ? <SectionExampleBlock example={section.example} /> : null}
        {figure}
      </Section>
    );
  }
  return (
    <Section key={section.id} id={section.id} title={section.title}>
      {section.body ? <p className="section-prose">{mdLinks(section.body)}</p> : null}
      {section.table ? <SectionTableBlock table={section.table} /> : null}
      {section.example ? <SectionExampleBlock example={section.example} /> : null}
      {figure}
    </Section>
  );
}

export default function HomePage() {
  const t = uiStringsFor(siteConfig.language);
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <HeroTool id="check" className="hero-band" title={content.h1} lead={content.heroText}>
          <GrammarCheckTool strings={t} />
        </HeroTool>
        {content.sections.map((section) => renderSection(section, t))}
        {content.faq && content.faq.length > 0 ? (
          <Section id="faq" title={t.faqTitle}>
            <div className="ss-faq">
              {content.faq.map((item) => (
                <details key={item.question} className="ss-faq-item">
                  <summary>{item.question}</summary>
                  <p>{mdLinks(item.answer)}</p>
                </details>
              ))}
            </div>
          </Section>
        ) : null}
        <section className="closing-band" id="closing">
          <div className="closing-inner">
            <h2>{t.closingTitle}</h2>
            <p>{t.closingLine}</p>
            <a className="ss-primary closing-action" href="#check">
              {t.closingAction}
            </a>
            <ResultsProof />
            {content.lastUpdated ? (
              <p className="closing-updated">
                <time dateTime={isoDate(content.lastUpdated)}>Last updated: {content.lastUpdated}</time>
              </p>
            ) : null}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
