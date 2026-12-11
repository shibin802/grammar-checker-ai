// One loader pattern for every authored route: metadata from the route's own
// content, then the page itself through PageRenderer (which renders the route's
// component from the native registry inside the site's head).
import type { Metadata } from "next";
import type { ReactElement } from "react";
import { siteConfig, findRoute, isPreviewDeployment } from "@/lib/site-config";
import { loadPageContent } from "@/lib/content-loader";
import { PageRenderer } from "@/components/PageRenderer";

export function routeMetadata(path: string) {
  return async (): Promise<Metadata> => {
    const route = findRoute(path);
    if (!route) return {};
    const content = await loadPageContent(route.contentKey, route);
    return {
      title: content.title || route.title || content.h1,
      description: (content.description || route.description || content.heroText || content.h1).slice(0, 300),
      robots: isPreviewDeployment() ? { index: false, follow: false } : { index: route.index, follow: true },
    };
  };
}

export function routePage(path: string) {
  return async function RoutePage(): Promise<ReactElement> {
    const route = findRoute(path) ?? siteConfig.routes[0];
    const content = await loadPageContent(route.contentKey, route);
    return <PageRenderer route={route} content={content} config={siteConfig} />;
  };
}
