import { Footer, Header } from "@/components/Layout";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

// The site's chrome. Every page renders SiteHeader and SiteFooter, so the
// skip link and the events runtime come with them. The header row is the
// config's nav (the kit drops the home link — the brand is the way home)
// with About beside it, as the design drew it; the footer carries every
// top-level page in the config's three groups.
export function SiteHeader({ path }: { path: string }) {
  const t = uiStringsFor(siteConfig.language);
  const nav = [...siteConfig.nav];
  const about = siteConfig.routes.find((route) => route.path === "/about/");
  if (about && !nav.some((item) => item.href === about.path)) {
    nav.push({ label: about.navLabel, href: about.path });
  }
  return (
    <>
      <a className="ss-skip" href="#ss-main">{t.skipToContent}</a>
      <Header
        brand={
          <a className="ss-brand" href="/">
            <img src={siteConfig.brandLogo ?? undefined} alt="" width={34} height={34} />
            <span>{siteConfig.brandName}</span>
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

export function SiteFooter() {
  return (
    <Footer smallprint={siteConfig.footerNote}>
      {/* Footer already lays its children out in the kit's ss-footer-columns
          grid — the groups are its direct children, not wrapped again. */}
      {(siteConfig.footerGroups ?? []).map((group) => (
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
