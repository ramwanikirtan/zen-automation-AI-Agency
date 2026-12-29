import { homeEn } from "@/content/home";
import { homeHu } from "@/content/home.hu";
import type { Language } from "@/content/site";
import { Chat } from "./Chat";

/** The AI chat on every public page. Uses the built-in agency knowledge fallback when no CHAT_MODEL key is set. */
export function ChatButton({ language }: { language: Language }) {
  if (process.env.CHAT_MODEL === "off") return null;
  const { email, whatsappUrl, whatsappLabel, form } = (language === "hu" ? homeHu : homeEn).contact;
  const { name, email: emailLabel, sending, results } = form;
  return <Chat language={language} contact={{ email, whatsappUrl, whatsappLabel, form: { name, email: emailLabel, sending, results } }} />;
}
