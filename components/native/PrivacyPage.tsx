import { Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "@/lib/md-inline";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import privacyContent from "../../content/privacy.json";

// The privacy policy: the site's legal prose in the paper system — one
// comfortable reading column, every section in the copy's order.
type CopySection = { id: string; title: string; body: string };
type Copy = {
  h1: string;
  heroText: string;
  sections?: CopySection[];
  schema?: { dateModified?: string };
};

const copy = privacyContent as unknown as Copy;
const t = uiStringsFor(siteConfig.language);

export default function PrivacyPage() {
  const sections = copy.sections ?? [];
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <div className="ss-container page-hero">
          <h1>{copy.h1}</h1>
          <p className="page-lede">{copy.heroText}</p>
          {copy.schema?.dateModified ? (
            <p className="doc-updated">
              {formatMessage(t.legalUpdated, { date: copy.schema.dateModified })}
            </p>
          ) : null}
        </div>
        <div className="ss-container">
          <div className="doc-column">
            {sections.map((section) => (
              <Section key={section.id} id={section.id} title={section.title}>
                <p className="section-prose">{mdLinks(section.body)}</p>
              </Section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
