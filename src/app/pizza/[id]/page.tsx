"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Avatar } from "@/components/navbar/Avatar";
import { ApiError, api, money, type Pizza } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

function PizzaDetailInner() {
  const params = useParams();
  const id = String(params.id || "");
  const [pizza, setPizza] = useState<Pizza | null>(null);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");
  const [placing, setPlacing] = useState(false);
  const { data } = useSession();
  const router = useRouter();

  useEffect(() => {
    api<Pizza>(`/api/pizzas/${id}`)
      .then(setPizza)
      .catch((e) => setError(e.message));
  }, [id]);

  const order = async () => {
    if (!data?.user) {
      router.push(`/login?next=/pizza/${id}`);
      return;
    }
    setPlacing(true);
    try {
      await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({ pizzaId: id, quantity: qty, notes }),
      });
      toast.success("Order placed! The kitchen will confirm shortly.");
      router.push("/dashboard?view=my-orders");
    } catch (e) {
      toast.error(
        e instanceof ApiError && e.status === 401
          ? "Please sign in to order"
          : e instanceof Error
            ? e.message
            : "Order failed",
      );
      if (e instanceof ApiError && e.status === 401)
        router.push(`/login?next=/pizza/${id}`);
    } finally {
      setPlacing(false);
    }
  };

  if (error)
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="rounded-[2rem] border border-border/60 bg-card p-10 text-center">
          <h1 className="font-heading text-2xl font-bold">Pizza not found</h1>
          <p className="mt-2 text-muted-foreground">{error}</p>
          <Link
            href="/menu"
            className="mt-5 inline-block rounded-full bg-primary px-6 py-2.5 font-bold text-primary-foreground"
          >
            Back to menu
          </Link>
        </div>
      </section>
    );
  if (!pizza)
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="h-96 animate-pulse rounded-[2rem] bg-muted" />
      </section>
    );

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-[2rem] border border-border/60 shadow-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={pizza.image}
            alt={pizza.name}
            className="aspect-[4/3] h-full w-full object-cover lg:aspect-auto lg:h-full"
          />
          <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
            {pizza.category}
          </span>
        </div>
        <div>
          <h1 className="font-heading text-4xl font-extrabold">{pizza.name}</h1>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <Avatar
              src={pizza.vendorImage}
              name={pizza.vendorName}
              size="h-8 w-8"
            />
            by{" "}
            <span className="text-foreground">
              {pizza.vendorName || "PizzaHub Kitchen"}
            </span>
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {pizza.description}
          </p>
          <p className="mt-4 font-mono text-3xl font-bold text-primary">
            {money(pizza.price)}
          </p>

          <div className="mt-8 rounded-[1.75rem] border border-border/60 bg-card p-5">
            <div className="flex items-center justify-between gap-4">
              <span className="font-bold">Quantity</span>
              <span className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="grid h-10 w-10 place-items-center rounded-full bg-secondary font-bold"
                >
                  −
                </button>
                <span className="w-8 text-center font-mono font-bold">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty(Math.min(50, qty + 1))}
                  className="grid h-10 w-10 place-items-center rounded-full bg-secondary font-bold"
                >
                  +
                </button>
              </span>
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Size / crust notes (optional) — e.g. Large, thin crust, extra cheese"
              className="mt-4 w-full rounded-3xl border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="font-mono text-xl font-bold">
                {money(pizza.price * qty)}
              </span>
            </div>
            <button
              type="button"
              onClick={order}
              disabled={placing}
              className="mt-4 w-full rounded-full bg-primary py-3.5 font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              {placing
                ? "Placing order…"
                : data?.user
                  ? "Place Order"
                  : "Sign in to Order"}
            </button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Demo Payment / Cash on Delivery — no real online payment is
              charged for food orders.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function PizzaDetail() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="h-96 animate-pulse rounded-[2rem] bg-muted" />
        </section>
      }
    >
      <PizzaDetailInner />
    </Suspense>
  );
}
