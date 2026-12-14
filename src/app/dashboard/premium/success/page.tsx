"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { refreshSession } from "@/lib/auth-client";

function Inner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const [state, setState] = useState<"verifying" | "done" | "failed">(
    "verifying",
  );
  const [msg, setMsg] = useState("");
  const router = useRouter();

  const verify = useCallback(async () => {
    if (!sessionId) {
      setState("failed");
      setMsg("Missing Stripe session ID.");
      return;
    }
    setState("verifying");
    try {
      const r = await api<{ verified: boolean; premium: boolean }>(
        "/api/stripe/verify-payment",
        {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        },
      );
      if (r.verified && r.premium) {
        await refreshSession();
        router.refresh();
        setState("done");
        toast.success("Premium activated!");
      } else {
        setState("failed");
        setMsg("Payment could not be verified yet.");
      }
    } catch (e) {
      setState("failed");
      setMsg(e instanceof Error ? e.message : "Verification failed");
    }
  }, [sessionId, router]);

  useEffect(() => {
    verify();
  }, [verify]);

  return (
    <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-md rounded-[2rem] border border-border/60 bg-card p-8 text-center shadow-sm">
        {state === "verifying" && (
          <>
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-secondary border-t-primary" />
            <h1 className="mt-5 font-heading text-2xl font-extrabold">
              Verifying your payment…
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Confirming with Stripe on our server. Don&apos;t close this page.
            </p>
          </>
        )}
        {state === "done" && (
          <>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent font-heading text-2xl font-extrabold text-accent-foreground">
              ✓
            </span>
            <h1 className="mt-5 font-heading text-2xl font-extrabold">
              Premium activated!
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Lifetime Premium is now active on your vendor account. You can
              create pizzas right away — no need to log out.
            </p>
            <Link
              href="/dashboard?view=add-pizza"
              className="mt-6 inline-block rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground"
            >
              Add your first pizza
            </Link>
          </>
        )}
        {state === "failed" && (
          <>
            <h1 className="font-heading text-2xl font-extrabold">
              Verification didn&apos;t complete
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {msg} Payment is only activated after successful server
              verification — you can safely retry.
            </p>
            <button
              type="button"
              onClick={verify}
              className="mt-6 rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground"
            >
              Retry verification
            </button>
            <p className="mt-3">
              <Link
                href="/dashboard?view=premium"
                className="text-sm font-bold text-primary"
              >
                Back to Premium status
              </Link>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
export default function PremiumSuccessPage() {
  return (
    <Suspense
      fallback={
        <p className="p-16 text-center text-muted-foreground">Loading…</p>
      }
    >
      <Inner />
    </Suspense>
  );
}
