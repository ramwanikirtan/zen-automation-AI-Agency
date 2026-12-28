import type { HomeContent, TeamMember } from "@/content/home";
import { vars } from "@/lib/css-vars";

/** Stands in for a photo: a stone in raked sand. */
function Portrait({ colours, bend }: { colours: TeamMember["colours"]; bend: number }) {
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
          {content.members.map((person, i) => (
            <article className={i ? "" : "big"} key={i}>
              <div className="pic" style={vars({ "--b": person.colours.background })}>
                <Portrait colours={person.colours} bend={i - 2} />
                <span>{content.photoToCome}</span>
              </div>
              <h3>{person.name}</h3>
              <p>{person.role}</p>
              {person.quote && <blockquote>{person.quote}</blockquote>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
