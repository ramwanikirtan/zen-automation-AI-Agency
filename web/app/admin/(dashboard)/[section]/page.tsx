import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isSection, sections } from "@/lib/admin/sections";
import { requireAdmin } from "@/lib/auth";

interface Props {
  params: Promise<{ section: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}
type Row = { id: string; position: number; published: boolean } & Record<string, unknown>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return { title: isSection(section) ? sections[section].title : "Not found" };
}

export default async function SectionPage({ params, searchParams }: Props) {
  const { db } = await requireAdmin();
  const { section: key } = await params;
  if (!isSection(key)) notFound();
  const { note } = await searchParams;
  const { title, one, table, heading, intro } = sections[key];
  const { data } = await db.from(table).select("*").order("position").order("created_at").overrideTypes<Row[], { merge: false }>();

  return (
    <>
      <div className="head">
        <h1>{title}</h1>
        <Link className="button main" href={`/admin/${key}/new`} prefetch={false}>Add {one}</Link>
      </div>
      <p className="muted">{intro}</p>
      {note === "saved" && <p className="notice" role="status">Saved.</p>}
      {note === "deleted" && <p className="notice" role="status">Deleted.</p>}
      {data === null ? (
        <p className="problem" role="alert">The list could not be loaded. Please reload the page.</p>
      ) : data.length === 0 ? (
        <p className="empty">Nothing here yet.</p>
      ) : (
        <table className="list">
          <thead><tr><th>Order</th><th>{sections[key].fields[0].label}</th><th>On the website</th></tr></thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.id}>
                <td className="date">{row.position}</td>
                <td>
                  <Link href={`/admin/${key}/${row.id}`} prefetch={false}>{String(row[heading])}</Link>
                  {typeof row.role_en === "string" && <span className="muted">{row.role_en}</span>}
                </td>
                <td><span className={row.published ? "status won" : "status"}>{row.published ? (key === "projects" ? "Ready" : "Shown") : "Hidden"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
