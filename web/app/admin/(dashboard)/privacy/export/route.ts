import { LEAD_COLUMNS } from "@/lib/admin/leads";
import { requireAdmin } from "@/lib/auth";

/** Downloads everything stored about one person as a readable file. */
export async function POST(request: Request) {
  const { db } = await requireAdmin();
  const email = String((await request.formData()).get("email") ?? "").trim().toLowerCase();
  const { data, error } = await db
    .from("leads")
    .select(`${LEAD_COLUMNS}, chat, lead_notes(body, created_at)`)
    .eq("email_key", email)
    .order("created_at");
  if (error) return new Response("The data could not be read. Please try again.", { status: 502 });
  return new Response(JSON.stringify({ email, exported_at: new Date().toISOString(), leads: data }, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="personal-data.json"',
      "Cache-Control": "no-store",
    },
  });
}
