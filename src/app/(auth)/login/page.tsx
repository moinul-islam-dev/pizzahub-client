import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/actions/auth-actions";

interface LoginPageProps {
  searchParams: Promise<{ next?: string; callbackUrl?: string }>;
}

async function LoginInner({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const candidate = params.next ?? params.callbackUrl;
  const redirectTo =
    candidate?.startsWith("/") && !candidate.startsWith("//")
      ? candidate
      : "/dashboard";

  // যদি ইউজার আগে থেকেই লগইন করা থাকে, তবে সরাসরি ড্যাশবোর্ড/টার্গেট পেজে পাঠিয়ে দেবে
  const session = await getCurrentUser();
  if (session?.user) {
    redirect(redirectTo);
  }

  return (
    <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-14 sm:px-6">
      <div className="w-full max-w-md rounded-[2rem] border border-border/60 bg-card p-7 shadow-sm sm:p-9">
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
          Welcome back
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold">
          Sign in to PizzaHub
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Order hot &amp; fresh, or manage your pizzeria.
        </p>

        {/* Client-side interactive login form */}
        <LoginForm redirectTo={redirectTo} />
      </div>
    </section>
  );
}

export default function LoginPage(props: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-14 sm:px-6">
          <div className="h-64 w-full max-w-md animate-pulse rounded-[2rem] bg-muted" />
        </section>
      }
    >
      <LoginInner {...props} />
    </Suspense>
  );
}
