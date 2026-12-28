import type { Metadata } from "next";
import { aboutPage } from "@/content/about";
import { contactPage, notFoundPage } from "@/content/contact";
import { privacyPage } from "@/content/privacy";
import { servicesPage } from "@/content/services";
import { path, site, type Language, type PageKey, type Text } from "@/content/site";

const TITLES: Record<PageKey, Text> = {
  home: { en: "Zen Automation home", hu: "Zen Automation főoldal" },
  services: site.services,
  about: site.about,
  contact: site.contact,
  privacy: site.privacy,
};

const DESCRIPTIONS: Record<PageKey, Text> = {
  home: site.description,
  services: servicesPage.description,
  about: aboutPage.description,
  contact: contactPage.description,
  privacy: privacyPage.text,
};

const withBrand = (title: string) => `${title} | Zen Automation`;

export function pageMetadata(language: Language, page: PageKey): Metadata {
  const title = TITLES[page][language];
  return {
    title: page === "home" ? title : withBrand(title),
    description: DESCRIPTIONS[page][language],
    alternates: {
      canonical: path(language, page),
      languages: { en: path("en", page), hu: path("hu", page), "x-default": path("en", page) },
    },
  };
}

export const missingMetadata = (language: Language): Metadata => ({ title: withBrand(notFoundPage.headline[language].replace(/\.$/, "")) });
