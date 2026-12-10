import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import GrammarChecker from "../GrammarChecker";
import type { ItemSection, StepSection } from "../../lib/content";
import { renderInline } from "../site/Sections";

export default function HomePage({ content }: NativeRouteProps) {
  const byId = (id: string) => content.sections.find((s) => s.id === id);

  return (
    <>
      <SiteHeader />
      <main className="container">
        <section className="hero">
          <h1>{content.h1}</h1>
          <p className="lede">
            Paste your text below and get instant corrections for spelling, punctuation
            and wordy or unclear sentences — free, with no sign-up.
          </p>
          <p className="privacy-line">
            The free check runs entirely in your browser. Nothing is uploaded.
          </p>
        </section>

        <section className="tool-section" id="check" aria-label="Grammar checker">
          <GrammarChecker />
        </section>

        <section className="section" id="what-you-get">
          <div className="section-head">
            <h2 className="section-title">{byId("what-you-get")?.title}</h2>
            <p className="section-body">{renderInline(byId("what-you-get")?.body ?? "")}</p>
          </div>
          <div className="card-grid">
            {((byId("what-you-get") as ItemSection | undefined)?.items ?? []).map(
              (item) => (
                <div className="card" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{renderInline(item.body)}</p>
                </div>
              ),
            )}
          </div>
        </section>

        <section className="section" id="who-its-for">
          <div className="section-head">
            <h2 className="section-title">{byId("who-its-for")?.title}</h2>
            <p className="section-body">{renderInline(byId("who-its-for")?.body ?? "")}</p>
          </div>
          <div className="card-grid cols-3">
            {((byId("who-its-for") as ItemSection | undefined)?.items ?? []).map(
              (item) => (
                <div className="card" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{renderInline(item.body)}</p>
                </div>
              ),
            )}
          </div>
        </section>

        <section className="section" id="how-it-works">
          <div className="section-head">
            <h2 className="section-title">{byId("how-it-works")?.title}</h2>
            <p className="section-body">{renderInline(byId("how-it-works")?.body ?? "")}</p>
          </div>
          <div className="steps-grid cols-3">
            {((byId("how-it-works") as StepSection | undefined)?.steps ?? []).map(
              (step, i) => (
                <div className="step" key={step.title}>
                  <span className="step-num">{i + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{renderInline(step.body)}</p>
                </div>
              ),
            )}
          </div>
        </section>

        <section className="section" id="limitations">
          <div className="section-head">
            <h2 className="section-title">{byId("limitations")?.title}</h2>
            <p className="section-body">{renderInline(byId("limitations")?.body ?? "")}</p>
          </div>
          <div className="limits-list">
            {((byId("limitations") as ItemSection | undefined)?.items ?? []).map(
              (item) => (
                <div className="limit-row" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{renderInline(item.body)}</p>
                </div>
              ),
            )}
          </div>
        </section>

        <section className="section faq-section" id="faq">
          <h2 className="section-title">Questions people ask</h2>
          {(content.faq ?? []).map((qa) => (
            <div className="faq" key={qa.question}>
              <h3>{qa.question}</h3>
              <p>{renderInline(qa.answer)}</p>
            </div>
          ))}
        </section>

        <section className="section closing" id="start-now">
          <div className="closing-box">
            <h2 className="section-title">{byId("start-now")?.title}</h2>
            <p className="section-body">{renderInline(byId("start-now")?.body ?? "")}</p>
            <a className="btn-primary closing-btn" href="#check">
              Paste your text to check it
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
