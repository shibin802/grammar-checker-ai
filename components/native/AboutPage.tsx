import type { ReactNode } from "react";
import { Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "@/lib/md-inline";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import aboutContent from "../../content/about.json";

type CopySection = { id: string; title: string; body: string };
type AboutCopy = { h1: string; heroText: string; sections?: CopySection[] };

const copy = aboutContent as unknown as AboutCopy;
const t = uiStringsFor(siteConfig.language);
// The design's brief sets one attributed photograph of the one-person home
// workspace beside the title — the picture that says a real person maintains
// this site, and that the check runs on the visitor's own device.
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

// The approved drawing: a title hero beside the local-device photograph, then
// one row — the method, the deliberate omissions and who runs it in the main
// column, "who it is for" as the page's aside.
export default function AboutPage() {
  const sections = new Map((copy.sections ?? []).map((section) => [section.id, section]));
  const pick = (id: string) => sections.get(id);
  const forWho = pick("who-its-for");
  const made = pick("how-a-result-is-made");
  const notDo = pick("what-it-does-not-do");
  const runs = pick("who-runs-it");
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="ss-main">
        <div className="ss-container page-hero about-hero">
          <div className="about-hero-copy">
            <h1>{copy.h1}</h1>
            <p className="page-lede">{copy.heroText}</p>
          </div>
          <figure className="ss-figure about-hero-figure">
            <img
              src="/images/about-local-device.png"
              alt="A closed laptop on a dark wooden table in a dim home room, with two chairs and a bright window behind it — the one-person workspace where the site is built."
              loading="lazy"
            />
            <figcaption>
              {formatMessage(t.figureCredit, { credit: PHOTO_CREDIT, source: t.figureSource })}
            </figcaption>
          </figure>
        </div>

        <div className="ss-container split-row about-row">
          <div className="split-main">
            {made ? <Prose id={made.id} title={made.title} body={made.body} /> : null}
            {notDo ? <Prose id={notDo.id} title={notDo.title} body={notDo.body} /> : null}
            {runs ? <Prose id={runs.id} title={runs.title} body={runs.body} /> : null}
          </div>
          <aside className="split-aside about-aside">
            {forWho ? (
              <section id="who-its-for" className="about-aside-card">
                <h2>{forWho.title}</h2>
                <p>{mdLinks(forWho.body)}</p>
              </section>
            ) : null}
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
