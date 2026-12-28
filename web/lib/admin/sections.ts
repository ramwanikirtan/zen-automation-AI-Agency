import { z } from "zod";

// The three kinds of website content that the dashboard edits. One set of pages serves them all.

export interface Field {
  name: string;
  label: string;
  kind: "line" | "text" | "link" | "picture";
  required?: boolean;
  max?: number;
  hint?: string;
}

export interface Section {
  title: string;
  one: string;
  table: "team_members" | "projects" | "faqs";
  heading: string;
  intro: string;
  fields: Field[];
}

export const sections = {
  team: {
    title: "Team",
    one: "team member",
    table: "team_members",
    heading: "name",
    intro: "Shown on the home and About pages in this order. The first person gets the large picture.",
    fields: [
      { name: "name", label: "Name", kind: "line", required: true, max: 120 },
      { name: "role_en", label: "Role in English", kind: "line", required: true, max: 120 },
      { name: "role_hu", label: "Role in Hungarian", kind: "line", max: 120 },
      { name: "quote_en", label: "Quote in English", kind: "text", max: 400, hint: "Optional. Include the quotation marks." },
      { name: "quote_hu", label: "Quote in Hungarian", kind: "text", max: 400 },
      { name: "image_path", label: "Photo", kind: "picture" },
    ],
  },
  projects: {
    title: "Projects",
    one: "project",
    table: "projects",
    heading: "title_en",
    intro: "Shown on the About page in this order. That section appears with the first published project.",
    fields: [
      { name: "title_en", label: "Title in English", kind: "line", required: true, max: 160 },
      { name: "title_hu", label: "Title in Hungarian", kind: "line", max: 160, hint: "Without it, the project is only on the English page." },
      { name: "summary_en", label: "Description in English", kind: "text", max: 2000 },
      { name: "summary_hu", label: "Description in Hungarian", kind: "text", max: 2000 },
      { name: "client", label: "Client", kind: "line", max: 160, hint: "Only with the client’s permission." },
      { name: "url", label: "Link", kind: "link", max: 500, hint: "Starts with https://" },
      { name: "image_path", label: "Picture", kind: "picture" },
    ],
  },
  faqs: {
    title: "Questions",
    one: "question",
    table: "faqs",
    heading: "question_en",
    intro: "Shown on the home and Contact pages in this order. The first one is open.",
    fields: [
      { name: "question_en", label: "Question in English", kind: "line", required: true, max: 200 },
      { name: "question_hu", label: "Question in Hungarian", kind: "line", max: 200, hint: "Without a Hungarian question and answer, it is only on the English pages." },
      { name: "answer_en", label: "Answer in English", kind: "text", required: true, max: 2000 },
      { name: "answer_hu", label: "Answer in Hungarian", kind: "text", max: 2000 },
    ],
  },
} satisfies Record<string, Section>;

export type SectionKey = keyof typeof sections;

export const isSection = (key: string): key is SectionKey => Object.hasOwn(sections, key);

/** Columns that must hold text even when the field is left empty. */
const EMPTY_TEXT = ["role_hu", "title_hu", "summary_en", "summary_hu", "question_hu", "answer_hu"];

export type SaveResult = { values: Record<string, unknown> } | { error: string };

/** Checks a submitted form against the section's fields. Pictures are handled separately. */
export function readFields(section: Section, form: FormData): SaveResult {
  const values: Record<string, unknown> = {};
  for (const field of section.fields) {
    if (field.kind === "picture") continue;
    const value = String(form.get(field.name) ?? "").trim();
    if (field.required && !value) return { error: `${field.label} is missing.` };
    if (field.max && value.length > field.max) return { error: `${field.label} can have at most ${field.max} characters.` };
    if (field.kind === "link" && value && !z.url({ protocol: /^https?$/ }).safeParse(value).success) {
      return { error: `${field.label} must be a full web address that starts with https://` };
    }
    values[field.name] = value || (EMPTY_TEXT.includes(field.name) ? "" : null);
  }
  const position = z.coerce.number().int().min(0).max(9999).safeParse(form.get("position") || 0);
  if (!position.success) return { error: "The order must be a whole number." };
  return { values: { ...values, position: position.data, published: form.get("published") === "on" } };
}

export const PICTURE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const PICTURE_BYTES = 3 * 1024 * 1024;
