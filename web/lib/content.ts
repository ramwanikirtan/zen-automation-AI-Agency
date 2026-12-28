import "server-only";
import { createClient } from "@supabase/supabase-js";
import { homeEn, type Question, type TeamMember } from "@/content/home";

/** Refreshed as soon as something is saved in the dashboard. */
export const CONTENT_TAG = "content";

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

/** Team and questions for the home page. Without a database (in the design tests) it uses the design's own text. */
export async function getHomeContent(): Promise<{ members: TeamMember[]; items: Question[] }> {
  const db = publicClient();
  if (!db) return { members: homeEn.team.members, items: homeEn.faq.items };
  const [team, faqs] = await Promise.all([
    db.from("team_members").select("name, role_en, quote_en, image_path").eq("published", true).order("position").order("created_at"),
    db.from("faqs").select("question_en, answer_en").eq("published", true).order("position").order("created_at"),
  ]);
  // Failing here makes Next.js keep showing the last good page.
  if (team.error) throw new Error(`The team could not be read: ${team.error.message}`);
  if (faqs.error) throw new Error(`The questions could not be read: ${faqs.error.message}`);
  return {
    members: team.data.map((row) => ({
      name: row.name,
      role: row.role_en,
      quote: row.quote_en ?? undefined,
      photo: row.image_path ? mediaUrl(row.image_path) : undefined,
    })),
    items: faqs.data.map((row) => ({ question: row.question_en, answer: row.answer_en })),
  };
}
