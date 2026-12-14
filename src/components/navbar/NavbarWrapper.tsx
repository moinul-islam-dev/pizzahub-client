"use client";

import { type ReactNode, useEffect, useState } from "react";

export function NavbarWrapper({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className={`group sticky top-0 z-40 w-full border-b transition-all duration-300 ${
        scrolled
          ? "border-border/60 bg-background/85 shadow-xs backdrop-blur-md"
          : "border-transparent bg-background"
      }`}
    >
      {children}
    </header>
  );
}
