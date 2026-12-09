import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { FaqList, Paragraphs, CopyInline, type Section } from "@/components/site/Sections";

// Pricing: the tiers side by side (name, price, what it includes, one CTA),
// one comparison table, the billing FAQ. Free-first launch: a paid tier's
// call to action shows as coming soon, with no checkout control to click.

type PlanCta = { label: string; product?: string; action?: string; href?: string; primary?: boolean };

// A plan card: the tier's title, body and one CTA (content/pricing.json).
type PlanItem = {
  title?: string;
  body?: string;
};

// Presentation only: each card leads with the tier's price, derived from the
// prices the approved copy itself states. No new facts.
const PLAN_PRICE: Record<string, string> = {
  Free: "$0",
  Pro: "$9 a month",
  "Pro yearly": "$84 a year",
  Studio: "$19 a month",
  "Studio yearly": "$168 a year",
};

type TableShape = {
  caption?: string;
  columns: string[];
  rows: Array<{ cells: string[]; observedAt?: string } | string[]>;
  lastCheckedAt?: string;
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

function formatDate(iso?: string): string | undefined {
  if (iso === undefined) return undefined;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function SectionTable({ table }: { table: TableShape }) {
  const checked = formatDate(table.lastCheckedAt);
  return (
    <>
      <div className="table-wrap">
        <table className="cmp-table">
          {table.caption !== undefined && <caption>{table.caption}</caption>}
          <thead>
            <tr>
              {table.columns.map((col) => (
                <th key={col} scope="col">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => {
              const cells = Array.isArray(row) ? row : row.cells;
              return (
                <tr key={i}>
                  {cells.map((cell, j) =>
                    j === 0 ? (
                      <th key={j} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={j}>{cell}</td>
                    )
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {checked !== undefined && (
        <p className="table-note">
          Prices and free-tier limits last checked on {checked} on each provider's own pricing page.
        </p>
      )}
    </>
  );
}

const CHECKOUT: Record<string, string> = {
  pro: "pro",
  "pro-annual": "pro-annual",
  studio: "studio",
  "studio-annual": "studio-annual",
};

export default function PricingPage({
  route,
  content,
  config,
}: {
  route: Route;
  content: PageContent;
  config: SiteConfig;
}) {
  const sections = (content.sections ?? []) as unknown as Section[];
  const byId = new Map(sections.map((sec) => [sec.id, sec]));
  const plans = byId.get("plans");
  const comparison = byId.get("comparison");
  const ctas = (content.ctas ?? []) as PlanCta[];

  const planCtaFor = (product: string): PlanCta | undefined =>
    ctas.find((cta) => cta.product === product);

  function planCta(product: string, className: string) {
    if (CHECKOUT[product] !== undefined) {
      // Free-first launch: sign-in and payments are not connected yet, so a
      // paid plan shows as coming soon, with no buy control to click today.
      return (
        <span className={`${className} coming-soon`} aria-disabled="true">
          Coming soon
        </span>
      );
    }
    return (
      <Link className={className} href="/#start-checking">
        Use the free checker
      </Link>
    );
  }

  const table = comparison?.table as TableShape | undefined;
  const market = byId.get("what-checkers-cost");
  const marketTable = market?.table as TableShape | undefined;

  return (
    <>
      <a className="skip-link" href="#plans">
        Skip to the plans
      </a>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main" className="page-pricing">
        <section className="hero-band">
          <div className="container">
            <h1>{content.h1}</h1>
            <p className="lead"><CopyInline text={content.heroText ?? ""} /></p>
          </div>
        </section>

        <div className="container">
          <section id="plans" className="page-section">
            <h2>{plans?.title ?? "The plans"}</h2>
            {plans?.body !== undefined && plans.body !== "" && (
              <div className="prose lead-block">
                <Paragraphs body={plans?.body ?? ""} />
              </div>
            )}
            <div className="plan-grid">
              {(plans?.items ?? []).map((item, i) => {
                const product =
                  item.title === "Pro"
                    ? "pro"
                    : item.title === "Pro yearly"
                      ? "pro-annual"
                      : item.title === "Studio"
                        ? "studio"
                        : item.title === "Studio yearly"
                          ? "studio-annual"
                          : "";
                const plan = item as unknown as PlanItem;
                const featured = product === "pro";
                const price = PLAN_PRICE[plan.title ?? ""];
                const badge = featured ? "Most popular" : undefined;
                return (
                  <div key={i} className={featured ? "card plan-card featured" : "card plan-card"}>
                    {badge !== undefined && <span className="plan-badge">{badge}</span>}
                    <h3>{plan.title}</h3>
                    {price !== undefined && <div className="plan-price">{price}</div>}
                    <p><CopyInline text={plan.body ?? ""} /></p>
                    <div className="plan-cta">{planCta(product, featured ? "btn btn-primary" : "btn btn-secondary")}</div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {table !== undefined && (
          <div className="container">
            <section id={comparison?.id ?? "comparison"} className="page-section">
              <h2>{comparison?.title}</h2>
              {comparison?.body !== undefined && comparison.body !== "" && (
                <div className="prose lead-block">
                  <Paragraphs body={comparison?.body ?? ""} />
                </div>
              )}
              <SectionTable table={table} />
            </section>
          </div>
        )}

        {market !== undefined && (
          <div className="container">
            <section id={market.id} className="page-section">
              <h2>{market.title}</h2>
              {market.body !== undefined && market.body !== "" && (
                <div className="prose lead-block">
                  <Paragraphs body={market.body ?? ""} />
                </div>
              )}
              {marketTable !== undefined && <SectionTable table={marketTable} />}
            </section>
          </div>
        )}

        <FaqList faq={(content.faq ?? []) as Array<{ question: string; answer: string }>} />
      </main>
      <SiteFooter config={config} />
    </>
  );
}
