"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDES = [
  {
    badge: "Highlights",
    title: "Wood-fired flavor, baked fresh for you",
    img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1600&q=80&auto=format&fit=crop",
  },
  {
    badge: "Wood-Fired Craft",
    title: "Signature pies from local artisan kitchens",
    img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=1600&q=80&auto=format&fit=crop",
  },
  {
    badge: "Hot & Fresh",
    title: "Order in minutes, delivered piping hot",
    img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1600&q=80&auto=format&fit=crop",
  },
];

export default function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);
  const s = SLIDES[i];
  return (
    <section className="mx-auto w-full max-w-5xl px-4 pt-3 pb-12 sm:px-6 md:pt-4 md:pb-16">
      <div className="relative h-[460px] overflow-hidden rounded-[2rem] border border-border/60 shadow-lg sm:h-[540px] md:rounded-[2.25rem] lg:h-[600px]">
        {SLIDES.map((sl, idx) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={sl.img}
            src={sl.img}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${idx === i ? "scale-105 opacity-100" : "opacity-0"}`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/35 to-transparent" />
        <div className="absolute bottom-0 left-0 max-w-xl p-6 text-white sm:p-10">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent-foreground">
            {s.badge}
          </span>
          <h1 className="mt-4 font-heading text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
            {s.title}
          </h1>
          <p className="mt-3 max-w-md text-sm text-white/85 sm:text-base">
            Browse handcrafted Margherita, signature specials and hearty
            meat-lovers pies from verified pizzerias near you.
          </p>
          <Link
            href="/menu"
            className="mt-6 inline-block rounded-full bg-accent px-7 py-3.5 font-bold text-accent-foreground shadow transition hover:brightness-105"
          >
            Explore Our Menu
          </Link>
        </div>
        <div className="absolute bottom-6 right-6 flex gap-2">
          {SLIDES.map((sl, idx) => (
            <button
              type="button"
              key={sl.badge}
              onClick={() => setI(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all ${idx === i ? "w-8 bg-accent" : "w-2.5 bg-white/60 hover:bg-white"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
