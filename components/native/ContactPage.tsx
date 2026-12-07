import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { CardsSection, Paragraphs, CopyInline, type Section } from "@/components/site/Sections";
import ContactForm from "@/components/native/ContactForm";

// Contact: the form where the eye lands, what to send beside it.

export default function ContactPage({
  route,
  content,
  config,
}: {
  route: Route;
  content: PageContent;
  config: SiteConfig;
}) {
  const sections = (content.sections ?? []) as unknown as Section[];
  const formSection = sections.find((sec) => sec.id === "form");
  const others = sections.filter((sec) => sec.id !== "form");

  return (
    <>
      <a className="skip-link" href="#form">
        Skip to the contact form
      </a>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <section className="hero-band">
          <div className="container">
            <h1>{content.h1}</h1>
            <p className="lead"><CopyInline text={content.heroText ?? ""} /></p>
          </div>
        </section>

        <div className="container narrow-with-aside">
          <aside className="aside-col contact-aside" aria-label="Message form" id="form">
            <h2>{formSection?.title ?? "Send a message"}</h2>
            {formSection?.body !== undefined && formSection.body !== "" && (
              <div className="prose">
                <Paragraphs body={formSection.body} />
              </div>
            )}
            <ContactForm />
            <p className="aside-link">
              Prefer to try it first? <Link href="/#start-checking">Run a free check</Link>.
            </p>
          </aside>
          <article className="article-col">
            {others.map((section) => (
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
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
