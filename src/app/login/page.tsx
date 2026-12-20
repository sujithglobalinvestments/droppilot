import Link from "next/link";

export default function LoginPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "var(--bg)", color: "var(--text)" }}
    >
      <div
        className="w-full max-w-md rounded-xl border p-6 shadow-xs"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="mb-5">
          <div className="text-xl font-bold tracking-tight" style={{ color: "var(--primary)" }}>
            DropPilot
          </div>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Sign in to your Amazon USA &amp; CJdropshipping workspace.
          </p>
        </div>

        <form className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              placeholder="seller@company.com"
              className="w-full rounded-md border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              className="w-full rounded-md border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}
            />
          </div>
          <button
            type="button"
            className="w-full rounded-md py-2 text-sm font-medium text-white cursor-pointer"
            style={{ background: "var(--primary)" }}
          >
            Sign in
          </button>
          <button
            type="button"
            className="w-full rounded-md border py-2 text-sm font-medium cursor-pointer"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          >
            Continue with Google
          </button>
        </form>

        <div className="mt-4 text-xs text-center" style={{ color: "var(--text-muted)" }}>
          Password reset uses Google sign-in or workspace owner reset until email alerts are added.{" "}
          <Link href="/" className="underline" style={{ color: "var(--primary)" }}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

