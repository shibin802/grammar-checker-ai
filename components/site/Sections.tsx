// Shared section renderers for content pages. Each section comes from
// content.<key>.sections in array order; the owner reorders them from the
// Studio without touching code.
import type { ReactNode } from "react";
import type { PageSection } from "@/lib/content";

/** Render the approved copy's inline markdown links ([text](/href)) as real anchors. */
export function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const external = /^https?:/.test(m[2]);
    parts.push(
      <a key={key++} href={m[2]} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  // Split on ~~strike~~ and render as <s> in each plain part (segments and tail).
  const strikeSplit = (s: string): ReactNode[] => {
    const segs = s.split(/~~([^~]+)~~/);
    if (segs.length === 1) return [s];
    return segs.map((seg, j) => (j % 2 === 1 ? <s key={key++}>{seg}</s> : seg));
  };
  const out: ReactNode[] = [];
  for (const part of parts) {
    if (typeof part === "string") out.push(...strikeSplit(part));
    else out.push(part);
  }
  if (last < text.length) out.push(...strikeSplit(text.slice(last)));
  return out;
}

export function ProseSection({ section, headingLevel = "h2" }: { section: PageSection; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <section className="prose-section" aria-labelledby={`sec-${section.id}`}>
      <Heading id={`sec-${section.id}`}>{section.title}</Heading>
      {section.body ? <p>{renderInline(section.body)}</p> : null}
      {section.image && (
        <figure className="prose-figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={section.image.src} alt={section.image.alt} loading="lazy" />
          <figcaption>{section.image.alt} — {section.image.credit}</figcaption>
        </figure>
      )}
      {section.items && section.items.length > 0 && (
        <ul className="prose-list">
          {section.items.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <p>{renderInline(item.body)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function CardsSection({ section, headingLevel = "h2" }: { section: PageSection; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <section className="cards-section" aria-labelledby={`sec-${section.id}`}>
      <Heading id={`sec-${section.id}`}>{section.title}</Heading>
      {section.body ? <p>{renderInline(section.body)}</p> : null}
      {section.items && section.items.length > 0 && (
        <div className="cards-grid">
          {section.items.map((item) => (
            <div key={item.title} className="info-card">
              <h3>{item.title}</h3>
              <p>{renderInline(item.body)}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function StepsSection({ section, headingLevel = "h2" }: { section: PageSection; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <section className="steps-section" aria-labelledby={`sec-${section.id}`}>
      <Heading id={`sec-${section.id}`}>{section.title}</Heading>
      {section.body ? <p>{renderInline(section.body)}</p> : null}
      {section.steps && section.steps.length > 0 && (
        <ol className="steps-list">
          {section.steps.map((step, i) => (
            <li key={step.title}>
              <span className="step-number" aria-hidden="true">{i + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{renderInline(step.body)}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function SectionRenderer({ section, headingLevel }: { section: PageSection; headingLevel?: "h2" | "h3" }) {
  if (section.steps && section.steps.length > 0) return <StepsSection section={section} headingLevel={headingLevel} />;
  if (section.items && section.items.length > 0) return <CardsSection section={section} headingLevel={headingLevel} />;
  return <ProseSection section={section} headingLevel={headingLevel} />;
}
