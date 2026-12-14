import Link from "next/link";
import { Avatar } from "@/components/navbar/Avatar";
import type { Pizza } from "@/lib/api";
import { money } from "@/lib/api";

export default function PizzaCard({ pizza }: { pizza: Pizza }) {
  return (
    <article className="group rounded-[1.75rem] border border-border/60 bg-card p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pizza.image}
          alt={pizza.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground shadow">
          {pizza.category}
        </span>
      </div>
      <div className="px-2 pb-2 pt-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading text-lg font-bold leading-tight">
            {pizza.name}
          </h3>
          <span className="font-mono text-base font-bold text-primary">
            {money(pizza.price)}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {pizza.description}
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <Avatar
            src={pizza.vendorImage}
            name={pizza.vendorName}
            size="h-6 w-6"
          />
          by{" "}
          <span className="text-foreground">
            {pizza.vendorName || "PizzaHub Kitchen"}
          </span>
        </p>
        <div className="mt-4 flex gap-2">
          <Link
            href={`/pizza/${pizza._id}`}
            className="flex-1 rounded-full bg-primary px-4 py-2.5 text-center text-sm font-bold text-primary-foreground transition hover:opacity-90"
          >
            Order Now
          </Link>
          <Link
            href={`/pizza/${pizza._id}`}
            className="flex-1 rounded-full bg-secondary px-4 py-2.5 text-center text-sm font-bold text-secondary-foreground transition hover:opacity-80"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}

export function PizzaSkeleton() {
  return (
    <div className="animate-pulse rounded-[1.75rem] border border-border/60 bg-card p-3">
      <div className="aspect-[4/3] rounded-2xl bg-muted" />
      <div className="space-y-3 px-2 py-4">
        <div className="h-5 w-2/3 rounded bg-muted" />
        <div className="h-4 w-full rounded bg-muted" />
        <div className="h-10 w-full rounded-full bg-muted" />
      </div>
    </div>
  );
}
