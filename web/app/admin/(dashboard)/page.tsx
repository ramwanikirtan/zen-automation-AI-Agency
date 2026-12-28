import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { formatDate, isStatus, LEAD_COLUMNS, likePattern, STATUS_LABEL, STATUSES, TYPE_LABEL, type Lead } from "@/lib/admin/leads";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Leads" };

const PER_PAGE = 25;

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { db } = await requireAdmin();
  const params = await searchParams;
  const search = String(params.q ?? "").trim().slice(0, 100);
  const status = isStatus(params.status) ? params.status : undefined;
  const page = Math.min(Math.max(1, Math.trunc(Number(params.page)) || 1), 10_000);

  let query = db.from("leads").select(LEAD_COLUMNS, { count: "exact" });
  if (search) query = query.ilike("search", likePattern(search));
  if (status) query = query.eq("status", status);
  const { data, count } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1)
    .overrideTypes<Lead[], { merge: false }>();

  const link = (changes: { status?: string; page?: number }) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    const nextStatus = "status" in changes ? changes.status : status;
    if (nextStatus) next.set("status", nextStatus);
    if (changes.page && changes.page > 1) next.set("page", String(changes.page));
    return `/admin${next.size ? `?${next}` : ""}`;
  };
  const total = count ?? 0;

  return (
    <>
      <div className="head">
        <h1>Leads</h1>
        <Form action="/admin" className="search" role="search">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" type="search" defaultValue={search} placeholder="Name, email, company or message" aria-label="Search leads" key={search} />
          <button className="button">Search</button>
        </Form>
      </div>
      {params.note === "password" && <p className="notice" role="status">Your new password is saved.</p>}
      <nav className="filter" aria-label="Status">
        <Link href={link({ status: undefined })} prefetch={false} aria-current={status ? undefined : "true"}>All</Link>
        {STATUSES.map((s) => (
          <Link href={link({ status: s })} prefetch={false} aria-current={status === s ? "true" : undefined} key={s}>{STATUS_LABEL[s]}</Link>
        ))}
      </nav>

      {data === null ? (
        <p className="problem" role="alert">The leads could not be loaded. Please reload the page.</p>
      ) : data.length === 0 ? (
        <p className="empty">{search || status ? "No lead matches this search." : "No leads yet. Messages from the contact form appear here."}</p>
      ) : (
        <table className="list">
          <thead><tr><th>Name</th><th>Message</th><th>Status</th><th>Received</th></tr></thead>
          <tbody>
            {data.map((lead) => (
              <tr key={lead.id}>
                <td>
                  <Link href={`/admin/leads/${lead.id}`} prefetch={false}>{lead.name}</Link>
                  <span className="muted">{lead.company || lead.email}</span>
                </td>
                <td><span className="cut">{lead.message}</span><span className="muted">{TYPE_LABEL[lead.type]}</span></td>
                <td><span className={`status ${lead.status}`}>{STATUS_LABEL[lead.status]}</span></td>
                <td className="date">{formatDate(lead.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="pages">
        <span className="muted">{total === 1 ? "1 lead" : `${total} leads`}</span>
        {page > 1 && <Link href={link({ page: page - 1 })} prefetch={false}>Newer</Link>}
        {total > page * PER_PAGE && <Link href={link({ page: page + 1 })} prefetch={false}>Older</Link>}
      </p>
    </>
  );
}
