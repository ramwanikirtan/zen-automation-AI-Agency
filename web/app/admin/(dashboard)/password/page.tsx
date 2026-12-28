import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/AdminForm";
import { requireAdmin } from "@/lib/auth";
import { changePassword } from "../../actions/account";

export const metadata: Metadata = { title: "Password" };

export default async function PasswordPage() {
  const { user } = await requireAdmin();
  return (
    <div className="narrow">
      <h1>Choose a password</h1>
      <p className="muted">At least 12 characters. A few unrelated words work well. Other devices are signed out.</p>
      <AdminForm action={changePassword} submit="Save password">
        <input type="hidden" name="username" autoComplete="username" value={user.email} readOnly />
        <label>New password<input name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
        <label>The same again<input name="repeat" type="password" autoComplete="new-password" minLength={12} required /></label>
      </AdminForm>
    </div>
  );
}
