import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import LegalPage from "@/components/site/LegalPage";

export default function RefundPolicyPage(props: {
  route: Route;
  content: PageContent;
  config: SiteConfig;
}) {
  return <LegalPage {...props} />;
}
