import type { HomeContent } from "@/content/home";
import { LogoMark } from "./Icon";

export function Footer({ brand, content }: { brand: string; content: HomeContent["footer"] }) {
  return (
    <footer>
      <div className="wrap">
        <a className="logo" href="#top"><LogoMark />{brand}</a>
        <ul>
          {content.links.map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
        </ul>
        <small>{content.legal}</small>
      </div>
    </footer>
  );
}
