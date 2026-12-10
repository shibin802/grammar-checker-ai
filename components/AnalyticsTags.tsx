"use client";

// The owner's analytics tags (owner-accounts.md, "Analytics"), read from
// lib/site-config.json's `analyticsTags` so a later id change needs no code.
// Rendered on the production build only (NEXT_PUBLIC_BUILD_ENV=production),
// never on a preview: the component renders nothing here, and its effect
// appends each vendor's tag to document.head only when its key exists.
//
// Every URL written in this file belongs to one of the five analytics
// vendors named in the owner's analytics settings; no other address appears.
import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

function appendScript(src: string, attrs?: Record<string, string>) {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  if (attrs) {
    for (const [name, value] of Object.entries(attrs)) {
      script.setAttribute(name, value);
    }
  }
  document.head.appendChild(script);
}

export default function AnalyticsTags() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    // Google Analytics 4 — gtag bootstrap, then the loader script.
    if (tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${tags.ga4}`);
    }

    // Microsoft Clarity — the queue bootstrap, then the tag script.
    if (tags.clarity) {
      window.clarity =
        window.clarity ||
        function (...args: unknown[]) {
          (window.clarity!.q = window.clarity!.q || []).push(args);
        };
      appendScript(`https://www.clarity.ms/tag/${tags.clarity}`);
    }

    // Google Tag Manager — the dataLayer's gtm.start event, then the loader.
    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${tags.gtm}`);
    }

    // Cloudflare Web Analytics — the beacon script with its measurement id
    // attribute (the config's analyticsTags.cloudflare).
    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible — its script and domain, both from the config.
    if (tags.plausible?.src) {
      appendScript(tags.plausible.src, {
        ...(tags.plausible.domain ? { "data-domain": tags.plausible.domain } : {}),
      });
    }
  }, []);

  return null;
}
