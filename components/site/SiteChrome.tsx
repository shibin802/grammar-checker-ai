"use client";

import { usePathname } from "next/navigation";
import { Footer, Header } from "@/components/Layout";
import { siteConfig, type SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

// The site's chrome. Every page renders SiteHeader and SiteFooter, so the
// skip link and the events runtime come with them. The header row is the
// config's nav (the kit drops the home link — the brand is the way home)
// with About beside it, as the design drew it; the footer carries every
// top-level page in the config's groups. The header takes the site's
// config as a prop (defaulting to the site's own) and marks the current
// page from the router, not from each page passing its path.
export function SiteHeader({
  config = siteConfig,
  currentPath,
}: {
  config: SiteConfig;
  currentPath?: string;
}) {
  const pathname = usePathname();
  const path = currentPath ?? pathname ?? "/";
  const t = uiStringsFor(config.language);
  const nav = [...config.nav];
  const about = config.routes.find((route) => route.path === "/about/");
  if (about && !nav.some((item) => item.href === about.path)) {
    nav.push({ label: about.navLabel, href: about.path });
  }
  return (
    <>
      <a className="ss-skip" href="#ss-main">{t.skipToContent}</a>
      <Header
        brand={
          <a className="ss-brand" href="/">
            {config.brandLogo ? (
              <img src={config.brandLogo} alt="" className="brand-logo" width={34} height={34} />
            ) : null}
            <span>{config.brandName}</span>
          </a>
        }
        links={nav.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="ss-header-link"
            aria-current={path === item.href ? "page" : undefined}
          >
            {item.label}
          </a>
        ))}
        menuLabel={t.menu}
      />
    </>
  );
}

export function SiteFooter({ config = siteConfig }: { config?: SiteConfig }) {
  return (
    <Footer smallprint={config.footerNote}>
      {/* Footer already lays its children out in the kit's ss-footer-columns
          grid — the groups are its direct children, not wrapped again. */}
      {(config.footerGroups ?? []).map((group) => (
        <nav key={group.title} className="ss-footer-group" aria-label={group.title}>
          <p className="ss-footer-title">{group.title}</p>
          <ul className="ss-footer-list">
            {group.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </Footer>
  );
}
