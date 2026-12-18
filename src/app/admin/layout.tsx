import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";
import { Logo } from "@/components/logo";

// Every request reads the signed-in user or a private link, so this route renders per request.
export const instant = false;

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const session = await getSessionProfile();
  if (!session) redirect("/login");

  if (session.role === "pending") {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <div className="card max-w-md">
          <Logo />
          <h1 className="mt-6 text-2xl font-semibold">Waiting for approval</h1>
          <p className="mt-2 text-slate">
            You&apos;re signed in as {session.user.email}. An owner needs to approve your account
            before you can see quotes or prices.
          </p>
          <form action={signOut} className="mt-6">
            <button className="btn-ghost">Sign out</button>
          </form>
        </div>
      </main>
    );
  }

  const isOwner = session.role === "owner";
  const nav = [
    { href: "/admin", label: "Quotes" },
    ...(isOwner
      ? [
          { href: "/admin/settings/services", label: "Services & prices" },
          { href: "/admin/settings/client-types", label: "Client types" },
          { href: "/admin/settings/wording", label: "Wording" },
          { href: "/admin/settings/company", label: "Company" },
          { href: "/admin/team", label: "Team" },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen">
      <header className="bg-navy text-ivory">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <Link href="/admin" className="flex items-center gap-3">
            <Logo dark />
            <span className="text-grey">Quotes</span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-grey">
              {session.profile?.full_name ?? session.user.email} · {session.role}
            </span>
            <form action={signOut}>
              <button className="min-h-11 rounded-full border border-navy-line px-4 hover:border-grey">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-8" aria-label="Admin">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="whitespace-nowrap rounded-full px-4 py-2 text-sm text-grey hover:bg-navy-2 hover:text-ivory"
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
