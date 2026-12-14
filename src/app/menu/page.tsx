"use client";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import PizzaCard, { PizzaSkeleton } from "@/components/PizzaCard";
import { api, CATEGORIES, type Pizza } from "@/lib/api";

function MenuInner() {
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState(params.get("category") || "All");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{
    items: Pizza[];
    total: number;
    pages: number;
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setData(null);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "12", sort });
    if (debounced) qs.set("search", debounced);
    if (category !== "All") qs.set("category", category);
    if (min) qs.set("minPrice", min);
    if (max) qs.set("maxPrice", max);
    api<{ items: Pizza[]; total: number; pages: number }>(`/api/pizzas?${qs}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [debounced, category, min, max, sort, page]);

  const inputCls =
    "w-full rounded-full border border-border/60 bg-card px-4 py-3 text-sm outline-none focus:border-primary";
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
        Browse Menu
      </span>
      <h1 className="mt-3 font-heading text-4xl font-extrabold">
        All approved pizzas
      </h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Every pizza here is baked by a verified PizzaHub kitchen and approved by
        our team.
      </p>

      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            <HugeiconsIcon icon={Search01Icon} size={18} />
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by pizza name or ingredients…"
            className={`${inputCls} pl-11`}
          />
        </div>
        <div className="flex gap-2">
          <input
            value={min}
            onChange={(e) => {
              setMin(e.target.value);
              setPage(1);
            }}
            type="number"
            min="0"
            placeholder="Min $"
            className={inputCls}
          />
          <input
            value={max}
            onChange={(e) => {
              setMax(e.target.value);
              setPage(1);
            }}
            type="number"
            min="0"
            placeholder="Max $"
            className={inputCls}
          />
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="w-44 shrink-0 rounded-full border border-border/60 bg-card px-4 py-3 text-sm outline-none focus:border-primary"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            type="button"
            key={c}
            onClick={() => {
              setCategory(c);
              setPage(1);
            }}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${category === c ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:opacity-80"}`}
          >
            {c}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-8 rounded-3xl border border-border/60 bg-card p-6 text-center text-destructive">
          Failed to load menu: {error}
        </p>
      )}
      {!error && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(
            (data === null
              ? Array.from({ length: 6 })
              : data.items) as (Pizza | null)[]
          ).map((p, i) =>
            p ? <PizzaCard key={p._id} pizza={p} /> : <PizzaSkeleton key={i} />,
          )}
        </div>
      )}
      {data && data.items.length === 0 && !error && (
        <div className="mt-8 rounded-[2rem] border border-border/60 bg-card p-10 text-center">
          <p className="font-heading text-xl font-bold">
            No pizzas match your filters
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different search or category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setMin("");
              setMax("");
            }}
            className="mt-4 rounded-full bg-primary px-6 py-2.5 font-bold text-primary-foreground"
          >
            Clear filters
          </button>
        </div>
      )}
      {data && data.pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="rounded-full bg-secondary px-5 py-2.5 font-bold disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-mono text-sm">
            Page {page} / {data.pages}
          </span>
          <button
            type="submit"
            disabled={page >= data.pages}
            onClick={() => setPage(page + 1)}
            className="rounded-full bg-secondary px-5 py-2.5 font-bold disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="h-10 w-56 animate-pulse rounded bg-muted" />
        </section>
      }
    >
      <MenuInner />
    </Suspense>
  );
}
