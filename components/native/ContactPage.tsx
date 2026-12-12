import type { ReactNode } from "react";
import { Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import ContactForm from "./ContactForm";
import { mdLinks } from "@/lib/md-inline";
import { uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import contactContent from "../../content/contact.json";

type Item = { title: string; body: string };
type CopySection = { id: string; title: string; body: string; items?: Item[] };
type ContactCopy = { h1: string; heroText: string; sections?: CopySection[] };

const copy = contactContent as unknown as ContactCopy;
const t = uiStringsFor(siteConfig.language);

export default function ContactPage() {
  const sections = new Map((copy.sections ?? []).map((section) => [section.id, section]));
  const whatToWrite = sections.get("what-to-write");
  const cannotHelp = sections.get("cannot-help");
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <div className="ss-container page-hero">
          <h1>{copy.h1}</h1>
          <p className="page-lede">{copy.heroText}</p>
        </div>

        {/* The way to reach the site comes first: the form is the page. */}
        <div className="ss-container contact-form-row">
          <ContactForm t={t} />
        </div>

        <div className="ss-container split-row split-even">
          <div className="split-main">
            {whatToWrite ? (
              <Section id={whatToWrite.id} title={whatToWrite.title}>
                <div className="section-prose">
                  <p>{mdLinks(whatToWrite.body)}</p>
                  <ul className="contact-list">
                    {(whatToWrite.items ?? []).map((item) => (
                      <li key={item.title}>
                        <h3>{item.title}</h3>
                        <p>{mdLinks(item.body)}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </Section>
            ) : null}
          </div>
          <div className="split-main">
            {cannotHelp ? (
              <Section id={cannotHelp.id} title={cannotHelp.title}>
                <div className="section-prose">
                  <p>{mdLinks(cannotHelp.body)}</p>
                </div>
              </Section>
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
