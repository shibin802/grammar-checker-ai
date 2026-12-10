// Shared legal-page renderer: one component, four thin pages (privacy, terms,
// cookies, refund-policy). Each page's approved copy arrives as `content`
// with its sections in order; the renderer maps over them.
import Link from "next/link";

import { SiteHeader, SiteFooter } from "./SiteChrome";
import type { PageContent } from "@/lib/content";

// Render the approved body's inline markdown links ([text](/href)) as real
// anchors, and plain paragraphs as paragraphs.
function bodyParagraphs(body: string) {
  return body.split(/\n{2,}/).map((para, i) => (
    <p key={i}>
      {para.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, j) => {
        const match = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (match) {
          return (
            <Link key={j} href={match[2]}>
              {match[1]}
            </Link>
          );
        }
        return part;
      })}
    </p>
  ));
}

export default function LegalPage({ content }: { content: PageContent }) {
  const sections = (content.sections ?? []) as { id: string; title: string; body: string }[];
  const ctas = (content.ctas ?? []) as { label: string; href: string; primary?: boolean }[];

  return (
    <>
      <SiteHeader />
      <main id="main" className="legal-page">
        <div className="container legal-container">
          <h1>{content.h1}</h1>
          <p className="legal-lede">{content.heroText}</p>
          {sections.map((section) => (
            <section key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              {bodyParagraphs(section.body)}
            </section>
          ))}
          {ctas.length > 0 && (
            <div className="legal-ctas">
              {ctas.map((cta) => (
                <Link
                  key={cta.href}
                  href={cta.href}
                  className={cta.primary ? "btn btn-primary" : "btn btn-secondary"}
                >
                  {cta.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
