import { HomePage } from "@/components/home/HomePage";
import { homeEn } from "@/content/home";
import { getHomeContent } from "@/lib/content";

export default async function Page() {
  const { members, items } = await getHomeContent();
  return <HomePage content={{ ...homeEn, team: { ...homeEn.team, members }, faq: { ...homeEn.faq, items } }} />;
}
