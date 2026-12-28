import type { HomeContent } from "@/content/home";
import { ContactForm } from "./ContactForm";
import { ContactGarden } from "./ContactGarden";
import { Icon } from "./Icon";

interface ContactProps {
  content: HomeContent["contact"];
  language: HomeContent["language"];
  first?: boolean;
}

export function Contact({ content, language, first }: ContactProps) {
  // On the Contact page this section comes first, so its title is the title of the page.
  const Title = first ? "h1" : "h2";
  return (
    <section className={first ? "contact first" : "contact"} id="contact">
      <ContactGarden />
      <div className="wrap">
        <div>
          <Title>{content.title}</Title>
          <p className="say">{content.text}</p>
          <div className="reach">
            <a href={`mailto:${content.email}`}><Icon name="mail" />{content.email}</a>
            <a href={content.whatsappUrl}><Icon name="chat" />{content.whatsappLabel}</a>
          </div>
        </div>
        <ContactForm content={content.form} language={language} />
      </div>
    </section>
  );
}
