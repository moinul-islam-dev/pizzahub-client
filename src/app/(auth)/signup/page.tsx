import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignupForm } from "@/components/auth/SignupForm";
import { getCurrentUser } from "@/lib/actions/auth-actions";

interface SignupPageProps {
  searchParams: Promise<{ next?: string; callbackUrl?: string }>;
}

async function SignupInner({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const candidate = params.next ?? params.callbackUrl;
  const redirectTo =
    candidate?.startsWith("/") && !candidate.startsWith("//")
      ? candidate
      : "/dashboard";
  // আগে থেকেই লগইন করা থাকলে সরাসরি ড্যাশবোর্ডে রিডাইরেক্ট করবে
  const session = await getCurrentUser();
  if (session?.user) {
    redirect(redirectTo);
  }

  return (
    <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-14 sm:px-6">
      <div className="w-full max-w-md rounded-[2rem] border border-border/60 bg-card p-7 shadow-sm sm:p-9">
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
          Join PizzaHub
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Customers order wood-fired pies. Vendors sell theirs (Premium unlocks
          pizza creation).
        </p>

        {/* Client-side interactive signup form */}
        <SignupForm redirectTo={redirectTo} />
      </div>
    </section>
  );
}

export default function SignupPage(props: SignupPageProps) {
  return (
    <Suspense
      fallback={
        <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-14 sm:px-6">
          <div className="h-64 w-full max-w-md animate-pulse rounded-[2rem] bg-muted" />
        </section>
      }
    >
      <SignupInner {...props} />
    </Suspense>
  );
}
