import { PrivacyPage } from "@/components/site/PrivacyPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("en", "privacy");

export default function Page() {
  return <PrivacyPage language="en" />;
}
