import type { ReactNode } from "react";

/** Render the copy's [label](href) links as anchors; everything else stays text.
 *  Page bodies are plain strings in content/*.json; only this link form is
 *  markup, and every internal href it names must render as a real link. */
export function mdLinks(text: string): ReactNode[] {
  return text
    .split(/(\[[^\]]+\]\([^)\s]+\))/g)
    .map((part, index) => {
      const match = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (match) {
        return (
          <a key={index} href={match[2]}>
            {match[1]}
          </a>
        );
      }
      return part as string | ReactNode;
    })
    .filter((node) => node !== "") as ReactNode[];
}
