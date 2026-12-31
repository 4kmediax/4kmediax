import Link from "next/link";
import { requireAdmin } from "@/lib/admin/session";
import { Logo } from "@/components/site/Logo";
import { logout } from "../actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const link = "flex min-h-11 items-center px-3 text-sm font-medium text-soft hover:text-white";
  return (
    <>
      <header className="border-b border-line bg-ink-deep">
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/admin"><Logo /><span className="sr-only">applications</span></Link>
          <nav aria-label="Admin" className="flex">
            <Link className={link} href="/admin">Applications</Link>
            <Link className={link} href="/admin/audit">Audit log</Link>
            {admin.can("admin") && <Link className={link} href="/admin/settings">Settings</Link>}
          </nav>
          <form action={logout} className="ml-auto flex items-center gap-4 text-sm">
            <span className="text-soft">{admin.name} ({admin.role})</span>
            <button className="link min-h-11">Sign out</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-[90rem] px-5 py-8">{children}</main>
    </>
  );
}
