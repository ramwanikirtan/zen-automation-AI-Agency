import type { ReactNode } from "react";
import { homeEn } from "@/content/home";
import { homeHu } from "@/content/home.hu";
import { path, site, type Language, type PageKey } from "@/content/site";
import { Footer } from "@/components/home/Footer";
import { Nav } from "@/components/home/Nav";

/** The frame of every page except the home page: menu, content and footer. */
export function SitePage({ language, page, children }: { language: Language; page: PageKey | "missing"; children: ReactNode }) {
  const { brand, skip, nav, footer } = language === "hu" ? homeHu : homeEn;
  const home = path(language, "home");
  const services = { href: path(language, "services"), label: site.services[language] };
  const process = { href: `${home}#process`, label: site.process[language] };
  const contact = { href: path(language, "contact"), label: site.contact[language] };
  const links = [
    { href: `${home}#morning`, label: site.howItHelps[language] },
    services,
    process,
    { href: path(language, "about"), label: site.about[language] },
    contact,
  ];

  return (
    <>
      <a href="#main" className="skip">{skip}</a>
      <Nav brand={brand} content={{ ...nav, links }} language={language} page={page} />
      <main id="main">{children}</main>
      <Footer brand={brand} legal={footer.legal} links={[services, process, contact]} language={language} page={page} />
    </>
  );
}
