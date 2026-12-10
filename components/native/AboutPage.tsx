import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { renderInline } from "../site/Sections";

export default function AboutPage({ content }: NativeRouteProps) {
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

        {content.sections.map((section) => (
          <section className="section" id={section.id} key={section.id}>
            <div className="section-head">
              <h2 className="section-title">{section.title}</h2>
              {section.body ? (
                <p className="section-body">{renderInline(section.body)}</p>
              ) : null}
            </div>
            {section.image && (
              <figure className="section-figure">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={section.image.src} alt={section.image.alt} loading="lazy" />
                <figcaption>
                  {section.image.caption}
                  {section.image.credit ? (
                    <>
                      {" "}
                      (
                      <a href={section.image.sourceUrl} target="_blank" rel="noopener noreferrer">
                        {section.image.credit}
                      </a>
                      )
                    </>
                  ) : null}
                </figcaption>
              </figure>
            )}
          </section>
        ))}

        {(content.faq ?? []).length > 0 && (
          <section className="section faq-section" id="faq">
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
