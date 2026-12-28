import type { Metadata } from "next";
import Link from "next/link";
import { AdminForm } from "@/components/admin/AdminForm";
import { StartPage } from "@/components/admin/StartPage";
import { signIn } from "../actions/account";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <StartPage title="Sign in">
      <AdminForm action={signIn} submit="Sign in">
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      </AdminForm>
      <p className="muted"><Link href="/admin/forgot">Forgot your password?</Link></p>
    </StartPage>
  );
}
