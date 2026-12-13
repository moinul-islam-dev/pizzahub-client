"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Menu01Icon,
  Settings02Icon,
  DashboardSquare01Icon,
  Logout03Icon,
  Pizza01Icon,
} from "@hugeicons/core-free-icons";
import toast from "react-hot-toast";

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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "../theme-toggle";

export interface SessionUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
}

interface NavRoute {
  name: string;
  href: string;
}

interface NavbarContentProps {
  initialUser: SessionUser | null;
}

export function NavbarContent({ initialUser }: NavbarContentProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Better Auth reactive session: auth state পরিবর্তন হওয়া মাত্রই UI আপডেট হবে
  const { data: session, isPending } = authClient.useSession();

  // পেন্ডিং অবস্থায় initialUser দেখাবে, লোড হয়ে গেলে লাইভ session.user দেখাবে
  const activeUser: SessionUser | null = isPending
    ? initialUser
    : (session?.user as SessionUser | undefined) ?? null;

  const isAuthenticated = Boolean(activeUser);
  const userRole = activeUser?.role?.toLowerCase();

  // ইউজারের রোল অনুযায়ী ডায়নামিক নেভিগেশন লিংক (আপনার প্রজেক্টের রাউট অনুযায়ী নাম/পাথ বদলে নিতে পারেন)
  const getNavRoutes = (): NavRoute[] => {
    const publicRoutes: NavRoute[] = [
      { name: "Home", href: "/" },
      { name: "Browse Menu", href: "/menu" },
    ];

    if (!isAuthenticated) {
      return publicRoutes;
    }

    if (userRole === "admin") {
      return [
        ...publicRoutes,
        { name: "Manage Menu", href: "/dashboard/manage-menu" },
        { name: "All Orders", href: "/dashboard/orders" },
      ];
    }

    // Default customer / user role
    return [
      ...publicRoutes,
      { name: "My Orders", href: "/dashboard/my-orders" },
    ];
  };

  const routes = getNavRoutes();

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success("Logged out successfully");
            setMobileMenuOpen(false);
            router.push("/login");
            router.refresh();
          },
          onError: (ctx) => {
            toast.error(ctx.error.message || "Failed to log out");
          },
        },
      });
    } catch {
      toast.error("Something went wrong during logout");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex items-center gap-6 lg:gap-8">
      {/* Desktop Navigation Links */}
      <div className="hidden lg:flex items-center gap-7">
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
      </div>

      {/* Right Actions: ThemeToggle + Auth Buttons OR Profile Dropdown */}
      <div className="flex items-center gap-2.5 md:gap-3">
        <ThemeToggle />

        {!isAuthenticated ? (
          /* Public (Logged Out): Sign In & Sign Up */
          <div className="hidden sm:flex items-center gap-2">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "rounded-full font-semibold text-foreground hover:bg-secondary transition-all duration-300 h-10 px-5 text-sm group-data-[scrolled=true]:h-9 group-data-[scrolled=true]:px-4",
              )}
            >
              Sign In
            </Link>

            <Link
              href="/signup"
              className={cn(
                buttonVariants({ variant: "default" }),
                "rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-xs transition-all duration-300 h-10 px-6 text-sm group-data-[scrolled=true]:h-9 group-data-[scrolled=true]:px-5",
              )}
            >
              Sign Up
            </Link>
          </div>
        ) : (
          /* Logged In: Profile Dropdown (User Name, Image, Dashboard, Profile Settings, Logout) */
          <DropdownMenu>
            <DropdownMenuTrigger
              className="relative h-10 w-10 rounded-full p-0 border border-border hover:ring-2 hover:ring-accent transition-all cursor-pointer flex items-center justify-center bg-card outline-none"
              aria-label="Profile menu"
            >
              <Avatar className="h-9 w-9">
                <AvatarImage
                  src={activeUser?.image || ""}
                  alt={activeUser?.name || "User"}
                />
                <AvatarFallback className="bg-primary text-primary-foreground font-bold text-xs">
                  {activeUser?.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              className="w-72 bg-popover text-popover-foreground border border-border shadow-xl rounded-3xl p-3 z-50"
              align="end"
              sideOffset={10}
            >
              {/* User Name & Profile Image Header */}
              <div className="flex items-center gap-3.5 rounded-full bg-secondary/70 border border-border px-3.5 py-2.5">
                <Avatar className="h-11 w-11 shrink-0 border border-border">
                  <AvatarImage
                    src={activeUser?.image || ""}
                    alt={activeUser?.name || "User"}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground font-bold text-sm">
                    {activeUser?.name?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-tight text-foreground truncate">
                    {activeUser?.name || "PizzaHub User"}
                  </p>
                  <p className="text-xs leading-tight text-muted-foreground truncate mt-0.5 capitalize">
                    {userRole || "Member"}
                  </p>
                </div>
              </div>

              <DropdownMenuSeparator className="my-2.5 bg-border" />

              {/* Dashboard & Profile Settings */}
              <DropdownMenuGroup className="space-y-1">
                <DropdownMenuItem
                  render={<Link href="/dashboard" />}
                  className="cursor-pointer flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary focus:bg-secondary transition-colors"
                >
                  <HugeiconsIcon
                    icon={DashboardSquare01Icon}
                    size={18}
                    className="text-muted-foreground"
                  />
                  <span>Dashboard</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  render={<Link href="/dashboard/profile" />}
                  className="cursor-pointer flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary focus:bg-secondary transition-colors"
                >
                  <HugeiconsIcon
                    icon={Settings02Icon}
                    size={18}
                    className="text-muted-foreground"
                  />
                  <span>Profile Settings</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator className="my-2.5 bg-border" />

              {/* Logout */}
              <DropdownMenuItem
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="cursor-pointer text-destructive focus:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors"
              >
                <HugeiconsIcon icon={Logout03Icon} size={18} />
                <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* Mobile Drawer Menu */}
        <div className="lg:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "text-foreground hover:bg-secondary rounded-full cursor-pointer",
              )}
              aria-label="Open Navigation Menu"
            >
              <HugeiconsIcon icon={Menu01Icon} size={24} strokeWidth={2} />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="bg-background border-border w-[300px] sm:w-[340px] flex flex-col justify-between p-6"
            >
              <div>
                <SheetHeader className="p-0">
                  <SheetTitle className="flex items-center gap-2.5 text-left font-heading text-xl text-foreground">
                    <span className="h-9 w-9 rounded-full bg-accent text-accent-foreground flex items-center justify-center">
                      <HugeiconsIcon icon={Pizza01Icon} size={20} />
                    </span>
                    PizzaHub
                  </SheetTitle>
                </SheetHeader>

                <div className="flex flex-col gap-2 mt-8">
                  {routes.map((route) => {
                    const isActive = pathname === route.href;
                    return (
                      <Link
                        key={route.href}
                        href={route.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "text-base font-semibold px-3.5 py-2.5 rounded-xl transition-colors",
                          isActive
                            ? "bg-secondary text-primary"
                            : "text-foreground/85 hover:bg-secondary/60",
                        )}
                      >
                        {route.name}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="pt-5 border-t border-border">
                {!isAuthenticated ? (
                  <div className="flex flex-col gap-2.5">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "w-full rounded-full border-primary/20 font-semibold",
                      )}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "w-full rounded-full bg-primary text-primary-foreground font-semibold",
                      )}
                    >
                      Sign Up
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3 rounded-full bg-card border border-border px-3.5 py-2.5">
                      <Avatar className="h-10 w-10 shrink-0 border border-border">
                        <AvatarImage
                          src={activeUser?.image || ""}
                          alt={activeUser?.name || "User"}
                        />
                        <AvatarFallback className="bg-primary text-primary-foreground font-bold text-sm">
                          {activeUser?.name?.charAt(0).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-foreground truncate">
                          {activeUser?.name || "PizzaHub User"}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {userRole || "Member"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <Link
                        href="/dashboard"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
                      >
                        <HugeiconsIcon
                          icon={DashboardSquare01Icon}
                          size={18}
                          className="text-muted-foreground"
                        />
                        <span>Dashboard</span>
                      </Link>

                      <Link
                        href="/dashboard/profile"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
                      >
                        <HugeiconsIcon
                          icon={Settings02Icon}
                          size={18}
                          className="text-muted-foreground"
                        />
                        <span>Profile Settings</span>
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors cursor-pointer text-left"
                      >
                        <HugeiconsIcon icon={Logout03Icon} size={18} />
                        <span>
                          {isLoggingOut ? "Logging out..." : "Logout"}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
}