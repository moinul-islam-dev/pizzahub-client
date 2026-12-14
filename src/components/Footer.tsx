import {
  CallIcon,
  Clock01Icon,
  Location01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mx-auto w-full max-w-5xl px-4 pb-8 sm:px-6">
      <div className="overflow-hidden rounded-[2rem] border border-border/60 bg-secondary/85 dark:bg-card md:rounded-[2.5rem]">
        <div className="flex flex-col items-center justify-between gap-4 border-b border-border/60 px-6 py-6 text-center sm:flex-row sm:text-left lg:px-8">
          <p className="font-heading text-lg font-bold">
            Order hot &amp; fresh on +880 1700-000000
          </p>
          <Link
            href="/menu"
            className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            Explore Our Menu
          </Link>
        </div>
        <div className="grid gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <span className="grid h-20 w-20 place-items-center rounded-full bg-accent text-center font-heading text-sm font-extrabold leading-tight text-accent-foreground shadow">
              PizzaHub
              <span className="block text-[8px] font-semibold">
                hot &amp; fresh slice
              </span>
            </span>
            <p className="mt-4 text-sm text-muted-foreground">
              Handcrafted, wood-fired pizzas from trusted local pizzerias —
              baked to order and delivered hot.
            </p>
          </div>
          <div>
            <h4 className="font-heading font-bold">Contact &amp; Hours</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <HugeiconsIcon icon={CallIcon} size={15} /> +880 1700-000000
              </li>
              <li className="flex items-center gap-2">
                <HugeiconsIcon icon={Location01Icon} size={15} /> 12 Artisan
                Lane, Dhaka
              </li>
              <li className="flex items-center gap-2">
                <HugeiconsIcon icon={Clock01Icon} size={15} /> Sat–Thu · 11am –
                11pm
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              <li>
                <Link className="hover:text-primary" href="/">
                  Home
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary" href="/menu">
                  Browse Menu
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-primary"
                  href="/menu?category=Signature"
                >
                  Signature Pizzas
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-primary"
                  href="/menu?category=Combos"
                >
                  Combos
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold">Account</h4>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              <li>
                <Link className="hover:text-primary" href="/signup">
                  Become a Vendor
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary" href="/login">
                  Sign In
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary" href="/dashboard">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-primary"
                  href="/dashboard?view=profile"
                >
                  Profile Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-border/60 px-6 py-4 text-xs text-muted-foreground lg:px-8">
          <p>© 2026 PizzaHub. All rights reserved.</p>
          <span className="flex gap-2">
            {["f", "in", "ig", "x"].map((s) => (
              <span
                key={s}
                className="grid h-8 w-8 place-items-center rounded-full bg-card font-bold text-primary shadow-sm"
              >
                {s}
              </span>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
