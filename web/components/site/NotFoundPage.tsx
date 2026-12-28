import { notFoundPage } from "@/content/contact";
import { path, type Language } from "@/content/site";
import { Icon } from "@/components/home/Icon";
import { PageHead } from "./PageHead";
import { SitePage } from "./SitePage";

export function NotFoundPage({ language }: { language: Language }) {
  return (
    <SitePage language={language} page="missing">
      <PageHead title={notFoundPage.headline[language]} text={notFoundPage.text[language]} scene="lost" tall>
        <a className="btn" href={path(language, "home")}>{notFoundPage.home[language]} <Icon name="arrow" /></a>
      </PageHead>
    </SitePage>
  );
}
