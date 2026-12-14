import { ArrowRight01Icon, Pizza01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-16 sm:px-6 sm:py-20">
      <div className="w-full max-w-lg rounded-[2rem] border border-border/60 bg-card p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-accent text-accent-foreground shadow-sm">
          <HugeiconsIcon icon={Pizza01Icon} size={36} />
        </span>

        <p className="mt-6 font-mono text-sm font-bold tracking-widest text-primary">
          404
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">
          This slice doesn&apos;t exist
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you&apos;re looking for has been eaten, moved, or never made
          it out of the oven. Let&apos;s get you back to something hot &amp;
          fresh.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            Back to Home
            <HugeiconsIcon icon={ArrowRight01Icon} size={17} />
          </Link>
          <Link
            href="/menu"
            className="inline-flex items-center justify-center rounded-full bg-secondary px-6 py-3 font-bold text-secondary-foreground transition hover:opacity-80"
          >
            Browse Menu
          </Link>
        </div>
      </div>
    </section>
  );
}
