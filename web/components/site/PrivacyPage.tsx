import { privacyPage, privacySections } from "@/content/privacy";
import type { Language } from "@/content/site";
import { PageHead } from "./PageHead";
import { SitePage } from "./SitePage";

export function PrivacyPage({ language }: { language: Language }) {
  const word = (key: keyof typeof privacyPage) => privacyPage[key][language];

  return (
    <SitePage language={language} page="privacy">
      <PageHead title={word("headline")} text={word("text")} scene="night" />
      <div className="wrap band prose">
        <p className="draft"><strong>{word("draftTitle")}</strong> {word("draft")}</p>
        {privacySections.map(({ title, body }) => (
          <section key={title.en}>
            <h2>{title[language]}</h2>
            <div>
              {body.map((part, i) =>
                Array.isArray(part)
                  ? <ul key={i}>{part.map((item) => <li key={item.en}>{item[language]}</li>)}</ul>
                  : <p key={i}>{part[language]}</p>)}
            </div>
          </section>
        ))}
        <p className="updated">{word("updated")}</p>
      </div>
    </SitePage>
  );
}
