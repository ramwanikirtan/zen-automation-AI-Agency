"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import type { HomeContent } from "@/content/home";
import { vars } from "@/lib/css-vars";

export function Morning({ content }: { content: HomeContent["morning"] }) {
  const { jobs } = content;
  const [current, setCurrent] = useState(0);
  const [approved, setApproved] = useState<number[]>([]);
  // Counts the changes. A new number remounts the panel, which replays its animation.
  const [change, setChange] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);

  const needsYou = (index: number) => Boolean(jobs[index].decision) && !approved.includes(index);

  function show(index: number, options: { approve?: boolean; focus?: boolean } = {}) {
    flushSync(() => {
      if (options.approve) setApproved((list) => [...list, index]);
      setCurrent(index);
      setChange((n) => n + 1);
    });
    if (innerWidth <= 940) viewRef.current?.scrollIntoView({ block: "start" });
    if (options.focus) (listRef.current?.children[index] as HTMLElement).focus({ preventScroll: true });
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (current + step + jobs.length) % jobs.length;
    show(next);
    (listRef.current?.children[next] as HTMLElement).focus();
  }

  const job = jobs[current];
  const waiting = needsYou(current);
  const done = job.decision && !waiting ? [...job.did, job.decision.approvedStep] : job.did;

  return (
    <section className="morning" id="morning">
      <div className="wrap top" style={{ paddingTop: "clamp(76px,10vw,152px)" }}>
        <h2>{content.title}</h2>
        <p>{content.text}</p>
      </div>
      <div className="stage">
        <div className="wrap app">
          <div className="runs">
            <header>
              <strong>{content.when}</strong>
              <span id="left">{approved.length ? content.summaryDone : content.summary}</span>
            </header>
            <div role="tablist" aria-label={content.listLabel} aria-orientation="vertical" id="runs" ref={listRef} onKeyDown={onKeyDown}>
              {jobs.map((item, i) => (
                <button
                  role="tab"
                  id={`run${i}`}
                  aria-controls="view"
                  aria-selected={i === current}
                  tabIndex={i === current ? 0 : -1}
                  key={item.time}
                  onClick={() => show(i)}
                >
                  <time>{item.time}</time>
                  <span>
                    <b>{item.name}</b>
                    <small>{approved.includes(i) ? item.decision?.approvedStatus : item.status}</small>
                  </span>
                  <span className={needsYou(i) ? "pill you" : "pill"}>{needsYou(i) ? content.needsYou : content.done}</span>
                </button>
              ))}
            </div>
          </div>
          <div
            className={change ? "view swap" : "view"}
            id="view"
            role="tabpanel"
            aria-live="polite"
            aria-labelledby={`run${current}`}
            ref={viewRef}
          >
            <h3 key={`title${change}`}>{job.headline}</h3>
            <div className="cols" key={`cols${change}`}>
              <div>
                <h4>{job.from}</h4>
                <div className="paper"><Source source={job.source} /></div>
              </div>
              <div>
                <h4>{content.didTitle}</h4>
                <ol className="did">
                  {done.map((step, n) => <li style={vars({ "--n": n })} key={step}>{step}</li>)}
                  {waiting && <li className="ask" style={vars({ "--n": done.length })}>{job.decision?.stopped}</li>}
                </ol>
              </div>
            </div>
            <div className="act" key={`act${change}`}>
              {waiting ? (
                <>
                  <p>{job.decision?.question}</p>
                  <button className="btn quiet" id="later" onClick={() => show(1, { focus: true })}>{job.decision?.later}</button>
                  <button className="btn" id="ok" onClick={() => show(current, { approve: true, focus: true })}>{job.decision?.approve}</button>
                </>
              ) : (
                <p>{job.decision?.approvedNote ?? content.nothingLeft}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Source({ source }: { source: HomeContent["morning"]["jobs"][number]["source"] }) {
  return (
    <>
      {source.lines?.map((line) => <p key={line}>{line}</p>)}
      {source.rows && (
        <dl>
          {source.rows.flatMap(([label, value]) => [<dt key={label}>{label}</dt>, <dd key={label + value}>{value}</dd>])}
        </dl>
      )}
      {source.total && <div className="tot"><span>{source.total[0]}</span><span>{source.total[1]}</span></div>}
      {source.rule && <p style={{ marginTop: 16 }}>{source.rule}</p>}
    </>
  );
}
