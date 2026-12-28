"use client";

import { useActionState } from "react";
import { sendContactForm, type ContactState } from "@/app/actions/contact";
import type { HomeContent } from "@/content/home";
import { path, site } from "@/content/site";
import { TRAP_FIELD } from "@/lib/leads/schema";
import { Icon } from "./Icon";

export function ContactForm({ content, language }: { content: HomeContent["contact"]["form"]; language: "en" | "hu" }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactForm, {});
  const { result, values = {} } = state;

  return (
    <form id="form" action={action}>
      <fieldset>
        <legend className="full" style={{ marginBottom: 8 }}>{content.about}</legend>
        <label><input type="radio" name="type" id="k1" value="project" defaultChecked={values.type !== "question"} />{content.project}</label>
        <label><input type="radio" name="type" id="k2" value="question" defaultChecked={values.type === "question"} />{content.question}</label>
      </fieldset>
      <label>{content.name}<input id="fname" name="name" autoComplete="name" required maxLength={120} defaultValue={values.name} /></label>
      <label>{content.email}<input id="fmail" name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={values.email} /></label>
      <label className="full">{content.company}<input id="fco" name="company" autoComplete="organization" maxLength={160} defaultValue={values.company} /></label>
      <label className="full">{content.message}<textarea id="fmsg" name="message" required maxLength={5000} defaultValue={values.message} /></label>
      <button className="btn full" type="submit" disabled={pending}>{pending ? content.sending : content.submit} <Icon name="arrow" /></button>
      <p className="note full">{content.note} <a data-added="" href={path(language, "privacy")}>{site.yourDetails[language]}</a></p>
      <p id="sent" role="status">{!pending && result ? content.results[result] : ""}</p>
      <input type="hidden" name="language" value={language} />
      <div data-trap="" aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }}>
        <label>Leave this empty<input name={TRAP_FIELD} tabIndex={-1} autoComplete="off" /></label>
      </div>
    </form>
  );
}
