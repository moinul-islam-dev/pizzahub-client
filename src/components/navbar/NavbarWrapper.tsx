"use client";

import { type ReactNode, useEffect, useState } from "react";

export function NavbarWrapper({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className={`group sticky top-0 z-40 transition-all duration-500 ease-in-out ${
        scrolled
          ? "bg-background/85 shadow-xs backdrop-blur-md"
          : "bg-background"
      }`}
    >
      {children}
    </header>
  );
}
