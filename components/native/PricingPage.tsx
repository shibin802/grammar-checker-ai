import { Section } from "@/components/Layout";
import { OfferTrust } from "@/components/OfferTrust";
import ResultsProof from "@/components/native/ResultsProof";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "@/lib/md-inline";
import { uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import pricingContent from "../../content/pricing.json";

type TierItem = { title: string; body: string; recommended?: boolean };
type CopyTable = { caption?: string; columns?: string[]; rows?: { cells: string[] }[]; lastCheckedAt?: string };
type CopySection = {
  id: string;
  title: string;
  body?: string;
  items?: TierItem[];
  table?: CopyTable;
  ctas?: { label: string; href: string; primary?: boolean }[];
  cta?: { label: string; href: string };
};
type Copy = {
  h1: string;
  heroText: string;
  ctas?: { label: string; href: string; primary?: boolean }[];
  sections?: CopySection[];
  faq?: { question: string; answer: string }[];
};

const copy = pricingContent as unknown as Copy;
const t = uiStringsFor(siteConfig.language);

const sections = copy.sections ?? [];
const byId = (id: string) => sections.find((section) => section.id === id);
const plans = byId("plans");
const choose = byId("choose");
const comparison = byId("comparison");
const faqSection = byId("faq");
const closing = byId("closing-pricing");
const freeAction = copy.ctas?.[0] ?? { label: t.pricingFreeCta, href: "/" };

// "$8 a month, billed monthly. 590 cloud generations a month…" → the figure
// the buyer pays today, the period beside it, and the body after the price
// sentence. The words stay the approved copy's own.
function parsePlan(item: TierItem) {
  const cut = item.body.indexOf(". ");
  const pricePart = cut === -1 ? item.body : item.body.slice(0, cut + 1);
  const rest = cut === -1 ? "" : item.body.slice(cut + 2);
  const figure = pricePart.match(/\$[\d.,]+/)?.[0] ?? "";
  const period = pricePart.replace(figure, "").replace(/^[\s,]+/, "").replace(/[.\s]+$/, "");
  return { figure, period, rest };
}

function PriceLine({ figure, period }: { figure: string; period: string }) {
  return (
    <p className="tier-price">
      <span className="tier-figure">{figure}</span>
      {period ? <span className="tier-period">{period}</span> : null}
    </p>
  );
}

function FreeCard({ item }: { item: TierItem }) {
  const plan = parsePlan(item);
  return (
    <article className="tier-card">
      <h3 className="tier-name">{item.title}</h3>
      <PriceLine figure={plan.figure} period={plan.period} />
      <p className="tier-body">{mdLinks(plan.rest)}</p>
      <a className="tier-btn tier-btn-free" href={freeAction.href}>
        {freeAction.label}
      </a>
    </article>
  );
}

// The two billing views of Pro. Both stay in the page's HTML; the billing
// toggle (plain CSS radios) shows the one the visitor is comparing.
function ProCard({ monthly, yearly }: { monthly: TierItem; yearly: TierItem }) {
  const m = parsePlan(monthly);
  const y = parsePlan(yearly);
  return (
    <article className="tier-card" data-recommended="true">
      <p className="tier-flag">{t.pricingRecommended}</p>
      <div className="pro-view pro-monthly-view">
        <h3 className="tier-name">{monthly.title}</h3>
        <PriceLine figure={m.figure} period={m.period} />
        <p className="tier-body">{mdLinks(m.rest)}</p>
      </div>
      <div className="pro-view pro-yearly-view">
        <h3 className="tier-name">{yearly.title}</h3>
        <PriceLine figure={y.figure} period={y.period} />
        <p className="tier-body">{mdLinks(y.rest)}</p>
      </div>
      <span className="tier-btn-soon">{t.pricingPaidSoon}</span>
      <OfferTrust />
    </article>
  );
}

function PackCard({ item }: { item: TierItem }) {
  const plan = parsePlan(item);
  return (
    <article className="tier-card">
      <h3 className="tier-name">{item.title}</h3>
      <PriceLine figure={plan.figure} period={plan.period} />
      <p className="tier-body">{mdLinks(plan.rest)}</p>
      <span className="tier-btn-soon">{t.pricingPaidSoon}</span>
    </article>
  );
}

function TierCards() {
  const items = plans?.items ?? [];
  const find = (title: string) => items.find((item) => item.title === title);
  const free = find("Free");
  const monthly = find("Pro monthly");
  const yearly = find("Pro yearly");
  const pack = find("Credit pack");
  return (
    <div className="tier-grid tier-grid-3">
      {free ? <FreeCard item={free} /> : null}
      {monthly && yearly ? <ProCard monthly={monthly} yearly={yearly} /> : null}
      {pack ? <PackCard item={pack} /> : null}
    </div>
  );
}

function PriceTable({ table }: { table: CopyTable }) {
  return (
    <figure className="ss-table-figure">
      <div className="ss-table-wrap">
        <table className="ss-table">
          <caption>{table.caption}</caption>
          <thead>
            <tr>
              {table.columns?.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows?.map((row, index) => (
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

export default function PricingPage() {
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <div className="ss-container page-hero pricing-hero billing-scope">
          <input className="ss-toggle-input" type="radio" name="billing" id="billing-monthly" defaultChecked />
          <input className="ss-toggle-input" type="radio" name="billing" id="billing-yearly" />
          <h1>{copy.h1}</h1>
          <div className="billing-tabs">
            <label htmlFor="billing-monthly">{t.pricingToggleMonthly}</label>
            <label htmlFor="billing-yearly">{t.pricingToggleYearly}</label>
          </div>
          <p className="page-lede">{copy.heroText}</p>
          {plans ? (
            <Section id="plans" title={plans.title}>
              <p className="section-prose">{mdLinks(plans.body ?? "")}</p>
              <TierCards />
              <div className="offer-notes">
                <ResultsProof />
              </div>
            </Section>
          ) : null}
        </div>
        <div className="ss-container pricing-body">
          {choose ? (
            <Section id="choose" title={choose.title}>
              <p className="section-prose">{mdLinks(choose.body ?? "")}</p>
              <ul className="item-list choose-list">
                {(choose.items ?? []).map((item) => (
                  <li key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{mdLinks(item.body)}</p>
                  </li>
                ))}
              </ul>
              {choose.cta ? (
                <p className="choose-cta">
                  <a href={choose.cta.href}>{choose.cta.label}</a>
                </p>
              ) : null}
            </Section>
          ) : null}
          {comparison ? (
            <Section id="comparison" title={comparison.title}>
              <p className="section-prose">{mdLinks(comparison.body ?? "")}</p>
              {comparison.table ? <PriceTable table={comparison.table} /> : null}
            </Section>
          ) : null}
          {faqSection ? (
            <Section id="faq" title={faqSection.title}>
              {faqSection.body ? <p className="section-prose">{mdLinks(faqSection.body)}</p> : null}
              <dl className="faq-dl">
                {(copy.faq ?? []).map((entry) => (
                  <div key={entry.question}>
                    <dt>{entry.question}</dt>
                    <dd>{mdLinks(entry.answer)}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          ) : null}
        </div>
        {closing ? (
          <div className="ss-container">
            <section className="closing-band" id={closing.id} aria-labelledby={`${closing.id}-title`}>
              <div className="closing-inner">
                <h2 id={`${closing.id}-title`}>{closing.title}</h2>
                {closing.body ? <p>{mdLinks(closing.body)}</p> : null}
                <div className="closing-actions">
                  {(closing.ctas ?? []).map((cta) => (
                    <a
                      key={cta.label}
                      className={cta.primary ? "ss-primary closing-action" : "ss-secondary closing-action"}
                      href={cta.href}
                    >
                      {cta.label}
                    </a>
                  ))}
                </div>
              </div>
            </section>
          </div>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
