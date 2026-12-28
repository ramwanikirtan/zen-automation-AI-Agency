import { Fragment } from "react";
import type { HomeContent } from "@/content/home";
import { SERVICE_KEYS } from "@/content/services";
import { path, site, type Language } from "@/content/site";
import { serviceTiles } from "./service-tiles";

export function Services({ content, language }: { content: HomeContent["services"]; language: Language }) {
  const tiles = serviceTiles(content);

  return (
    <section className="services band" id="services">
      <div className="wrap">
        <div className="head">
          <h2>{content.title}</h2>
          <p>{content.text} <a data-added="" href={path(language, "services")}>{site.howEachWorks[language]}</a></p>
        </div>
        <div className="grid">
          {SERVICE_KEYS.map((key) => <Fragment key={key}>{tiles[key]}</Fragment>)}
        </div>
      </div>
    </section>
  );
}
