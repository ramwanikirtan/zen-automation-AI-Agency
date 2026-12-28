"use client";

import { useState, type FormEvent } from "react";
import type { HomeContent } from "@/content/home";
import { Icon } from "./Icon";

/** Phase 1: opens the visitor's email app, as in the design. Phase 2 replaces this with real sending. */
export function ContactForm({ content, email }: { content: HomeContent["contact"]["form"]; email: string }) {
  const [sent, setSent] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = (id: string) => (form.querySelector(`#${id}`) as HTMLInputElement | HTMLTextAreaElement).value;
    const kind = form.querySelector<HTMLInputElement>("[name=kind]:checked")!.value;
    const body = `Name: ${value("fname")}\nCompany: ${value("fco")}\nReply to: ${value("fmail")}\n\n${value("fmsg")}`;
    setSent(content.sent);
    location.href = `mailto:${email}?subject=${encodeURIComponent(kind + " for Zen Automation")}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form id="form" onSubmit={onSubmit}>
      <fieldset>
        <legend className="full" style={{ marginBottom: 8 }}>{content.about}</legend>
        <label><input type="radio" name="kind" id="k1" value="Project" defaultChecked />{content.project}</label>
        <label><input type="radio" name="kind" id="k2" value="Question" />{content.question}</label>
      </fieldset>
      <label>{content.name}<input id="fname" autoComplete="name" required /></label>
      <label>{content.email}<input id="fmail" type="email" autoComplete="email" required /></label>
      <label className="full">{content.company}<input id="fco" autoComplete="organization" /></label>
      <label className="full">{content.message}<textarea id="fmsg" required /></label>
      <button className="btn full" type="submit">{content.submit} <Icon name="arrow" /></button>
      <p className="note full">{content.note}</p>
      <p id="sent" role="status">{sent}</p>
    </form>
  );
}
