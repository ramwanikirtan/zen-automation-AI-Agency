import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { LogoMark } from "@/components/home/Icon";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "../actions/account";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Every page below checks this again for itself.
  const { user } = await requireAdmin();
  return (
    <>
      <header className="bar">
        <div className="wide">
          <Link className="brand" href="/admin" prefetch={false}><LogoMark />Zen Automation</Link>
          <AdminNav />
          <details className="account">
            <summary>Account</summary>
            <div>
              <p className="muted">{user.email}</p>
              <Link href="/admin/password" prefetch={false}>Change password</Link>
              <a href="/" target="_blank">Open website</a>
              <form action={signOut}><button>Sign out</button></form>
            </div>
          </details>
        </div>
      </header>
      <main className="wide">{children}</main>
    </>
  );
}
