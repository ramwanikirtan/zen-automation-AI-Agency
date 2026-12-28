import type { HomeContent } from "@/content/home";

/** A stone with four raked rings. One more ring lights up with every step. */
function Rings({ lit }: { lit: number }) {
  return (
    <svg viewBox="0 0 210 140" aria-hidden="true">
      {[4, 3, 2, 1].map((i) => (
        <ellipse
          cx="105"
          cy="70"
          rx={22 + i * 20}
          ry={(22 + i * 20) * 0.56}
          fill="none"
          stroke={i <= lit ? "#ff8258" : "#39437a"}
          strokeWidth={i <= lit ? 3 : 1.5}
          key={i}
        />
      ))}
      <path d="M78 72c-3-17 10-32 28-32s31 14 27 33c-2 9-52 9-55-1z" fill="#8d97c4" />
      <path d="M106 40c18 0 31 14 27 33-1 4-12 6-24 6 12-10 13-28-3-39z" fill="#5d679b" />
    </svg>
  );
}

export function Process({ content }: { content: HomeContent["process"] }) {
  return (
    <section className="process band" id="process">
      <div className="wrap">
        <h2>{content.title}</h2>
        <ol className="steps" id="steps">
          {content.steps.map((step, i) => (
            <li key={step.name}><Rings lit={i + 1} /><h3>{step.name}</h3><p>{step.text}</p><strong>{step.result}</strong></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
