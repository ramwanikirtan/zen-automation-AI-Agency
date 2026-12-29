import Image from "next/image";
import type { HomeContent } from "@/content/home";
import { vars } from "@/lib/css-vars";

/** The design's colours, in order. They start again after the fifth person. */
const COLOURS = [
  { background: "#2a3466", line: "#4a5695", stone: "#ff8258" },
  { background: "#f0d8c9", line: "#dcb9a4", stone: "#4a2a4e" },
  { background: "#c8d6f0", line: "#a3b7df", stone: "#141a36" },
  { background: "#ff8258", line: "#ffab8b", stone: "#141a36" },
  { background: "#4a2a4e", line: "#6f4873", stone: "#f0d8c9" },
];

/** Stands in for a photo: a stone in raked sand. */
function Portrait({ colours, bend }: { colours: (typeof COLOURS)[number]; bend: number }) {
  const { background, line, stone } = colours;
  return (
    <svg viewBox="0 0 400 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <path
          d={`M${-60 + i * 24} 380C${-20 + i * 24 + bend * 20} 260 ${-90 + i * 24 + bend * 30} 120 ${-30 + i * 24} -20`}
          fill="none"
          stroke={line}
          strokeWidth="2.5"
          key={i}
        />
      ))}
      <ellipse cx="200" cy="214" rx="158" ry="92" fill={background} />
      {[150, 126, 102].map((r) => (
        <ellipse cx="200" cy="214" rx={r} ry={r * 0.58} fill="none" stroke={line} strokeWidth="2.5" key={r} />
      ))}
      <path d="M126 222c-8-44 28-82 78-82 48 0 82 34 72 82-5 24-142 26-150 0z" fill={stone} />
    </svg>
  );
}

export function Crew({ content }: { content: HomeContent["team"] }) {
  return (
    <section className="band" id="people">
      <div className="wrap">
        <h2>{content.title}</h2>
        <div className="crew" id="crew">
          {content.members.map((person, i) => {
            const colours = COLOURS[i % COLOURS.length];
            return (
            <article className={i ? "" : "big"} key={i}>
              <div className="pic" style={vars({ "--b": colours.background })}>
                {person.photo ? (
                  <Image src={person.photo} alt="" fill sizes="(max-width: 940px) 100vw, 640px" style={{ objectFit: "cover", objectPosition: i === 0 ? "50% 100%" : "50% 20%" }} />
                ) : (
                  <>
                    <Portrait colours={colours} bend={(i % COLOURS.length) - 2} />
                    <span>{content.photoToCome}</span>
                  </>
                )}
              </div>
              <h3>{person.name}</h3>
              <p>{person.role}</p>
              {person.quote && <blockquote>{person.quote}</blockquote>}
            </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
