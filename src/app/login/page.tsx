import Link from "next/link";
import { signIn, signUp } from "./actions";
import { Logo } from "@/components/logo";

// Every request reads the signed-in user or a private link, so this route renders per request.
export const instant = false;

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const mode = sp.mode === "signup" ? "signup" : "signin";
  const error = typeof sp.error === "string" ? sp.error : null;
  const notice = typeof sp.notice === "string" ? sp.notice : null;
  const next = typeof sp.next === "string" ? sp.next : "/admin";

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="card w-full max-w-sm">
        <Logo />
        <h1 className="mt-6 mb-1 text-2xl font-semibold tracking-tight">
          {mode === "signup" ? "Create your account" : "Sign in to Quotes"}
        </h1>
        <p className="mb-6 text-sm text-slate">For the Beacon Originals team only.</p>

        {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {notice && <p className="mb-4 rounded-lg bg-ivory p-3 text-sm text-navy">{notice}</p>}

        <form action={mode === "signup" ? signUp : signIn} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={next} />
          {mode === "signup" && (
            <label className="label">
              Your name
              <input name="full_name" required className="field" autoComplete="name" />
            </label>
          )}
          <label className="label">
            Email
            <input name="email" type="email" required className="field" autoComplete="email" />
          </label>
          <label className="label">
            Password
            <input
              name="password"
              type="password"
              required
              minLength={8}
              className="field"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
            />
          </label>
          <button className="btn mt-2">{mode === "signup" ? "Create account" : "Sign in"}</button>
        </form>

        <p className="mt-6 text-sm text-slate">
          {mode === "signup" ? (
            <Link href="/login" className="text-blue-ink underline">Have an account? Sign in</Link>
          ) : (
            <Link href="/login?mode=signup" className="text-blue-ink underline">New to the team? Create an account</Link>
          )}
        </p>
      </div>
    </main>
  );
}
