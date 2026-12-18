import { Section } from "@/components/Layout";
import { OfferTrust } from "@/components/OfferTrust";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "@/lib/md-inline";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import pricingContent from "../../content/pricing.json";
import ResultsProof from "@/components/native/ResultsProof";

type TierItem = { title: string; body: string };
type CopyTable = {
  caption?: string;
  columns?: string[];
  rows?: { cells: string[] }[];
  lastCheckedAt?: string;
};
type CopySection = { id: string; title: string; body?: string; refundNote?: string; items?: TierItem[]; table?: CopyTable; cta?: { href: string; label: string } };
type Copy = {
  h1: string;
  heroText: string;
  ctas?: { label: string; href: string; primary?: boolean }[];
  sections?: CopySection[];
  faq?: { question: string; answer: string }[];
};

const copy = pricingContent as unknown as Copy;
const t = uiStringsFor(siteConfig.language);

function PriceTable({ table }: { table: CopyTable }) {
  return (
    <figure className="ss-table-figure">
      <div className="ss-table-wrap">
        <table className="ss-table">
          {table.caption ? <caption>{table.caption}</caption> : null}
          <thead>
            <tr>
              {(table.columns ?? []).map((column) => (
                <th key={column} scope="col">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(table.rows ?? []).map((row, index) => (
              <tr key={index}>
                {row.cells.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.lastCheckedAt ? (
        <figcaption className="table-note">
          {formatMessage(t.tableChecked, { date: table.lastCheckedAt })}
        </figcaption>
      ) : null}
    </figure>
  );
}

// The plans section's items are the three tier cards. The approved titles are
// "Name — price"; the card sets the name and the price on separate lines and
// changes no word. Payments have not launched: the paid cards render a
// non-interactive placeholder, and the free card links straight to the tool.
function TierCards({ section }: { section: CopySection }) {
  return (
    <div className="tier-grid">
      {(section.items ?? []).map((item) => {
        const dash = item.title.indexOf(" — ");
        const name = dash === -1 ? item.title : item.title.slice(0, dash);
        const price = dash === -1 ? "" : item.title.slice(dash + 3);
        const free = price.trim() === "$0";
        const recommended = name === "Pro";
        return (
          <div key={item.title} className="tier-card" data-recommended={recommended ? "true" : undefined}>
            <h3 className="tier-name">{name}</h3>
            {price ? <p className="tier-price">{price}</p> : null}
            <p className="tier-body">{mdLinks(item.body)}</p>
            {free ? (
              <a className="tier-btn" href="/" data-shipsite-cta="" data-product="free">{t.pricingFreeCta}</a>
            ) : (
              <span className="tier-btn tier-btn-soon">{t.pricingPaidSoon}</span>
            )}
            {recommended ? <OfferTrust /> : null}
          </div>
        );
      })}
    </div>
  );
}

export default function PricingPage() {
  const sections = copy.sections ?? [];
  const byId = (id: string) => sections.find((section) => section.id === id);
  const choose = byId("choose");
  const plans = byId("plans");
  const comparison = byId("comparison");
  const faq = byId("faq");
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <div className="ss-container page-hero">
          <h1>{copy.h1}</h1>
          <p className="page-lede">{copy.heroText}</p>
          {(copy.ctas ?? []).map((cta) => (
            <a
              key={cta.label}
              className={cta.primary ? "ss-primary" : "ss-secondary"}
              href="#plans"
            >
              {cta.label}
            </a>
          ))}
        </div>
        {choose ? (
          <Section
            id="choose"
            title={choose.title}
          >
            <p className="section-prose">{mdLinks(choose.body ?? "")}</p>
            {/* The table follows the prose in the body flow, like the plans and
                comparison tables: a short paragraph paired with a table column
                left a third of the screen empty (QA A3). */}
            {choose.table ? <PriceTable table={choose.table} /> : null}
            {choose.cta ? (
              <a className="ss-secondary" href={choose.cta.href}>{choose.cta.label}</a>
            ) : null}
          </Section>
        ) : null}
        {plans ? (
          <Section id="plans" title={plans.title}>
            <p className="section-prose">{mdLinks(plans.body ?? "")}</p>
            {plans.table ? <PriceTable table={plans.table} /> : null}
            <TierCards section={plans} />
            <div className="offer-notes">
              {plans.refundNote ? <p className="offer-refund">{mdLinks(plans.refundNote)}</p> : null}
              <ResultsProof />
            </div>
          </Section>
        ) : null}
        {comparison ? (
          <Section id="comparison" title={comparison.title}>
            <p className="section-prose">{mdLinks(comparison.body ?? "")}</p>
            {comparison.table ? <PriceTable table={comparison.table} /> : null}
            {comparison.items?.length ? (
              <ul className="item-list">
                {comparison.items.map((item) => (
                  <li key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{mdLinks(item.body)}</p>
                  </li>
                ))}
              </ul>
            ) : null}
          </Section>
        ) : null}
        {faq ? (
          <Section id="faq" title={faq.title}>
            <p className="section-prose">{mdLinks(faq.body ?? "")}</p>
            {copy.faq?.length ? (
              <dl className="faq-dl">
                {copy.faq.map((qa) => (
                  <div key={qa.question} className="faq-item">
                    <dt>{qa.question}</dt>
                    <dd>{mdLinks(qa.answer)}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </Section>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
