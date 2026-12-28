import { HomePage } from "@/components/home/HomePage";
import { getHome } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("hu", "home");

export default async function Page() {
  return <HomePage content={await getHome("hu")} />;
}
