import { Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "@/lib/md-inline";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import refundPolicyContent from "../../content/refund-policy.json";

// The refund policy: the legal-prose column; the refund walkthrough a buyer
// follows lives on /refund/, linked from here through the footer's
// Refunds & Cancellations entry.
type CopySection = { id: string; title: string; body: string };
type Copy = {
  h1: string;
  heroText: string;
  sections?: CopySection[];
  schema?: { dateModified?: string };
};

const copy = refundPolicyContent as unknown as Copy;
const t = uiStringsFor(siteConfig.language);

export default function RefundPolicyPage() {
  const sections = copy.sections ?? [];
  return (
    <>
      <SiteHeader path="/refund-policy/" />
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
