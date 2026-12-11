"use client";

// The site's analytics loader. Shipsite keeps lib/site-config.json's
// analyticsTags current from the owner's settings, so the ids are read from
// the config at run time and never hard-coded here: an id change needs no
// code change. Renders nothing; on the production build only (the preview
// never carries analytics), one effect appends each vendor tag the config
// lists, with the vendor's bootstrap written as ordinary code. Every address
// in this file is one of the vendors' own tag endpoints — nothing else loads
// from here.
import { useEffect } from "react";
import { siteConfig } from "../lib/site-config";

type PlausibleTag = { src?: string; domain?: string };

type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: PlausibleTag;
};

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
};

function appendScript(attrs: Record<string, string>): void {
  const script = document.createElement("script");
  for (const [name, value] of Object.entries(attrs)) script.setAttribute(name, value);
  document.head.appendChild(script);
}

export default function AnalyticsTags() {
  useEffect(() => {
    // Preview builds (and any non-production compile) load no analytics tag.
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const w = window as AnalyticsWindow;
    const flag = w as Window & { __shipsiteAnalyticsLoaded?: boolean };
    if (flag.__shipsiteAnalyticsLoaded) return;
    flag.__shipsiteAnalyticsLoaded = true;
    const tags = siteConfig.analyticsTags as AnalyticsTags | undefined;
    if (!tags) return;

    // Google Analytics 4: the gtag bootstrap, then the loader for the config's id.
    if (tags.ga4) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () {
        w.dataLayer!.push(arguments);
      };
      w.gtag("js", new Date());
      w.gtag("config", tags.ga4);
      appendScript({ src: `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`, async: "true" });
    }

    // Microsoft Clarity: the clarity bootstrap, then the tag for the config's id.
    if (tags.clarity) {
      const bootstrap = function clarity(...args: unknown[]) {
        (bootstrap.q = bootstrap.q || []).push(args);
      } as ((...args: unknown[]) => void) & { q?: unknown[] };
      w.clarity = w.clarity || bootstrap;
      appendScript({ src: `https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`, async: "true" });
    }

    // Google Tag Manager: the dataLayer's gtm.start event, then the container loader.
    if (tags.gtm) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript({ src: `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`, async: "true" });
    }

    // Cloudflare Web Analytics: the beacon with its token attribute.
    if (tags.cloudflare) {
      appendScript({
        src: "https://static.cloudflareinsights.com/beacon.min.js",
        defer: "true",
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible: the config's own src and data-domain, never written here.
    if (tags.plausible?.src) {
      const attrs: Record<string, string> = { src: tags.plausible.src, defer: "true" };
      if (tags.plausible.domain) attrs["data-domain"] = tags.plausible.domain;
      appendScript(attrs);
    }
  }, []);
  return null;
}
