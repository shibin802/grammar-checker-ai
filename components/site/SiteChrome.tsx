"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SiteConfig } from "@/lib/site-config";
import { siteConfig } from "@/lib/site-config";
import { reportEvent, pageViewProps } from "@/lib/analytics";
import { uiStringsFor } from "@/lib/ui-strings";

// The site's shared chrome. Every page renders SiteHeader and SiteFooter;
// the platform paints nothing, so the look here is the site's look.
// SiteHeader reads the current path itself (usePathname) so aria-current
// never depends on the page passing it; the optional `route` prop, when a
// page passes one, wins over the pathname.

export function SiteHeader({
  config = siteConfig,
  currentPath,
}: {
  config?: SiteConfig;
  currentPath?: string;
}) {
  const s = uiStringsFor(config.language);
  const pathname = usePathname();
  const nav = config.nav ?? [];
  const current = currentPath ?? pathname ?? "";
  const isActive = (href: string) =>
    current === href || (href !== "/" && current.startsWith(href));
  const [open, setOpen] = useState(false);

  // One page_view per rendered page (owner-accounts.md, "Events"): the first
  // view of a tab or an external referrer counts as an entrance.
  const lastViewed = useRef<string | null>(null);
  useEffect(() => {
    if (lastViewed.current === current) return;
    lastViewed.current = current;
    reportEvent("page_view", pageViewProps());
  }, [current]);

  const navLinks = (className?: string) =>
    nav.map((item: { label: string; href: string }) => (
      <Link
        key={item.href}
        href={item.href}
        className={className}
        aria-current={isActive(item.href) ? "page" : undefined}
        onClick={() => setOpen(false)}
      >
        {item.label}
      </Link>
    ));

  return (
    <header className="site-header">
      <div className="container header-row">
        <Link href="/" className="brand" aria-label={s.homeLabel}>
          {config.brandLogo != null && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={config.brandLogo} alt="" width={28} height={28} />
          )}
          <span className="brand-name">Grammar Checker AI</span>
        </Link>
        <nav className="header-nav" aria-label="Main">
          {navLinks()}
        </nav>
        <div className="header-end">
          <a className="nav-cta" href="/#check">Check my text</a>
          <button
            type="button"
            className="header-menu-btn"
            aria-expanded={open}
            aria-label={open ? s.menuClose : s.menuOpen}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" />
          </button>
        </div>
      </div>
      {open && (
        <nav className="header-drawer" aria-label="Menu">
          {navLinks()}
          <a href="/#check" onClick={() => setOpen(false)}>Check my text</a>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter({ config = siteConfig }: { config?: SiteConfig }) {
  const s = uiStringsFor(config.language);
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        {(config.footerGroups ?? []).map((group) => (
          <div key={group.title} className="footer-group">
            <h2>{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="footer-note">
          <p>
            {config.footerNote}{" "}
            <a href="https://shipsite.ai" rel="noopener">{s.footerMadeWith}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
