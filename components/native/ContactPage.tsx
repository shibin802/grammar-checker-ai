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

        {/* Reading sections sit straight on the lines: the kit caps a [data-reading]
            section's container at the 80ch measure and centres it, so no split
            grid is needed and no column is left empty (QA A13/A14). */}
        {whatToWrite ? (
          <Section id={whatToWrite.id} title={whatToWrite.title}>
            <p>{mdLinks(whatToWrite.body)}</p>
            {/* Same card grid as every long item list (QA A21): the reading
                measure is one column here, but each item is its own card with
                a bold lead and a muted body, not a wall of bold-lead lines. */}
            <ul className="item-list">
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
      </main>
      <SiteFooter />
    </>
  );
}
