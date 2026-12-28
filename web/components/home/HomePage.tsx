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
  return (
    <>
      <a href="#main" className="skip">{content.skip}</a>
      <Nav brand={content.brand} content={content.nav} />
      <Hero content={content.hero} />
      <main id="main">
        <Tools content={content.tools} />
        <Morning content={content.morning} />
        <Services content={content.services} />
        <Process content={content.process} />
        <Crew content={content.team} />
        <Faq content={content.faq} />
      </main>
      <Contact content={content.contact} language={content.language} />
      <Footer brand={content.brand} content={content.footer} />
    </>
  );
}
