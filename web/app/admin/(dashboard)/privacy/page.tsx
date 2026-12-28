import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { AdminForm } from "@/components/admin/AdminForm";
import { formatDate, TYPE_LABEL } from "@/lib/admin/leads";
import { requireAdmin } from "@/lib/auth";
import { deletePerson } from "../../actions/leads";

export const metadata: Metadata = { title: "Personal data" };

export default async function PrivacyPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { db } = await requireAdmin();
  const params = await searchParams;
  const email = String(params.email ?? "").trim().toLowerCase().slice(0, 254);
  const deleted = params.deleted === undefined ? null : Math.trunc(Number(params.deleted)) || 0;
  const { data } = email
    ? await db.from("leads").select("id, name, type, created_at, lead_notes(id)").eq("email_key", email).order("created_at")
    : { data: [] };

  return (
    <div className="narrow">
      <h1>Personal data</h1>
      <p className="muted">When someone asks for a copy of their data, or asks you to delete it, look them up by email address.</p>
      {deleted !== null && (
        <div className="notice" role="status">
          <p>{deleted === 1 ? "1 lead and its notes were" : `${deleted} leads and their notes were`} deleted for good.</p>
          <p>Also delete this person’s emails from your inbox. Resend keeps its own record of sent emails for a while.</p>
        </div>
      )}
      <Form action="/admin/privacy" className="search">
        <input name="email" type="email" defaultValue={email} placeholder="name@example.com" aria-label="Email address" required key={email} />
        <button className="button">Look up</button>
      </Form>
      {email && data === null && <p className="problem" role="alert">The lookup failed. Please try again.</p>}
      {email && data?.length === 0 && <p className="empty">Nothing is stored for {email}.</p>}
      {email && data !== null && data.length > 0 && (
        <>
          <table className="list">
            <thead><tr><th>Name</th><th>About</th><th>Notes</th><th>Received</th></tr></thead>
            <tbody>
              {data.map((lead) => (
                <tr key={lead.id}>
                  <td><Link href={`/admin/leads/${lead.id}`} prefetch={false}>{lead.name}</Link></td>
                  <td>{TYPE_LABEL[lead.type as keyof typeof TYPE_LABEL]}</td>
                  <td>{lead.lead_notes.length === 1 ? "1 note" : `${lead.lead_notes.length} notes`}</td>
                  <td className="date">{formatDate(lead.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <section className="card">
            <h2>Give a copy</h2>
            <p className="muted">A file with everything stored above, including your notes. Read the notes before you send it.</p>
            <form action="/admin/privacy/export" method="post">
              <input type="hidden" name="email" value={email} />
              <button className="button">Download the data</button>
            </form>
          </section>
          <section className="card">
            <h2>Delete for good</h2>
            <p className="muted">This removes every lead and note of {email}. It cannot be undone.</p>
            <AdminForm action={deletePerson.bind(null, email)} submit="Delete everything" danger>
              <label>Type the email address to confirm<input name="confirm" autoComplete="off" required /></label>
            </AdminForm>
          </section>
        </>
      )}
    </div>
  );
}
