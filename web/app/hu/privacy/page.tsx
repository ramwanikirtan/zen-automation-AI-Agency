import { PrivacyPage } from "@/components/site/PrivacyPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("hu", "privacy");

export default function Page() {
  return <PrivacyPage language="hu" />;
}
