import Link from "next/link";
import { cn } from "@/lib/utils";
import { NavbarWrapper } from "./NavbarWrapper";
import { NavbarContent, SessionUser } from "./NavbarContent";

interface NavbarProps {
  initialUser?: SessionUser | null;
}

export function Navbar({ initialUser = null }: NavbarProps) {
  return (
    <NavbarWrapper>
      <nav className="mx-auto flex h-full max-w-5xl items-center justify-between px-4 sm:px-6">
        {/* বাম পাশ: Overlapping Brand Logo (PizzaHub) */}
        <div className="relative flex items-center h-full">
          <Link
            href="/"
            className="relative z-50 flex items-center focus:outline-none"
            aria-label="PizzaHub Home"
          >
            <div
              className={cn(
                "flex flex-col items-center justify-center rounded-full bg-accent text-accent-foreground shadow-md transition-all duration-500 ease-in-out select-none text-center",
                "h-20 w-20 sm:h-28 sm:w-28 lg:h-[168px] lg:w-[168px] translate-y-3 sm:translate-y-6 lg:translate-y-11 p-2 sm:p-3 lg:p-4",
                "group-data-[scrolled=true]:h-14 group-data-[scrolled=true]:w-14 sm:group-data-[scrolled=true]:h-14 sm:group-data-[scrolled=true]:w-14 lg:group-data-[scrolled=true]:h-14 lg:group-data-[scrolled=true]:w-14 group-data-[scrolled=true]:translate-y-0 group-data-[scrolled=true]:p-1.5",
              )}
            >
              <span
                className={cn(
                  "font-heading font-extrabold tracking-tight leading-none transition-all duration-300",
                  "text-xs sm:text-base lg:text-[1.45rem]",
                  "group-data-[scrolled=true]:text-[10px] sm:group-data-[scrolled=true]:text-[10px] lg:group-data-[scrolled=true]:text-[10px]",
                )}
              >
                PizzaHub
              </span>

              <span
                className={cn(
                  "font-medium tracking-tight opacity-90 transition-all duration-300 mt-1",
                  "text-[8px] sm:text-[11px] lg:text-xs",
                  "group-data-[scrolled=true]:hidden",
                )}
              >
                hot &amp; fresh slice
              </span>
            </div>
          </Link>
        </div>

        {/* ডান পাশ: Reactive NavLinks + Auth Buttons / Profile Dropdown */}
        <NavbarContent initialUser={initialUser} />
      </nav>
    </NavbarWrapper>
  );
}