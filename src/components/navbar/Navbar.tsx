import { Suspense } from "react";
import { Logo } from "@/components/Logo";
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
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 transition-all duration-300 sm:px-6 group-data-[scrolled=true]:h-16">
        <Logo />

        <Suspense
          fallback={
            <div className="flex items-center gap-2.5" aria-hidden="true">
              <span className="h-9 w-9 rounded-full bg-muted" />
              <span className="h-9 w-20 rounded-full bg-muted" />
            </div>
          }
        >
          <NavbarClient initialUser={initialUser} />
        </Suspense>
      </div>
    </NavbarWrapper>
  );
}
