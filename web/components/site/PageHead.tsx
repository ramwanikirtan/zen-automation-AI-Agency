import type { ReactNode } from "react";
import { HeadGarden, type Scene } from "./HeadGarden";

/** The top of a page: its title in front of the garden. */
export function PageHead({ title, text, scene, tall, children }: { title: string; text: string; scene: Scene; tall?: boolean; children?: ReactNode }) {
  return (
    <section className={tall ? "phead tall" : "phead"}>
      <HeadGarden scene={scene} />
      <div className="wrap">
        <h1>{title}</h1>
        <p>{text}</p>
        {children}
      </div>
    </section>
  );
}
