"use client";

import {
  DashboardSquare01Icon,
  Logout01Icon,
  Menu01Icon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { signOut } from "@/lib/actions/auth-actions";
import { refreshSession, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import ThemeToggle from "../ThemeToggle";
import { Avatar } from "./Avatar";

export interface NavbarUser {
  name?: string;
  email?: string;
  image?: string | null;
  role?: string;
  premium?: boolean;
}

export function NavbarClient({
  initialUser = null,
}: {
  initialUser?: NavbarUser | null;
}) {
  const { data, isPending } = useSession();
  const user = (
    isPending ? initialUser : (data?.user as NavbarUser | undefined)
  ) as NavbarUser | null | undefined;

  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const logout = async () => {
    await signOut();
    await refreshSession();
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const roleLinks =
    user?.role === "admin"
      ? [
          { href: "/dashboard?view=admin-pizzas", label: "Manage Menu" },
          { href: "/dashboard?view=admin-orders", label: "All Orders" },
        ]
      : user?.role === "vendor"
        ? [{ href: "/dashboard?view=my-pizzas", label: "Manage Menu" }]
        : user
          ? [{ href: "/dashboard?view=my-orders", label: "My Orders" }]
          : [];

  const allRoutes = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Browse Menu" },
    ...roleLinks,
  ];

  return (
    <>
      {/* Center: Desktop Navigation Links */}
      <nav className="hidden items-center gap-7 lg:flex">
        {allRoutes.map((route) => {
          const isActive = pathname === route.href;
          return (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "text-sm font-semibold transition-colors hover:text-primary",
                isActive ? "text-primary" : "text-foreground/80",
              )}
            >
              {route.label}
            </Link>
          );
        })}
      </nav>

      {/* Right: Grouped Controls (Theme + Profile/Auth + Mobile Trigger) */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <ThemeToggle />

        {/* Desktop Auth Buttons OR Profile Dropdown */}
        {!user ? (
          <div className="hidden items-center gap-2 sm:flex">
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-sm font-bold transition hover:bg-secondary"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground shadow-xs transition hover:opacity-90"
            >
              Sign Up
            </Link>
          </div>
        ) : (
          <div className="hidden sm:block">
            <DropdownMenu>
              <DropdownMenuTrigger
                className="flex cursor-pointer items-center rounded-full outline-none ring-offset-2 ring-offset-background focus:ring-2 focus:ring-primary"
                aria-label="Profile menu"
              >
                <Avatar
                  src={user.image}
                  name={user.name}
                  email={user.email}
                  size="h-9 w-9"
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={10}
                className="z-50 w-64 rounded-3xl border border-border/60 bg-card p-3 shadow-lg"
              >
                <div className="rounded-2xl bg-secondary px-4 py-2.5 text-center">
                  <p className="truncate text-sm font-bold">
                    {user.name || user.email}
                  </p>
                  <p className="text-xs capitalize text-muted-foreground">
                    {user.role || "user"}
                    {user.premium ? " · Premium" : ""}
                  </p>
                </div>

                <DropdownMenuSeparator className="my-2 bg-border/60" />

                <DropdownMenuGroup className="space-y-1">
                  <DropdownMenuItem
                    render={<Link href="/dashboard" />}
                    className="flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold hover:bg-secondary focus:bg-secondary"
                  >
                    <HugeiconsIcon icon={DashboardSquare01Icon} size={17} />
                    <span>Dashboard</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    render={<Link href="/dashboard?view=profile" />}
                    className="flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold hover:bg-secondary focus:bg-secondary"
                  >
                    <HugeiconsIcon icon={Settings01Icon} size={17} />
                    <span>Profile Settings</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="my-2 bg-border/60" />

                <DropdownMenuItem
                  onClick={logout}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10 focus:bg-destructive/10 focus:text-destructive"
                >
                  <HugeiconsIcon icon={Logout01Icon} size={17} />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {/* Mobile Hamburger & Drawer */}
        <div className="lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "h-9 w-9 cursor-pointer rounded-full bg-secondary text-foreground hover:bg-secondary/80",
              )}
              aria-label="Open menu"
            >
              <HugeiconsIcon icon={Menu01Icon} size={19} />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="flex w-[300px] flex-col justify-between border-border/60 bg-background p-6 sm:w-[340px]"
            >
              <div>
                <SheetHeader className="p-0">
                  <SheetTitle className="text-left">
                    <Logo onClick={() => setMobileOpen(false)} />
                  </SheetTitle>
                </SheetHeader>

                <nav className="mt-8 flex flex-col gap-1.5">
                  {allRoutes.map((route) => {
                    const isActive = pathname === route.href;
                    return (
                      <Link
                        key={route.href}
                        href={route.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "rounded-full px-4 py-2.5 text-base font-semibold transition-colors",
                          isActive
                            ? "bg-secondary text-primary"
                            : "text-foreground/85 hover:bg-secondary/60",
                        )}
                      >
                        {route.label}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="border-t border-border/60 pt-5">
                {user ? (
                  <div className="flex flex-col gap-2">
                    <div className="mb-1 flex items-center gap-3 rounded-2xl bg-secondary px-4 py-2.5">
                      <Avatar
                        src={user.image}
                        name={user.name}
                        email={user.email}
                        size="h-9 w-9"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold">
                          {user.name || user.email}
                        </span>
                        <span className="text-xs capitalize text-muted-foreground">
                          {user.role || "user"}
                          {user.premium ? " · Premium" : ""}
                        </span>
                      </span>
                    </div>

                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-full bg-primary px-4 py-2.5 text-center text-sm font-bold text-primary-foreground"
                    >
                      Dashboard
                    </Link>

                    <Link
                      href="/dashboard?view=profile"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-full bg-secondary px-4 py-2.5 text-center text-sm font-bold"
                    >
                      Profile Settings
                    </Link>

                    <button
                      type="button"
                      onClick={logout}
                      className="cursor-pointer rounded-full px-4 py-2.5 text-sm font-bold text-destructive hover:bg-destructive/10"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 rounded-full bg-secondary px-4 py-2.5 text-center text-sm font-bold"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 rounded-full bg-primary px-4 py-2.5 text-center text-sm font-bold text-primary-foreground"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </>
  );
}
