import type { HomeContent } from "@/content/home";
import { Icon } from "./Icon";

export function Tools({ content }: { content: HomeContent["tools"] }) {
  return (
    <section className="tools" aria-label={content.label}>
      <div className="wrap">
        <p>{content.title}</p>
        <ul>
          {content.list.map((tool) => (
            <li key={tool.name}>{tool.icon && <Icon name={tool.icon} />}{tool.name}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
