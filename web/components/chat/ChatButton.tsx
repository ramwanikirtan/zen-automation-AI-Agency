import { homeEn } from "@/content/home";
import { homeHu } from "@/content/home.hu";
import type { Language } from "@/content/site";
import { Chat } from "./Chat";

/** The AI chat on every public page. It is not there at all while no CHAT_MODEL is chosen. */
export function ChatButton({ language }: { language: Language }) {
  if (!process.env.CHAT_MODEL) return null;
  const { email, whatsappUrl, whatsappLabel, form } = (language === "hu" ? homeHu : homeEn).contact;
  const { name, email: emailLabel, sending, results } = form;
  return <Chat language={language} contact={{ email, whatsappUrl, whatsappLabel, form: { name, email: emailLabel, sending, results } }} />;
}
