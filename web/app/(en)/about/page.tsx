import { AboutPage } from "@/components/site/AboutPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("en", "about");

export default function Page() {
  return <AboutPage language="en" />;
}
