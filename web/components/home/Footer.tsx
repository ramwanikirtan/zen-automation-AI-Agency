import { LANGUAGE_NAMES, other, path, site, type Language, type PageKey } from "@/content/site";
import { LogoMark } from "./Icon";

interface FooterProps {
  brand: string;
  legal: string;
  links: { href: string; label: string }[];
  language: Language;
  page: PageKey | "missing";
}

export function Footer({ brand, legal, links, language, page }: FooterProps) {
  const swap = other(language);
  return (
    <footer>
      <div className="wrap">
        <a className="logo" href={page === "home" ? "#top" : path(language, "home")}><LogoMark />{brand}</a>
        <ul>
          {links.map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
          {(["about", "privacy"] as const).map((key) => (
            <li data-added="" key={key}><a href={path(language, key)}>{site[key][language]}</a></li>
          ))}
          <li data-added="">
            <a href={path(swap, page === "missing" ? "home" : page)} lang={swap} hrefLang={swap}>{LANGUAGE_NAMES[swap]}</a>
          </li>
        </ul>
        <small>{legal}</small>
      </div>
    </footer>
  );
}
