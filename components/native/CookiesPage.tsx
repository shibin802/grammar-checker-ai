import LegalPage from "../site/LegalPage";
import type { NativeRouteProps } from "./registry";

export default function CookiesPage({ content }: NativeRouteProps) {
  return <LegalPage content={content} />;
}
