import { contactPage, contactSteps } from "@/content/contact";
import type { Language } from "@/content/site";
import { Contact } from "@/components/home/Contact";
import { Faq } from "@/components/home/Faq";
import { getHome } from "@/lib/content";
import { SitePage } from "./SitePage";

export async function ContactPage({ language }: { language: Language }) {
  const { contact, faq } = await getHome(language);

  return (
    <SitePage language={language} page="contact">
      <Contact content={contact} language={language} first />
      <section className="next band">
        <div className="wrap">
          <h2>{contactPage.stepsTitle[language]}</h2>
          <ol>{contactSteps.map((step) => <li key={step.en}>{step[language]}</li>)}</ol>
        </div>
      </section>
      {faq.items.length > 0 && <Faq content={faq} />}
    </SitePage>
  );
}
