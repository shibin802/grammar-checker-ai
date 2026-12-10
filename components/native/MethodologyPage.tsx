import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import type { ItemSection, StepSection, TableSection } from "../../lib/content";
import { renderInline } from "../site/Sections";

export default function MethodologyPage({ content }: NativeRouteProps) {
  const byId = (id: string) =>
    content.sections.find((s) => s.id === id);
  const pipeline = byId("pipeline") as StepSection | undefined;
  const ai = byId("ai-disclaimer") as ItemSection | undefined;
  const data = byId("data-handling") as ItemSection | undefined;
  const coverage = byId("coverage") as TableSection | undefined;
  const table = coverage?.table;

  return (
    <>
      <SiteHeader />
      <main className="container">
        <section className="page-head">
          <h1>{content.h1}</h1>
          <p className="lede">{renderInline(content.heroText)}</p>
          {content.ctas?.length ? (
            <div className="cta-row">
              {content.ctas.map((cta) => (
                <a
                  key={cta.label}
                  className={cta.primary ? "btn-primary" : "btn-secondary"}
                  href={cta.href}
                >
                  {cta.label}
                </a>
              ))}
            </div>
          ) : null}
        </section>

        {pipeline && (
          <section className="section" id="pipeline">
            <div className="section-head">
              <h2 className="section-title">{pipeline.title}</h2>
              {pipeline.body ? <p className="section-body">{renderInline(pipeline.body)}</p> : null}
            </div>
            <ol className="steps-list">
              {(pipeline.steps ?? []).map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{renderInline(step.body)}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {ai && (
          <section className="section" id="ai-disclaimer">
            <div className="section-head">
              <h2 className="section-title">{ai.title}</h2>
              {ai.body ? <p className="section-body">{renderInline(ai.body)}</p> : null}
            </div>
            <div className="card-grid cols-3">
              {(ai.items ?? []).map((item) => (
                <div className="card" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{renderInline(item.body)}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {data && (
          <section className="section" id="data-handling">
            <div className="section-head">
              <h2 className="section-title">{data.title}</h2>
              {data.body ? <p className="section-body">{renderInline(data.body)}</p> : null}
            </div>
            <ul className="point-list">
              {(data.items ?? []).map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong>
                  <p>{renderInline(item.body)}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {table && (
          <section className="section" id="coverage">
            <div className="section-head">
              <h2 className="section-title">{coverage?.title}</h2>
              {coverage?.body ? (
                <p className="section-body">{renderInline(coverage.body)}</p>
              ) : null}
            </div>
            <figure className="table-wrap">
              <table className="data-table">
                <caption>{table.caption}</caption>
                <thead>
                  <tr>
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
                      {row.cells.map((cell, j) =>
                        j === 0 ? (
                          <th scope="row" key={j}>
                            {cell}
                          </th>
                        ) : (
                          <td key={j}>{cell}</td>
                        ),
                      )}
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
          </section>
        )}

        {(content.faq ?? []).length > 0 && (
          <section className="section faq-section" id="faq">
            <div className="section-head">
              <h2 className="section-title">Questions about the checker</h2>
            </div>
            {(content.faq ?? []).map((qa) => (
              <div className="faq" key={qa.question}>
                <h3>{qa.question}</h3>
                <p>{renderInline(qa.answer)}</p>
              </div>
            ))}
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
