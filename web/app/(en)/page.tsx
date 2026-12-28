import { HomePage } from "@/components/home/HomePage";
import { getHome } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("en", "home");

export default async function Page() {
  return <HomePage content={await getHome("en")} />;
}
