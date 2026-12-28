import type { HomeContent } from "@/content/home";
import { ContactForm } from "./ContactForm";
import { ContactGarden } from "./ContactGarden";
import { Icon } from "./Icon";

export function Contact({ content }: { content: HomeContent["contact"] }) {
  return (
    <section className="contact" id="contact">
      <ContactGarden />
      <div className="wrap">
        <div>
          <h2>{content.title}</h2>
          <p className="say">{content.text}</p>
          <div className="reach">
            <a href={`mailto:${content.email}`}><Icon name="mail" />{content.email}</a>
            <a href={content.whatsappUrl}><Icon name="chat" />{content.whatsappLabel}</a>
          </div>
        </div>
        <ContactForm content={content.form} email={content.email} />
      </div>
    </section>
  );
}
