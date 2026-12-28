import "server-only";
import { createClient } from "@supabase/supabase-js";
import { homeEn, type HomeContent } from "@/content/home";
import { homeHu } from "@/content/home.hu";
import type { Language } from "@/content/site";

/** Refreshed as soon as something is saved in the dashboard. */
export const CONTENT_TAG = "content";

export interface Project {
  title: string;
  summary: string;
  client?: string;
  url?: string;
  picture?: string;
}

/** Reads with the public key, so drafts can never reach the website. Answers are kept for an hour. */
function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { tags: [CONTENT_TAG], revalidate: 3600 } }) },
  });
}

export const mediaUrl = (path: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${path}`;
const picture = (path: string | null) => (path ? mediaUrl(path) : undefined);

/** Failing makes Next.js keep showing the last good page. */
function rows<T>(what: string, { data, error }: { data: T[] | null; error: { message: string } | null }): T[] {
  if (error || !data) throw new Error(`The ${what} could not be read: ${error?.message}`);
  return data;
}

/**
 * The words of the home page, with the team and questions from the dashboard. Without a
 * database (in the design tests) it uses the text in the content folder.
 */
export async function getHome(language: Language): Promise<HomeContent> {
  const home = language === "hu" ? homeHu : homeEn, db = publicClient();
  if (!db) return home;
  const [team, faqs] = await Promise.all([
    db.from("team_members").select("name, role_en, role_hu, quote_en, quote_hu, image_path").eq("published", true).order("position").order("created_at"),
    db.from("faqs").select("question_en, question_hu, answer_en, answer_hu").eq("published", true).order("position").order("created_at"),
  ]);
  return {
    ...home,
    team: {
      ...home.team,
      members: rows("team", team).map((row) => ({
        name: row.name,
        role: (language === "hu" && row.role_hu) || row.role_en,
        quote: (language === "hu" ? row.quote_hu : row.quote_en) ?? undefined,
        photo: picture(row.image_path),
      })),
    },
    faq: {
      ...home.faq,
      // A question without a translation is left out of the Hungarian pages.
      items: rows("questions", faqs)
        .map((row) => ({ question: row[`question_${language}`], answer: row[`answer_${language}`] }))
        .filter((item) => item.question && item.answer),
    },
  };
}

/** Published projects. One without a title in this language is left out. */
export async function getProjects(language: Language): Promise<Project[]> {
  const db = publicClient();
  if (!db) return [];
  const projects = await db.from("projects").select("title_en, title_hu, summary_en, summary_hu, client, url, image_path")
    .eq("published", true).order("position").order("created_at");
  return rows("projects", projects)
    .map((row) => ({
      title: row[`title_${language}`],
      summary: row[`summary_${language}`],
      client: row.client ?? undefined,
      url: row.url ?? undefined,
      picture: picture(row.image_path),
    }))
    .filter((project) => project.title);
}
