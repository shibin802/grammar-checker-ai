import LegalPage from "../site/LegalPage";
import type { NativeRouteProps } from "./registry";

export default function PrivacyPage({ content }: NativeRouteProps) {
  return <LegalPage content={content} />;
}
