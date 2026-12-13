"use client";

import { Moon02Icon, Sun02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTheme } from "next-themes";
import * as React from "react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="rounded-full" disabled>
        <span className="h-5 w-5" />
      </Button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="rounded-full border-border bg-background/80 backdrop-blur-sm hover:bg-secondary cursor-pointer"
      aria-label="Toggle theme"
    >
      {isDark ? (
        <HugeiconsIcon
          icon={Sun02Icon}
          className="h-5 w-5 text-accent transition-transform duration-300"
        />
      ) : (
        <HugeiconsIcon
          icon={Moon02Icon}
          className="h-5 w-5 text-foreground transition-transform duration-300"
        />
      )}
    </Button>
  );
}