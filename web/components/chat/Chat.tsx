"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { sendChatLead, type ChatLeadState } from "@/app/actions/chat-lead";
import { Icon } from "@/components/home/Icon";
import { chat as words, chatProblems, chatPrompts, NO_CONSENT } from "@/content/chat";
import type { HomeContent } from "@/content/home";
import { path, type Language } from "@/content/site";
import { MAX_QUESTION, type ChatMessage, type ChatProblem, type ChatResult } from "@/lib/chat/schema";
import { TRAP_FIELD } from "@/lib/leads/schema";

type Contact = Pick<HomeContent["contact"], "email" | "whatsappUrl" | "whatsappLabel"> & {
  form: Pick<HomeContent["contact"]["form"], "name" | "email" | "sending" | "results">;
};
interface Saved { history: ChatMessage[]; signature: string; person: boolean }

const EMPTY: Saved = { history: [], signature: "", person: false };
/** Kept in this browser tab only, so the chat survives a change of page. */
const STORE = "zen-chat";
const GONE: ChatProblem[] = ["invalid", "full"];

export function Chat({ language, contact }: { language: Language; contact: Contact }) {
  const t = (key: keyof typeof words) => words[key][language];
  const [chat, setChat] = useState(EMPTY);
  const [view, setView] = useState<"chat" | "details">("chat");
  const [asking, setAsking] = useState("");
  const [draft, setDraft] = useState("");
  const [problem, setProblem] = useState<ChatProblem | null>(null);
  const dialog = useRef<HTMLDialogElement>(null), log = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [chat, asking, problem, view]);

  function keep(next: Saved) {
    setChat(next);
    try {
      sessionStorage.setItem(STORE, JSON.stringify(next));
    } catch {} // Without storage the chat simply ends with the page.
  }

  function open() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "null");
      if (Array.isArray(saved?.history)) setChat(saved);
    } catch {}
    // On a phone it fills the screen, so the page behind it must be out of reach.
    if (matchMedia("(max-width:600px)").matches) dialog.current!.showModal();
    else dialog.current!.show();
    input.current?.focus();
  }

  async function ask(event?: FormEvent, preset?: string) {
    event?.preventDefault();
    const question = (preset ?? draft).trim();
    if (!question || asking) return;
    setAsking(question);
    setDraft("");
    setProblem(null);
    let result: ChatResult;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: chat.history, signature: chat.signature, question, language }),
      });
      result = await response.json();
    } catch {
      result = { problem: "error" };
    }
    setAsking("");
    if ("problem" in result) {
      setProblem(result.problem);
      setDraft(question);
    } else keep(result);
    input.current?.focus();
  }

  function restart() {
    // The question box is back on the page before it gets the cursor.
    flushSync(() => {
      keep(EMPTY);
      setProblem(null);
    });
    input.current?.focus();
  }

  const enter = (event: KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) ask(event as unknown as FormEvent);
  };
  const ended = problem !== null && GONE.includes(problem);
  const offerPerson = chat.person || (problem !== null && problem !== "busy" && problem !== "invalid");

  return (
    <div data-added="" className="zchat">
      <button type="button" className="ask" aria-label={t("open")} aria-haspopup="dialog" onClick={open}><Icon name="chat" /><span>{t("open")}</span></button>
      <dialog ref={dialog} aria-labelledby="zchat-title" onKeyDown={(event) => { if (event.key === "Escape") dialog.current!.close(); }}>
        <header>
          <div><h2 id="zchat-title">{t("title")}</h2><p>{t("notPerson")}</p></div>
          <button type="button" className="shut" aria-label={t("close")} onClick={() => dialog.current!.close()}><Icon name="plus" /></button>
        </header>

        {view === "details" ? (
          <Details language={language} contact={contact} chat={chat} draft={draft || chat.history.at(-2)?.content || ""} back={() => setView("chat")} />
        ) : (
          <>
            <div className="log" ref={log} role="log" tabIndex={0} aria-label={t("title")}>
              <p className="ai">{t("hello")}</p>
              {chat.history.length === 0 && !asking && !problem && (
                <div className="prompts">
                  {chatPrompts[language].map((prompt) => (
                    <button type="button" key={prompt} onClick={() => ask(undefined, prompt)}>{prompt}</button>
                  ))}
                </div>
              )}
              {chat.history.map(({ role, content }, i) => (
                <p className={role === "user" ? "me" : "ai"} key={i}><span className="who">{t(role === "user" ? "you" : "ai")} </span>{content}</p>
              ))}
              {asking && <><p className="me"><span className="who">{t("you")} </span>{asking}</p><p className="ai wait"><span className="who">{t("thinking")}</span><i /><i /><i /></p></>}
              {problem && <p className="problem">{chatProblems[problem][language]}</p>}
              {offerPerson && !asking && <People language={language} contact={contact} leave={() => setView("details")} />}
            </div>
            {ended ? (
              <div className="bottom"><button type="button" className="btn" onClick={restart}>{t("restart")}</button></div>
            ) : (
              <form className="bottom" onSubmit={ask}>
                <label htmlFor="zchat-question">{t("question")}</label>
                <div className="row">
                  <textarea id="zchat-question" ref={input} rows={2} maxLength={MAX_QUESTION} required value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={enter} />
                  <button className="btn" disabled={!!asking} aria-label={t("send")}><Icon name="arrow" /></button>
                </div>
              </form>
            )}
            <p className="small">
              {t("care")} <a href={path(language, "privacy")}>{t("privacy")}</a>
              {!offerPerson && <> <button type="button" onClick={() => setView("details")}>{t("person")}</button></>}
            </p>
          </>
        )}
      </dialog>
    </div>
  );
}

function People({ language, contact, leave }: { language: Language; contact: Contact; leave?: () => void }) {
  return (
    <div className="people">
      <strong>{words.reach[language]}</strong>
      <p>{words.notLive[language]}</p>
      <a href={`mailto:${contact.email}`}><Icon name="mail" />{contact.email}</a>
      <a href={contact.whatsappUrl}><Icon name="whatsapp" />{contact.whatsappLabel}</a>
      {leave && <button type="button" className="btn" onClick={leave}>{words.leave[language]}</button>}
    </div>
  );
}

function Details({ language, contact, chat, draft, back }: { language: Language; contact: Contact; chat: Saved; draft: string; back: () => void }) {
  const t = (key: keyof typeof words) => words[key][language];
  const [{ result, values }, action, pending] = useActionState<ChatLeadState, FormData>(sendChatLead, {});
  const answer = !pending && result ? (result === "noConsent" ? NO_CONSENT[language] : contact.form.results[result]) : "";

  return (
    <div className="log">
      <button type="button" className="back" onClick={back}>{t("back")}</button>
      <People language={language} contact={contact} />
      {result !== "sent" && (
        <form className="details" action={action}>
          <strong>{t("leave")}</strong>
          <label>{contact.form.name}<input name="name" autoComplete="name" required maxLength={120} defaultValue={values?.name} /></label>
          <label>{contact.form.email}<input name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={values?.email} /></label>
          <label>{t("message")}<textarea name="message" required maxLength={5000} defaultValue={values?.message ?? draft} /></label>
          <label className="agree"><input type="checkbox" name="consent" value="yes" required />{t("consent")}</label>
          <button className="btn" disabled={pending}>{pending ? contact.form.sending : t("sendDetails")}</button>
          <input type="hidden" name="history" value={JSON.stringify(chat.history)} />
          <input type="hidden" name="signature" value={chat.signature} />
          <input type="hidden" name="language" value={language} />
          <div data-trap="" aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }}>
            <label>Leave this empty<input name={TRAP_FIELD} tabIndex={-1} autoComplete="off" /></label>
          </div>
        </form>
      )}
      <p className="outcome" role="status">{answer}</p>
    </div>
  );
}
