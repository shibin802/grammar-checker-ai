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
  const whatToWrite = sections.get("what-to-write-about");
  const cannotHelp = sections.get("what-we-cannot-help-with");
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <div className="ss-container page-hero">
          <h1>{copy.h1}</h1>
          <p className="page-lede">{copy.heroText}</p>
        </div>

        {/* The way to reach the site comes first: the working form beside the
            guidance lists — the form is the page's landing point. On a phone the
            guidance stacks under the form, submit in the thumb zone. */}
        <div className="ss-container contact-row">
          <div className="contact-form-col">
            <ContactForm t={t} />
          </div>
          <div className="contact-side">
            {whatToWrite ? (
              <Section id={whatToWrite.id} title={whatToWrite.title}>
                <p>{mdLinks(whatToWrite.body)}</p>
                <ul className="contact-list">
                  {(whatToWrite.items ?? []).map((item) => (
                    <li key={item.title}>
                      <h3>{item.title}</h3>
                      <p>{mdLinks(item.body)}</p>
                    </li>
                  ))}
                </ul>
              </Section>
            ) : null}
            {cannotHelp ? (
              <Section id={cannotHelp.id} title={cannotHelp.title}>
                <p>{mdLinks(cannotHelp.body)}</p>
              </Section>
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
