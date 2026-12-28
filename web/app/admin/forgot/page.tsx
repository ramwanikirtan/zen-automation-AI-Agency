import type { Metadata } from "next";
import Link from "next/link";
import { AdminForm } from "@/components/admin/AdminForm";
import { StartPage } from "@/components/admin/StartPage";
import { requestPassword } from "../actions/account";

export const metadata: Metadata = { title: "New password" };

export default function ForgotPage() {
  return (
    <StartPage title="Get a new password">
      <AdminForm action={requestPassword} submit="Email me a link">
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
      </AdminForm>
      <p className="muted"><Link href="/admin/login">Back to sign in</Link></p>
    </StartPage>
  );
}
