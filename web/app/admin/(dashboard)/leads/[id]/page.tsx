import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AdminForm } from "@/components/admin/AdminForm";
import { Delete } from "@/components/admin/Delete";
import { formatDate, LEAD_COLUMNS, STATUS_LABEL, STATUSES, TYPE_LABEL, type Lead } from "@/lib/admin/leads";
import { requireAdmin } from "@/lib/auth";
import { addNote, changeStatus, deleteNote } from "../../../actions/leads";

export const metadata: Metadata = { title: "Lead" };

const EMAIL_LABEL = { sent: "Sent", failed: "Failed", pending: "Not sent" };

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { db } = await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [{ data }, { data: notes }] = await Promise.all([
    db.from("leads").select(`${LEAD_COLUMNS}, chat`).eq("id", id).maybeSingle(),
    db.from("lead_notes").select("id, body, created_at").eq("lead_id", id).order("created_at", { ascending: false }),
  ]);
  if (!data) notFound();
  const lead = data as Lead;

  return (
    <>
      <p><Link href="/admin" prefetch={false}>All leads</Link></p>
      <div className="head">
        <h1>{lead.name}</h1>
        <a className="button main" href={`mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent("Your message to Zen Automation")}`}>Answer by email</a>
      </div>
      <form action={changeStatus.bind(null, lead.id)} className="filter" aria-label="Status">
        {STATUSES.map((status) => (
          <button name="status" value={status} aria-pressed={lead.status === status} key={status}>{STATUS_LABEL[status]}</button>
        ))}
      </form>
      <div className="split">
        <section>
          <h2>Message</h2>
          <p className="message">{lead.message}</p>
          {lead.chat && (
            <>
              <h2>Chat with the AI</h2>
              <dl className="chat">
                {lead.chat.map(({ role, content }, i) => (
                  <div key={i}><dt>{role === "user" ? "Visitor" : "AI"}</dt><dd>{content}</dd></div>
                ))}
              </dl>
            </>
          )}
          <h2>Notes</h2>
          <AdminForm action={addNote.bind(null, lead.id)} submit="Add note">
            <label>New note<textarea name="body" maxLength={5000} required /></label>
          </AdminForm>
          <ul className="notes">
            {notes?.map((note) => (
              <li key={note.id}>
                <p>{note.body}</p>
                <div><span className="muted">{formatDate(note.created_at)}</span><Delete action={deleteNote.bind(null, note.id)} what="this note" /></div>
              </li>
            ))}
          </ul>
        </section>
        <aside>
          <h2>Details</h2>
          <dl>
            <dt>Email</dt><dd>{lead.email}</dd>
            <dt>Company</dt><dd>{lead.company || "Not given"}</dd>
            <dt>About</dt><dd>{TYPE_LABEL[lead.type]}</dd>
            <dt>Language</dt><dd>{lead.language === "hu" ? "Hungarian" : "English"}</dd>
            <dt>Received</dt><dd>{formatDate(lead.created_at)}</dd>
            <dt>Email to you</dt><dd className={lead.notification_email}>{EMAIL_LABEL[lead.notification_email]}</dd>
            <dt>Confirmation to them</dt><dd className={lead.confirmation_email}>{EMAIL_LABEL[lead.confirmation_email]}</dd>
          </dl>
          <p><Link href={`/admin/privacy?email=${encodeURIComponent(lead.email)}`} prefetch={false}>Export or delete this person’s data</Link></p>
        </aside>
      </div>
    </>
  );
}
