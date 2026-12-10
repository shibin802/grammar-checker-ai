import LegalPage from "../site/LegalPage";
import type { NativeRouteProps } from "./registry";

export default function RefundPolicyPage({ content }: NativeRouteProps) {
  return <LegalPage content={content} />;
}
