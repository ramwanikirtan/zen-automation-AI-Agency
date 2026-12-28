"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/admin/AdminForm";
import { isSection, PICTURE_BYTES, PICTURE_TYPES, readFields, sections } from "@/lib/admin/sections";
import { requireAdmin } from "@/lib/auth";
import { CONTENT_TAG } from "@/lib/content";

/** Saves a new entry (id is "new") or changes an existing one. */
export async function saveContent(key: string, id: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  if (!isSection(key) || (id !== "new" && !z.uuid().safeParse(id).success)) return { error: "This entry does not exist." };
  const { table, fields } = sections[key];
  const read = readFields(sections[key], form);
  if ("error" in read) return read;
  const { values } = read;

  let oldPicture: string | null = null, newPicture: string | null = null;
  if (fields.some((field) => field.kind === "picture")) {
    if (id !== "new") {
      const { data } = await db.from(table).select("image_path").eq("id", id).single();
      oldPicture = (data as { image_path: string | null } | null)?.image_path ?? null;
    }
    const file = form.get("image_path");
    if (file instanceof File && file.size) {
      const ending = PICTURE_TYPES[file.type];
      if (!ending) return { error: "The picture must be a JPG, PNG or WebP file." };
      if (file.size > PICTURE_BYTES) return { error: "The picture can be at most 3 MB." };
      newPicture = `${key}/${randomUUID()}.${ending}`;
      const upload = await db.storage.from("media").upload(newPicture, file, { contentType: file.type, cacheControl: "31536000" });
      if (upload.error) return { error: "The picture could not be uploaded." };
      values.image_path = newPicture;
    } else if (form.get("remove_picture") === "on") {
      values.image_path = null;
    }
  }

  const saved = await (id === "new" ? db.from(table).insert(values) : db.from(table).update(values).eq("id", id)).select("id");
  if (saved.error || !saved.data.length) {
    if (newPicture) await db.storage.from("media").remove([newPicture]);
    return { error: "The entry could not be saved. Please try again." };
  }
  if (oldPicture && "image_path" in values) await db.storage.from("media").remove([oldPicture]);
  updateTag(CONTENT_TAG);
  redirect(`/admin/${key}?note=saved`);
}

export async function deleteContent(key: string, id: string) {
  const { db } = await requireAdmin();
  if (!isSection(key) || !z.uuid().safeParse(id).success) return;
  const { data } = await db.from(sections[key].table).delete().eq("id", id).select("*").throwOnError();
  const picture = (data?.[0] as { image_path?: string | null } | undefined)?.image_path;
  if (picture) await db.storage.from("media").remove([picture]);
  updateTag(CONTENT_TAG);
  redirect(`/admin/${key}?note=deleted`);
}
