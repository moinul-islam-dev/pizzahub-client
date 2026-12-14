"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { signIn, signInSocial } from "@/lib/actions/auth-actions";
import { refreshSession } from "@/lib/auth-client";

export function LoginForm({
  redirectTo = "/dashboard",
}: {
  redirectTo?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await signIn({ email, password }); // Server Action
    setBusy(false);

    if (!res.success) {
      return toast.error(res.message || "Sign in failed");
    }

    await refreshSession(); // immediate Navbar/Dashboard sync
    toast.success("Welcome back!");
    // replace (not push): back button must not return to the login form,
    // whose server guard would bounce again. No router.refresh() after
    // navigation — it races/cancels the in-flight route change.
    router.replace(redirectTo);
  };

  const google = async () => {
    const res = await signInSocial("google", redirectTo); // Server Action -> OAuth URL
    if (res.success && res.url) {
      window.location.href = res.url;
    } else {
      toast.error(res.message || "Google sign-in failed");
    }
  };

  const cls =
    "w-full rounded-full border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary";

  return (
    <form onSubmit={submit} className="mt-6">
      <label className="block text-sm font-bold">
        Email
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${cls} mt-1.5`}
          placeholder="you@example.com"
        />
      </label>

      <label className="mt-4 block text-sm font-bold">
        Password
        <input
          required
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`${cls} mt-1.5`}
          placeholder="Your password"
        />
      </label>

      <button
        type="submit"
        disabled={busy}
        className="mt-6 w-full cursor-pointer rounded-full bg-primary py-3.5 font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Signing in…" : "Sign In"}
      </button>

      <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <button
        type="button"
        onClick={google}
        className="w-full cursor-pointer rounded-full border border-border bg-background py-3.5 font-bold transition hover:bg-secondary"
      >
        Continue with Google
      </button>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link
          href={
            redirectTo === "/dashboard"
              ? "/signup"
              : `/signup?next=${encodeURIComponent(redirectTo)}`
          }
          className="font-bold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
