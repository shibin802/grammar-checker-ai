// Renders a page's approved sections array in order, mapping each section's
// shape (prose, items, steps) onto the site's components. The owner reorders
// sections from the Studio, so pages never place them by id.

import Link from "next/link";

// The site's own copy renderer: turns each [label](href) in approved copy into
// a link and **bold** into <strong>, so frozen copy never shows raw brackets.
export function CopyInline({ text }: { text: string }) {
  const nodes: React.ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    if (m[1] !== undefined) {
      nodes.push(<strong key={key++}>{m[1]}</strong>);
    } else {
      const href = m[3] as string;
      nodes.push(
        /^https?:|^mailto:|^tel:/.test(href) ? (
          <a key={key++} href={href}>{m[2]}</a>
        ) : (
          <Link key={key++} href={href}>{m[2]}</Link>
        )
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

export type SectionItem = { title?: string; body: string };
export type Section = {
  id: string;
  title: string;
  body?: string;
  items?: SectionItem[];
  steps?: Array<{ title?: string; body: string }>;
  table?: { headers: string[]; rows: string[][] };
};

export function Paragraphs({ body }: { body: string }) {
  return (
    <>
      {(body ?? "").split(/\n\n+/).map((para, i) => (
        <p key={i}><CopyInline text={para} /></p>
      ))}
    </>
  );
}

export function ProseSection({ section }: { section: Section }) {
  return (
    <section id={section.id} className="page-section">
      <h2>{section.title}</h2>
      <div className="prose">
        <Paragraphs body={section.body ?? ""} />
      </div>
    </section>
  );
}

export function CardsSection({ section, muted = false }: { section: Section; muted?: boolean }) {
  return (
    <section id={section.id} className="page-section">
      <h2>{section.title}</h2>
      {(section.body ?? "") !== "" && (
        <div className="prose lead-block"><Paragraphs body={section.body ?? ""} /></div>
      )}
      <div className="card-grid">
        {(section.items ?? []).map((item, i) => (
          <div key={i} className={muted ? "card-muted" : "card"}>
            {item.title !== undefined && <h3>{item.title}</h3>}
            <p><CopyInline text={item.body} /></p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function StepsSection({ section }: { section: Section }) {
  return (
    <section id={section.id} className="page-section">
      <h2>{section.title}</h2>
      {(section.body ?? "") !== "" && (
        <div className="prose lead-block"><Paragraphs body={section.body ?? ""} /></div>
      )}
      <ol className="steps-row">
        {(section.steps ?? []).map((step, i) => (
          <li key={i}>
            <span className="step-num" aria-hidden="true">{i + 1}</span>
            <div>
              {step.title !== undefined && <h3>{step.title}</h3>}
              <p><CopyInline text={step.body} /></p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function FaqList({ faq }: { faq: Array<{ question: string; answer: string }> }) {
  if (faq.length === 0) return null;
  return (
    <div className="container">
      <section id="faq" className="page-section">
        <h2>Frequently asked questions</h2>
        <div className="faq-list">
          {faq.map((f) => (
            <details key={f.question} className="faq-item">
              <summary>{f.question}</summary>
              <p><CopyInline text={f.answer} /></p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
