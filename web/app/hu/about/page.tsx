import { AboutPage } from "@/components/site/AboutPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("hu", "about");

export default function Page() {
  return <AboutPage language="hu" />;
}
