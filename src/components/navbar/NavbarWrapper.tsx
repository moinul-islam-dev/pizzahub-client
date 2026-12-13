"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface NavbarWrapperProps {
  children: React.ReactNode;
}

export function NavbarWrapper({ children }: NavbarWrapperProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      data-scrolled={isScrolled}
      className={cn(
        "group sticky top-0 z-50 w-full transition-all duration-500 ease-in-out",
        isScrolled
          ? "bg-background/85 backdrop-blur-md shadow-xs h-20 py-2.5"
          : "bg-background h-24 lg:h-28 pt-5 pb-3",
      )}
    >
      {children}
    </header>
  );
}