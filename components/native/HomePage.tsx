import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import GrammarChecker from "@/components/native/GrammarChecker";
import { uiStringsFor } from "@/lib/ui-strings";
import {
  CardsSection,
  FaqList,
  StepsSection,
  CopyInline,
  type Section,
} from "@/components/site/Sections";

export default function HomePage({ route, content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const s = uiStringsFor("en");
  const sections = (content.sections ?? []) as unknown as Section[];
  const byId = new Map(sections.map((sec) => [sec.id, sec]));

  return (
    <>
      <a className="skip-link" href="#start-checking">Skip to the checker</a>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <section className="hero-band">
          <div className="container">
            <h1>{content.h1}</h1>
            <p className="lead"><CopyInline text={content.heroText ?? ""} /></p>
          </div>
        </section>

        <section className="container" id="start-checking">
          <GrammarChecker />
          <p className="rules-updated">
            {s.rulesUpdated}{" "}
            <time dateTime="2026-12-06">December 6, 2026</time>
          </p>
        </section>

        {byId.get("how-it-works") !== undefined && (
          <div className="container">
            <StepsSection section={byId.get("how-it-works") as Section} />
            <figure className="media-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/typing-hands-laptop.png" alt="Hands typing on a laptop keyboard" loading="lazy" />
            </figure>
          </div>
        )}

        <div className="container">
          <div className="split">
            {byId.get("what-it-catches") !== undefined && (
              <CardsSection section={byId.get("what-it-catches") as Section} />
            )}
            {byId.get("on-your-device") !== undefined && (
              <section id="on-your-device" className="page-section">
                <h2>{(byId.get("on-your-device") as Section).title}</h2>
                <div className="prose">
                  {(byId.get("on-your-device") as Section).items?.map((item, i) => (
                    <p key={i}><strong>{item.title}</strong> <CopyInline text={item.body} /></p>
                  ))}
                </div>
                <figure className="media-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/private-laptop-desk.png" alt="A quiet home desk with a laptop" loading="lazy" />
                  <figcaption>The check runs on this desk, not on ours.</figcaption>
                </figure>
              </section>
            )}
          </div>
        </div>

        <div className="container">
          <div className="split">
            {byId.get("limitations") !== undefined && (
              <CardsSection section={byId.get("limitations") as Section} muted />
            )}
            <figure className="media-card tall">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/writer-desk-notes.png" alt="A writer at a desk reading a paper draft covered in red pen corrections" loading="lazy" />
            </figure>
          </div>
        </div>

        {byId.get("who-it-for") !== undefined && (
          <div className="container">
            <CardsSection section={byId.get("who-it-for") as Section} />
            <figure className="media-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/library-study-essay.png" alt="A student working on an essay at a library desk" loading="lazy" />
            </figure>
          </div>
        )}

        <FaqList faq={(content.faq ?? []) as Array<{ question: string; answer: string }>} />

        <div className="container">
          <section className="page-section">
            <div className="closing">
              <h2>{s.closingTitle}</h2>
              <p className="prose"><CopyInline text={s.closingBody} /></p>
              <Link className="btn btn-primary" href="#start-checking">{s.closingCta}</Link>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
