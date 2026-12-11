import type { ReactNode } from "react";
import { Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "@/lib/md-inline";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import aboutContent from "../../content/about.json";

type Item = { title: string; body: string };
type CopySection = { id: string; title: string; body: string; items?: Item[] };
type Cta = { label: string; href: string; primary?: boolean };
type AboutCopy = { h1: string; heroText: string; ctas?: Cta[]; sections?: CopySection[] };

const copy = aboutContent as unknown as AboutCopy;
const t = uiStringsFor(siteConfig.language);
// The design's brief puts one attributed photograph of the one-person home
// workspace beside the who-runs-it section — the picture that says a real
// person maintains this site.
const PHOTO_CREDIT = "Pexels";

function Prose({ id, title, body }: { id: string; title: string; body: string }): ReactNode {
  return (
    <Section id={id} title={title} className="prose-row">
      <div className="section-prose">
        <p>{mdLinks(body)}</p>
      </div>
    </Section>
  );
}

export default function AboutPage() {
  const sections = new Map((copy.sections ?? []).map((section) => [section.id, section]));
  const cta = copy.ctas?.[0];
  const workspace = sections.get("who-runs-it");
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <div className="ss-container page-hero">
          <h1>{copy.h1}</h1>
          <p className="page-lede">{copy.heroText}</p>
          {cta ? (
            <p className="hero-cta">
              <a className="ss-primary" href={cta.href}>
                {cta.label}
              </a>
            </p>
          ) : null}
        </div>

        {sections.has("what-this-is") ? (
          <Prose id="what-this-is" title={sections.get("what-this-is")!.title} body={sections.get("what-this-is")!.body} />
        ) : null}
        {sections.has("how-a-check-works") ? (
          <Prose id="how-a-check-works" title={sections.get("how-a-check-works")!.title} body={sections.get("how-a-check-works")!.body} />
        ) : null}

        <div className="ss-container split-row">
          <div className="split-main">
            {sections.has("limits-that-follow") ? (
              <Prose id="limits-that-follow" title={sections.get("limits-that-follow")!.title} body={sections.get("limits-that-follow")!.body} />
            ) : null}
            {sections.has("not-do") ? (
              <Prose id="not-do" title={sections.get("not-do")!.title} body={sections.get("not-do")!.body} />
            ) : null}
          </div>
          <aside className="split-aside">
            <figure className="ss-figure">
              <img src="/images/about-local-device.png" alt="A closed laptop on a dark wooden table in a dim home room, with two chairs and a bright window behind it — the one-person workspace where the site is built." loading="lazy" />
              <figcaption>{formatMessage(t.figureCredit, { credit: PHOTO_CREDIT, source: t.figureSource })}</figcaption>
            </figure>
          </aside>
        </div>

        {workspace ? (
          <div className="ss-container">
            <Prose id={workspace.id} title={workspace.title} body={workspace.body} />
          </div>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
