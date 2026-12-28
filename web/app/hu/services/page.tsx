import { ServicesPage } from "@/components/site/ServicesPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("hu", "services");

export default function Page() {
  return <ServicesPage language="hu" />;
}
