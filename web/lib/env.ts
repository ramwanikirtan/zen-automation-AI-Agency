import "server-only";

type ServerVariable =
  | "NEXT_PUBLIC_SUPABASE_URL"
  | "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
  | "SUPABASE_SECRET_KEY"
  | "SITE_URL"
  | "RESEND_API_KEY"
  | "EMAIL_FROM"
  | "LEAD_NOTIFY_EMAIL"
  | "RATE_LIMIT_SALT";

export function env(name: ServerVariable): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing. Add it to web/.env.local (see .env.example).`);
  return value;
}
