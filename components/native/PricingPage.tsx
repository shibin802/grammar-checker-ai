import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { FaqList, Paragraphs, CopyInline, type Section } from "@/components/site/Sections";

// Pricing: the tiers side by side, one comparison table, the billing FAQ.
// Every paid card's call to action is that tier's own checkout link.

type PlanCta = { label: string; product?: string; action?: string; href?: string; primary?: boolean };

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
                const featured = product === "pro";
                return (
                  <div key={i} className={featured ? "card plan-card featured" : "card plan-card"}>
                    <h3>{item.title}</h3>
                    <p><CopyInline text={item.body} /></p>
                    {planCta(product, featured ? "btn btn-primary" : "btn btn-secondary")}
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
