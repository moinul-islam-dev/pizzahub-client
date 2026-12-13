"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export interface NavRoute {
  name: string;
  href: string;
}

interface NavLinksProps {
  routes: NavRoute[];
}

export function NavLinks({ routes }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <nav className="hidden lg:flex items-center gap-8">
      {routes.map((route) => {
        const isActive = pathname === route.href;
        return (
          <Link
            key={route.href}
            href={route.href}
            className={cn(
              "text-sm font-semibold transition-colors relative py-1",
              isActive
                ? "text-primary after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-0.5 after:bg-primary after:rounded-full"
                : "text-foreground/80 hover:text-primary",
            )}
          >
            {route.name}
          </Link>
        );
      })}
    </nav>
  );
}