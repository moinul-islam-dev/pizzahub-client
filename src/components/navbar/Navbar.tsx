import Link from "next/link";
import { Suspense } from "react";
import { NavbarClient, type NavbarUser } from "./NavbarClient";
import { NavbarWrapper } from "./NavbarWrapper";

export { Avatar } from "./Avatar";

export default function Navbar({
  initialUser = null,
}: {
  initialUser?: NavbarUser | null;
}) {
  return (
    <NavbarWrapper>
      <div className="relative mx-auto flex h-24 max-w-5xl items-center justify-end gap-3 px-4 pt-5 pb-3 transition-all duration-500 ease-in-out sm:px-6 lg:h-28 group-data-[scrolled=true]:h-20 group-data-[scrolled=true]:py-2.5">
        {/* Server-rendered overlapping circular brand badge */}
        <Link
          href="/"
          aria-label="PizzaHub home"
          className="absolute left-4 z-50 grid h-20 w-20 shrink-0 translate-y-3 place-items-center rounded-full bg-accent text-center text-accent-foreground shadow-md transition-all duration-500 ease-in-out sm:left-6 sm:h-28 sm:w-28 sm:translate-y-6 lg:h-[168px] lg:w-[168px] lg:translate-y-11 group-data-[scrolled=true]:h-14 group-data-[scrolled=true]:w-14 group-data-[scrolled=true]:translate-y-0"
        >
          <span>
            <span className="block font-heading text-base font-extrabold leading-none sm:text-2xl lg:text-3xl group-data-[scrolled=true]:text-sm">
              PizzaHub
            </span>
            <span className="mt-1 hidden text-[10px] font-semibold sm:block lg:text-xs group-data-[scrolled=true]:hidden">
              hot &amp; fresh slice
            </span>
          </span>
        </Link>

        {/* Client-side auth links, theme toggle, profile dropdown & mobile drawer
            (Suspense: NavbarClient uses usePathname/useSession runtime hooks) */}
        <Suspense
          fallback={
            <span className="flex items-center gap-3" aria-hidden="true">
              <span className="h-10 w-20 rounded-full bg-muted" />
              <span className="h-10 w-24 rounded-full bg-muted" />
            </span>
          }
        >
          <NavbarClient initialUser={initialUser} />
        </Suspense>
      </div>
    </NavbarWrapper>
  );
}
