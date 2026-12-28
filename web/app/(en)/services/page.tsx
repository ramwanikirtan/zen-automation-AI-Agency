import { ServicesPage } from "@/components/site/ServicesPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("en", "services");

export default function Page() {
  return <ServicesPage language="en" />;
}
