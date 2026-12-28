import { homeEn } from "@/content/home";
import { homeHu } from "@/content/home.hu";
import { SERVICE_KEYS, serviceDetails, servicesPage } from "@/content/services";
import type { Language } from "@/content/site";
import { Contact } from "@/components/home/Contact";
import { serviceTiles } from "@/components/home/service-tiles";
import { PageHead } from "./PageHead";
import { SitePage } from "./SitePage";

export function ServicesPage({ language }: { language: Language }) {
  const { services, contact } = language === "hu" ? homeHu : homeEn;
  const tiles = serviceTiles(services);
  const word = (key: keyof typeof servicesPage) => servicesPage[key][language];

  return (
    <SitePage language={language} page="services">
      <PageHead title={word("headline")} text={word("text")} scene="night" />
      <section className="index band">
        <div className="wrap">
          <div><h2>{word("list")}</h2><p>{word("sample")}</p></div>
          <ul>
            {SERVICE_KEYS.map((key) => <li key={key}><a href={`#job-${key}`}>{services[key].title}</a></li>)}
          </ul>
        </div>
      </section>
      <div className="wrap svcs">
        {SERVICE_KEYS.map((key) => {
          const { starts, does, approves, tools } = serviceDetails[key];
          return (
            <div className={key === "custom" ? "svc whole" : "svc"} id={`job-${key}`} key={key}>
              {tiles[key]}
              <dl>
                <div><dt>{word("starts")}</dt><dd>{starts[language]}</dd></div>
                <div><dt>{word("does")}</dt><dd>{does[language]}</dd></div>
                <div className="yours"><dt>{word("approves")}</dt><dd>{approves[language]}</dd></div>
                <div><dt>{word("tools")}</dt><dd>{tools.map((tool) => (typeof tool === "string" ? tool : tool[language])).join(", ")}</dd></div>
              </dl>
            </div>
          );
        })}
      </div>
      <Contact content={contact} language={language} />
    </SitePage>
  );
}
