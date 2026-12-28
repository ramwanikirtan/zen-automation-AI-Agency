"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/admin/AdminForm";
import { isStatus } from "@/lib/admin/leads";
import { requireAdmin } from "@/lib/auth";

export async function changeStatus(id: string, form: FormData) {
  const { db } = await requireAdmin();
  const status = form.get("status");
  if (!z.uuid().safeParse(id).success || !isStatus(status)) return;
  await db.from("leads").update({ status }).eq("id", id).throwOnError();
  refresh();
}

export async function addNote(leadId: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const body = String(form.get("body") ?? "").trim();
  if (!body) return { error: "The note is empty." };
  if (body.length > 5000) return { error: "A note can have at most 5000 characters." };
  const { error } = await db.from("lead_notes").insert({ lead_id: leadId, body });
  if (error) return { error: "The note could not be saved." };
  refresh();
  return { saved: Date.now() };
}

export async function deleteNote(id: string) {
  const { db } = await requireAdmin();
  if (!z.uuid().safeParse(id).success) return;
  await db.from("lead_notes").delete().eq("id", id).throwOnError();
  refresh();
}

/** Permanently deletes every lead and note of one email address. */
export async function deletePerson(email: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const key = email.trim().toLowerCase();
  if (!key || String(form.get("confirm") ?? "").trim().toLowerCase() !== key) {
    return { error: "Type the same email address to confirm." };
  }
  const { data, error } = await db.from("leads").delete().eq("email_key", key).select("id");
  if (error) return { error: "Nothing was deleted, because the database did not answer. Please try again." };
  redirect(`/admin/privacy?deleted=${data.length}`);
}
