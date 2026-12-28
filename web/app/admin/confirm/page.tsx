import type { Metadata } from "next";
import Link from "next/link";
import { AdminForm } from "@/components/admin/AdminForm";
import { StartPage } from "@/components/admin/StartPage";
import { confirmLink } from "../actions/account";

export const metadata: Metadata = { title: "Confirm" };

/** Uses the link only after a click, because email programs often open links by themselves. */
export default async function ConfirmPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { type, token } = await searchParams;
  return (
    <StartPage title="Choose your password">
      <AdminForm action={confirmLink} submit="Continue">
        <p>Continue to choose a password for the dashboard.</p>
        <input type="hidden" name="type" value={String(type ?? "")} />
        <input type="hidden" name="token" value={String(token ?? "")} />
      </AdminForm>
      <p className="muted"><Link href="/admin/login">Go to sign in</Link></p>
    </StartPage>
  );
}
