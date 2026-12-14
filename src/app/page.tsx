"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Hero from "@/components/Hero";
import PizzaCard, { PizzaSkeleton } from "@/components/PizzaCard";
import { api, type Pizza } from "@/lib/api";

const CATS = [
  {
    name: "Classic",
    desc: "Margherita, Pepperoni & timeless favorites",
    img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=900&q=80&auto=format&fit=crop",
  },
  {
    name: "Signature",
    desc: "Chef specials & gourmet wood-fired pies",
    img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=80&auto=format&fit=crop",
  },
  {
    name: "Veggie",
    desc: "Organic farm vegetables, garden fresh",
    img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&q=80&auto=format&fit=crop",
  },
  {
    name: "Meat Lovers",
    desc: "BBQ chicken, beef & smoked sausage",
    img: "https://images.unsplash.com/photo-1506354666786-959d6d497f1a?w=900&q=80&auto=format&fit=crop",
  },
  {
    name: "Combos",
    desc: "Pizza & sides value deals for sharing",
    img: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=900&q=80&auto=format&fit=crop",
  },
];

export default function Home() {
  const [pizzas, setPizzas] = useState<Pizza[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ items: Pizza[] }>("/api/pizzas?limit=8")
      .then((d) => setPizzas(d.items))
      .catch((e) => {
        setError(e.message);
        setPizzas([]);
      });
  }, []);
  const popular = pizzas
    ? [...pizzas].sort((a, b) => b.price - a.price).slice(0, 4)
    : null;

  return (
    <>
      <Hero />
      <section className="mx-auto w-full max-w-5xl px-4 pb-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
              Featured
            </span>
            <h2 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
              Fresh from the oven
            </h2>
          </div>
          <Link
            href="/menu"
            className="shrink-0 rounded-full bg-secondary px-5 py-2.5 text-sm font-bold hover:opacity-80"
          >
            View all
          </Link>
        </div>
        {error && (
          <p className="mt-6 rounded-3xl border border-border/60 bg-card p-6 text-center text-muted-foreground">
            Couldn&apos;t load pizzas right now. Please try again shortly.
          </p>
        )}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(
            (pizzas === null
              ? Array.from({ length: 4 })
              : pizzas.slice(0, 4)) as (Pizza | null)[]
          ).map((p, i) =>
            p ? <PizzaCard key={p._id} pizza={p} /> : <PizzaSkeleton key={i} />,
          )}
        </div>
        {pizzas?.length === 0 && !error && (
          <p className="mt-6 text-center text-muted-foreground">
            No approved pizzas yet — check back soon as kitchens add new pies.
          </p>
        )}
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 pb-14 sm:px-6">
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
          Categories
        </span>
        <h2 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
          Find your slice
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATS.slice(0, 5).map((c) => (
            <Link
              key={c.name}
              href={`/menu?category=${encodeURIComponent(c.name)}`}
              className="group overflow-hidden rounded-[1.75rem] border border-border/60 bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="aspect-[16/9] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.img}
                  alt={c.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="p-5">
                <h3 className="font-heading text-xl font-bold">{c.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
              </div>
            </Link>
          ))}
          <Link
            href="/menu"
            className="grid place-items-center rounded-[1.75rem] bg-primary p-8 text-center text-primary-foreground transition hover:opacity-90"
          >
            <span>
              <span className="block font-heading text-2xl font-extrabold">
                Browse the full menu
              </span>
              <span className="mt-2 block text-sm opacity-85">
                Every approved pizza, in one place →
              </span>
            </span>
          </Link>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6">
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
          Popular
        </span>
        <h2 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
          Most loved right now
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(
            (popular === null
              ? Array.from({ length: 4 })
              : popular) as (Pizza | null)[]
          ).map((p, i) =>
            p ? <PizzaCard key={p._id} pizza={p} /> : <PizzaSkeleton key={i} />,
          )}
        </div>
      </section>
    </>
  );
}
