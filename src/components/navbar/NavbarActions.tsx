"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Menu01Icon,
  UserEdit01Icon,
  Logout03Icon,
  Pizza01Icon,
} from "@hugeicons/core-free-icons";
import toast from "react-hot-toast";

import { buttonVariants } from "@/components/ui/button";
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
import type { NavRoute } from "./NavLinks";
import { ThemeToggle } from "../theme-toggle";

interface NavbarActionsProps {
  routes: NavRoute[];
  isAuthenticated: boolean;
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
}

export function NavbarActions({
  routes,
  isAuthenticated,
  user,
}: NavbarActionsProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success("Logged out successfully");
            setDrawerOpen(false);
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
    <div className="flex items-center gap-2.5 md:gap-3">
      {/* Dark / Light Theme Toggle */}
      <ThemeToggle />

      {!isAuthenticated ? (
        <>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "rounded-full font-semibold text-foreground hover:bg-secondary transition-all duration-300 h-11 px-5 text-sm group-data-[scrolled=true]:h-9 group-data-[scrolled=true]:px-4 group-data-[scrolled=true]:text-xs md:group-data-[scrolled=true]:text-sm",
            )}
          >
            Sign In
          </Link>

          <Link
            href="/signup"
            className={cn(
              buttonVariants({ variant: "default" }),
              "rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-xs transition-all duration-300 h-11 px-6 text-sm group-data-[scrolled=true]:h-9 group-data-[scrolled=true]:px-5 group-data-[scrolled=true]:text-xs md:group-data-[scrolled=true]:text-sm",
            )}
          >
            Join free
          </Link>

          {/* লগআউট অবস্থায় শুধু মোবাইলের নেভিগেশন লিংক দেখানোর জন্য */}
          <div className="lg:hidden">
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "text-foreground hover:bg-secondary rounded-full cursor-pointer",
                )}
                aria-label="Open Menu"
              >
                <HugeiconsIcon icon={Menu01Icon} size={24} strokeWidth={2} />
              </SheetTrigger>

              <SheetContent
                side="right"
                className="bg-background border-border w-[300px] sm:w-[350px] flex flex-col justify-between p-6"
              >
                <div>
                  <SheetHeader className="p-0">
                    <SheetTitle className="flex items-center gap-2.5 text-left font-heading text-xl text-foreground">
                      <span className="h-9 w-9 rounded-full bg-accent text-accent-foreground flex items-center justify-center">
                        <HugeiconsIcon icon={Pizza01Icon} size={20} />
                      </span>
                      Pizza Hub
                    </SheetTitle>
                  </SheetHeader>

                  <div className="flex flex-col gap-2 mt-8">
                    {routes.map((route) => {
                      const isActive = pathname === route.href;
                      return (
                        <Link
                          key={route.href}
                          href={route.href}
                          onClick={() => setDrawerOpen(false)}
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

                <div className="pt-5 border-t border-border flex flex-col gap-2.5">
                  <Link
                    href="/login"
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "w-full rounded-full border-primary/20 font-semibold",
                    )}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "w-full rounded-full bg-primary text-primary-foreground font-semibold",
                    )}
                  >
                    Join free
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </>
      ) : (
        /* লগইন অবস্থায়: হ্যামবার্গার আইকন ছাড়াই সরাসরি Profile Avatar-এ ক্লিক করলে Sheet Drawer ওপেন হবে */
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetTrigger
            className="relative h-10 w-10 rounded-full p-0 border border-border hover:ring-2 hover:ring-accent transition-all cursor-pointer flex items-center justify-center bg-card outline-none"
            aria-label="Open User Menu"
          >
            <Avatar className="h-9 w-9">
              <AvatarImage src={user?.image || ""} alt={user?.name || "User"} />
              <AvatarFallback className="bg-primary text-primary-foreground font-bold text-xs">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
          </SheetTrigger>

          <SheetContent
            side="right"
            className="bg-background border-border w-[300px] sm:w-[350px] flex flex-col justify-between p-6"
          >
            {/* উপরের অংশ: ব্র্যান্ড নাম + সব নেভিগেশন লিংক (Home, Browse Menu, Dashboard) */}
            <div>
              <SheetHeader className="p-0">
                <SheetTitle className="flex items-center gap-2.5 text-left font-heading text-xl text-foreground">
                  <span className="h-9 w-9 rounded-full bg-accent text-accent-foreground flex items-center justify-center">
                    <HugeiconsIcon icon={Pizza01Icon} size={20} />
                  </span>
                  Pizza Hub
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-col gap-2 mt-8">
                {routes.map((route) => {
                  const isActive = pathname === route.href;
                  return (
                    <Link
                      key={route.href}
                      href={route.href}
                      onClick={() => setDrawerOpen(false)}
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

            {/* নিচের অংশ: প্রোফাইল কার্ড + Update Profile + Logout */}
            <div className="pt-5 border-t border-border flex flex-col gap-3">
              <div className="flex items-center gap-3.5 rounded-full bg-card border border-border px-3.5 py-2.5 shadow-xs">
                <Avatar className="h-11 w-11 shrink-0 border border-border">
                  <AvatarImage
                    src={user?.image || ""}
                    alt={user?.name || "User"}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground font-bold text-sm">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-tight text-foreground truncate">
                    {user?.name || "Pizza Lover"}
                  </p>
                  <p className="text-xs leading-tight text-muted-foreground truncate mt-0.5">
                    {user?.email || "user@pizzahub.com"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1 px-1">
                <Link
                  href="/profile"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
                >
                  <HugeiconsIcon
                    icon={UserEdit01Icon}
                    size={18}
                    className="text-muted-foreground"
                  />
                  <span>Update Profile</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors cursor-pointer text-left"
                >
                  <HugeiconsIcon icon={Logout03Icon} size={18} />
                  <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
                </button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}