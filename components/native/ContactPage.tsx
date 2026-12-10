import Link from "next/link";
import { renderInline } from "../site/Sections";

import ContactForm from "@/components/ContactForm";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import type { NativeRouteProps } from "./registry";

// The contact page's job: a real, working way to reach the site. The form sits
// where the eye lands; the page's own copy explains what to send.
export default function ContactPage({ content }: NativeRouteProps) {
  const ctas = (content.ctas ?? []) as { label: string; href: string; primary?: boolean }[];

  return (
    <>
      <SiteHeader />
      <main id="main" className="contact-page">
        <div className="container contact-grid">
          <div className="contact-copy">
            <h1>{content.h1}</h1>
            <p className="lede">{renderInline(content.heroText)}</p>
            {(content.sections ?? []).map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                <p>{renderInline(section.body)}</p>
                {"items" in section && section.items?.length ? (
                  <div className="card-grid">
                    {section.items.map((item: { title: string; body: string }) => (
                      <div className="card" key={item.title}>
                        <h3>{item.title}</h3>
                        <p>{renderInline(item.body)}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            ))}
            {ctas.map((cta) => (
              <p key={cta.href} className="quiet-action">
                <Link href={cta.href}>{cta.label}</Link>
              </p>
            ))}
          </div>
          <div className="contact-panel">
            <ContactForm />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
