import type { HomeContent } from "@/content/home";
import { Contact } from "./Contact";
import { Crew } from "./Crew";
import { Faq } from "./Faq";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { Morning } from "./Morning";
import { Nav } from "./Nav";
import { Process } from "./Process";
import { Services } from "./Services";
import { Tools } from "./Tools";

export function HomePage({ content }: { content: HomeContent }) {
  // A section without published entries disappears, together with its menu links.
  const team = content.team.members.length > 0, faq = content.faq.items.length > 0;
  const shown = <T extends { href: string }>(links: T[]) =>
    links.filter(({ href }) => (href !== "#people" || team) && (href !== "#questions" || faq));

  return (
    <>
      <a href="#main" className="skip">{content.skip}</a>
      <Nav brand={content.brand} content={{ ...content.nav, links: shown(content.nav.links) }} />
      <Hero content={content.hero} />
      <main id="main">
        <Tools content={content.tools} />
        <Morning content={content.morning} />
        <Services content={content.services} />
        <Process content={content.process} />
        {team && <Crew content={content.team} />}
        {faq && <Faq content={content.faq} />}
      </main>
      <Contact content={content.contact} language={content.language} />
      <Footer brand={content.brand} content={{ ...content.footer, links: shown(content.footer.links) }} />
    </>
  );
}
