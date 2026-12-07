import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { CardsSection, Paragraphs, CopyInline, type Section } from "@/components/site/Sections";

// About: how the site works and who runs it, with the check one link away.

export default function AboutPage({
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
          </div>
        </section>

        <div className="container narrow-with-aside">
          <article className="article-col">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="page-section">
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
              </section>
            ))}
          </article>
          <aside className="aside-col" aria-label="On this page">
            <h2>On this page</h2>
            <ul>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
