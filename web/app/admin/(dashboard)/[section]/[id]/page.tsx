import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AdminForm } from "@/components/admin/AdminForm";
import { Delete } from "@/components/admin/Delete";
import { isSection, sections, type Field } from "@/lib/admin/sections";
import { requireAdmin } from "@/lib/auth";
import { mediaUrl } from "@/lib/content";
import { deleteContent, saveContent } from "../../../actions/content";

export const metadata: Metadata = { title: "Edit" };

export default async function EditPage({ params }: { params: Promise<{ section: string; id: string }> }) {
  const { db } = await requireAdmin();
  const { section: key, id } = await params;
  if (!isSection(key) || (id !== "new" && !z.uuid().safeParse(id).success)) notFound();
  const { title, one, table, fields } = sections[key];

  let row: Record<string, unknown> = {};
  if (id === "new") {
    const { data } = await db.from(table).select("position").order("position", { ascending: false }).limit(1);
    row = { position: (data?.[0]?.position ?? 0) + 1 };
  } else {
    const { data } = await db.from(table).select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    row = data;
  }

  return (
    <div className="narrow">
      <p><Link href={`/admin/${key}`} prefetch={false}>{title}</Link></p>
      <h1>{id === "new" ? `Add ${one}` : `Edit ${one}`}</h1>
      <AdminForm action={saveContent.bind(null, key, id)} submit="Save">
        {fields.map((field) => <FieldInput field={field} value={row[field.name] as string | null} key={field.name} />)}
        <label>Order<input name="position" type="number" min={0} max={9999} defaultValue={String(row.position)} /></label>
        <label className="check"><input name="published" type="checkbox" defaultChecked={Boolean(row.published)} />{key === "projects" ? "Ready for the website" : "Show on the website"}</label>
      </AdminForm>
      {id !== "new" && <Delete action={deleteContent.bind(null, key, id)} what={`this ${one}`} />}
    </div>
  );
}

function FieldInput({ field, value }: { field: Field; value?: string | null }) {
  const { name, label, kind, required, max, hint } = field;
  const shared = { name, required, maxLength: max, defaultValue: value ?? "" };
  if (kind === "picture") {
    return (
      <div className="stack">
        {value && <Image src={mediaUrl(value)} alt="Current picture" width={240} height={180} className="picture" />}
        <label>{label}<input name={name} type="file" accept="image/jpeg,image/png,image/webp" /></label>
        <span className="muted">JPG, PNG or WebP, at most 3 MB.</span>
        {value && <label className="check"><input name="remove_picture" type="checkbox" />Remove the current picture</label>}
      </div>
    );
  }
  return (
    <label>
      {label}
      {kind === "text" ? <textarea {...shared} /> : <input type={kind === "link" ? "url" : "text"} {...shared} />}
      {hint && <span className="muted">{hint}</span>}
    </label>
  );
}
