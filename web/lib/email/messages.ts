import type { NewLead } from "@/lib/leads/schema";

export interface Message {
  subject: string;
  text: string;
  html: string;
}

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const page = (language: string, body: string) => `<!DOCTYPE html>
<html lang="${language}"><body style="margin:0;background:#f2eff3;padding:32px 16px;font-family:'Mona Sans',system-ui,-apple-system,'Segoe UI',sans-serif;color:#171a2b;font-size:16px;line-height:1.55">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px">
<tr><td style="background:#141a36;color:#ffffff;padding:20px 28px;border-radius:16px 16px 0 0;font-weight:600;font-size:18px">Zen Automation</td></tr>
<tr><td style="padding:28px">${body}</td></tr>
</table></td></tr></table></body></html>`;

/** Tells the team about a new lead. */
export function notificationMessage(lead: NewLead): Message {
  const kind = lead.type === "project" ? "New project enquiry" : "New question";
  const note = lead.chat ? "They used the chat first. You can read it with the lead in the dashboard.\n\n" : "";
  const rows: [string, string][] = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Company", lead.company ?? "Not given"],
    ["Language", lead.language === "hu" ? "Hungarian" : "English"],
  ];
  return {
    subject: `${kind} from ${lead.name}`,
    text: `${kind}\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${lead.message}\n\n${note}Reply to this email to answer ${lead.name}.`,
    html: page(
      "en",
      `<h1 style="margin:0 0 18px;font-size:24px;line-height:1.2">${kind}</h1>
<table role="presentation" cellpadding="0" cellspacing="0">${rows
        .map(([k, v]) => `<tr><td style="padding:4px 20px 4px 0;color:#565a70">${k}</td><td style="padding:4px 0">${escape(v)}</td></tr>`)
        .join("")}</table>
<p style="margin:20px 0;padding:18px 20px;background:#f2eff3;border-radius:12px;white-space:pre-wrap">${escape(lead.message)}</p>
<p style="margin:0;color:#565a70">${note.trim()} Reply to this email to answer ${escape(lead.name)}.</p>`,
    ),
  };
}

// Hungarian: NATIVE REVIEW NEEDED.
const confirmation = {
  en: {
    subject: "We received your message",
    lines: [
      "Hello,",
      "Thank you for writing to Zen Automation. Your message has arrived, and a person will read it and answer you by email.",
      "If you want to add something, reply to this email.",
      "If you did not write to us, you can ignore this email.",
    ],
    sign: "Zen Automation, Hungary",
  },
  hu: {
    subject: "Megkaptuk az üzenetét",
    lines: [
      "Jó napot kívánunk!",
      "Köszönjük, hogy írt a Zen Automationnek. Üzenete megérkezett, munkatársunk elolvassa, és e-mailben válaszol Önnek.",
      "Ha szeretne még hozzátenni valamit, válaszoljon erre az e-mailre.",
      "Ha nem Ön írt nekünk, hagyja figyelmen kívül ezt az e-mailt.",
    ],
    sign: "Zen Automation, Magyarország",
  },
};

/**
 * Confirms to the visitor. It repeats nothing they typed, not even the name, because
 * anyone can enter someone else's address and use the form to send them text.
 */
export function confirmationMessage(language: NewLead["language"]): Message {
  const { subject, lines, sign } = confirmation[language];
  return {
    subject,
    text: [...lines, sign].join("\n\n"),
    html: page(
      language,
      lines.map((line) => `<p style="margin:0 0 16px">${line}</p>`).join("") + `<p style="margin:0;color:#565a70">${sign}</p>`,
    ),
  };
}

/** Sends an admin to the page where they choose a password. */
export function accountMessage(kind: "invite" | "recovery", link: string): Message {
  const invite = kind === "invite";
  const lines = [
    invite ? "You have been invited to the Zen Automation dashboard." : "Someone asked for a new password for your Zen Automation dashboard login.",
    "Use this link to choose a password. It works once and only for a short time.",
  ];
  const end = invite ? "If you did not expect this, ignore this email." : "If it was not you, ignore this email. Your password stays the same.";
  return {
    subject: invite ? "Your Zen Automation dashboard login" : "Choose a new dashboard password",
    text: [...lines, link, end].join("\n\n"),
    html: page(
      "en",
      lines.map((line) => `<p style="margin:0 0 16px">${line}</p>`).join("") +
        `<p style="margin:0 0 20px"><a href="${escape(link)}" style="display:inline-block;background:#ff8258;color:#171a2b;font-weight:600;text-decoration:none;padding:14px 22px;border-radius:12px">Choose a password</a></p>` +
        `<p style="margin:0;color:#565a70">${end}</p>`,
    ),
  };
}
