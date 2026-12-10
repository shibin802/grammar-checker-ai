import type { NativeRouteProps } from "./registry";
import { renderInline } from "../site/Sections";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import type { ItemSection, TableSection } from "../../lib/content";

type Tier = { title: string; body: string };

function TierCard({ tier, featured }: { tier: Tier; featured?: boolean }) {
  const lower = tier.title.toLowerCase();
  const planId =
    lower.startsWith("pro yearly") ? "pro-annual"
    : lower.startsWith("pro") ? "pro"
    : lower.startsWith("studio yearly") ? "studio-annual"
    : lower.startsWith("studio") ? "studio"
    : null;

  return (
    <div className={featured ? "tier tier-featured" : "tier"}>
      <h3>{tier.title}</h3>
      <p className="tier-body">{renderInline(tier.body)}</p>
      {planId && (
        <a
          className="btn-primary tier-btn"
          href={`/api/pay/checkout?plan=${planId}`}
          data-shipsite-checkout
          data-product={planId}
        >
          Get {tier.title.replace(" yearly", "")}
        </a>
      )}
    </div>
  );
}

export default function PricingPage({ content }: NativeRouteProps) {
  const byId = (id: string) => content.sections.find((s) => s.id === id);
  const plans = byId("plans") as ItemSection | undefined;
  const comparison = byId("comparison") as TableSection | undefined;
  const table = comparison?.table;

  // Group: free / pro monthly / pro yearly / studio monthly / studio yearly —
  // monthly and annual tiers both render in the HTML; the order follows the copy.
  const tiers = (plans?.items ?? []) as Tier[];
  const monthly = tiers.filter((t) => !t.title.toLowerCase().includes("yearly"));
  const yearly = tiers.filter((t) => t.title.toLowerCase().includes("yearly"));

  return (
    <>
      <SiteHeader />
      <main className="container">
        <section className="page-head">
          <h1>{content.h1}</h1>
          <p className="lede">{renderInline(content.heroText)}</p>
        </section>

        <section className="section" id="plans">
          <div className="card-grid cols-3">
            {monthly.map((t) => (
              <TierCard key={t.title} tier={t} featured={t.title === "Pro"} />
            ))}
          </div>
          <div className="card-grid cols-2">
            {yearly.map((t) => (
              <TierCard key={t.title} tier={t} />
            ))}
          </div>
        </section>

        <section className="section" id="comparison">
          <div className="section-head">
            <h2 className="section-title">{comparison?.title}</h2>
            <p className="section-body">{renderInline(comparison?.body ?? "")}</p>
          </div>
          {table && (
            <figure className="table-wrap">
              <table className="data-table">
                <caption>{table.caption}</caption>
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="visually-hidden">Feature</span>
                    </th>
                    {table.columns.map((c) => (
                      <th scope="col" key={c}>
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row, i) => (
                    <tr key={i}>
                      {table.columns.map((_, j) => {
                        const cell = row.cells[j] ?? "—";
                        return j === 0 ? (
                          <th scope="row" key={j}>
                            {cell}
                          </th>
                        ) : (
                          <td key={j}>{renderInline(cell)}</td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              {table.lastCheckedAt && (
                <figcaption className="table-note">
                  Checked <time dateTime={table.lastCheckedAt}>{table.lastCheckedAt}</time>
                </figcaption>
              )}
            </figure>
          )}
        </section>

        <section className="section faq-section" id="faq">
          <div className="section-head">
            <h2 className="section-title">{byId("faq")?.title}</h2>
            <p className="section-body">{byId("faq")?.body}</p>
          </div>
          {(content.faq ?? []).map((qa) => (
            <div className="faq" key={qa.question}>
              <h3>{qa.question}</h3>
              <p>{renderInline(qa.answer)}</p>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
