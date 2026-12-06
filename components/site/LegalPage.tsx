import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { Paragraphs, CopyInline, type Section } from "@/components/site/Sections";

// Shared composition for the four legal pages: hero, prose sections, ctas.

export default function LegalPage({
  route,
  content,
  config,
}: {
  route: Route;
  content: PageContent;
  config: SiteConfig;
}) {
  const sections = (content.sections ?? []) as unknown as Section[];
  const ctas = content.ctas ?? [];
  const schema = (content as { schema?: { dateModified?: string } }).schema;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <section className="hero-band">
          <div className="container">
            <h1>{content.h1}</h1>
            <p className="lead"><CopyInline text={content.heroText ?? ""} /></p>
            {schema?.dateModified !== undefined && (
              <p className="table-note">
                Last updated <time dateTime={schema.dateModified}>{schema.dateModified}</time>.
              </p>
            )}
            {ctas.length > 0 && (
              <div className="cta-row">
                {ctas.map((cta) => (
                  <Link
                    key={cta.href}
                    className={cta.primary ? "btn btn-primary" : "btn btn-secondary"}
                    href={cta.href}
                  >
                    {cta.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="container legal-col">
          {sections.map((section) => (
            <article key={section.id} id={section.id} className="page-section">
              <h2>{section.title}</h2>
              <div className="prose">
                <Paragraphs body={section.body ?? ""} />
              </div>
              {section.items !== undefined && (
                <div className="card-grid">
                  {section.items.map((item, i) => (
                    <div key={i} className="card">
                      <h3>{item.title}</h3>
                    <p><CopyInline text={item.body} /></p>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
