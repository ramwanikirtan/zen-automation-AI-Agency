import type { HomeContent } from "@/content/home";
import { Icon } from "./Icon";

export function Faq({ content }: { content: HomeContent["faq"] }) {
  return (
    <section className="faq band" id="questions">
      <div className="wrap">
        <h2>{content.title}</h2>
        <div>
          {content.items.map((item, i) => (
            <details open={i === 0} data-added={i >= 5 ? "" : undefined} key={item.question}>
              <summary>{item.question}<Icon name="plus" /></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
