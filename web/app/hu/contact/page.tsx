import { ContactPage } from "@/components/site/ContactPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("hu", "contact");

export default function Page() {
  return <ContactPage language="hu" />;
}
