import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// Next.js 16 Proxy (formerly middleware) — runs before rendering on matched routes.
// Auth lives in Better Auth (src/lib/auth.ts); session cookie names are the defaults:
//   http/localhost : better-auth.session_token
//   https/Vercel   : __Secure-better-auth.session_token
// Only the cookie's PRESENCE is checked cheaply here; validity + role are resolved
// via auth.api.getSession(). If that lookup throws (e.g. transient DB cold start),
// we fail OPEN (allow request, page/server guards + Express JWT still protect data)
// so a logged-in user reloading a private route is never bounced to /login.

const SESSION_COOKIES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
];

const AUTH_PAGES = new Set(["/login", "/signup", "/sign-in", "/sign-up"]);

const VENDOR_VIEWS = new Set([
  "my-pizzas",
  "add-pizza",
  "incoming-orders",
  "premium",
]);
const CUSTOMER_VIEWS = new Set(["my-orders"]);

function hasSessionCookie(request: NextRequest): boolean {
  return SESSION_COOKIES.some((name) =>
    Boolean(request.cookies.get(name)?.value),
  );
}

type SessionUser = {
  id?: string;
  role?: string;
  isBlocked?: boolean;
} & Record<string, unknown>;

/** Returns the session user, null when definitively signed out, or "error" on lookup failure. */
async function resolveSession(
  request: NextRequest,
): Promise<SessionUser | null | "error"> {
  if (!hasSessionCookie(request)) return null;
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    return (session?.user as SessionUser | undefined) ?? null;
  } catch {
    return "error";
  }
}

function redirectTo(
  request: NextRequest,
  path: string,
  params?: Record<string, string>,
) {
  const url = request.nextUrl.clone();
  url.pathname = path;
  url.search = "";
  if (params) {
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  }
  return NextResponse.redirect(url);
}

function isProtectedPath(pathname: string): boolean {
  return (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.startsWith("/pizza/") || // item detail (actual route; ordering requires auth)
    pathname === "/pizza" ||
    pathname.startsWith("/menu/") || // future /menu/[id] detail — /menu itself stays public
    pathname.startsWith("/profile") ||
    pathname.startsWith("/payment-success") ||
    pathname.startsWith("/payment-cancel")
  );
}

/** Role allowed for a /dashboard sub-route or ?view=, or null when any signed-in role may enter. */
function requiredRoleFor(
  pathname: string,
  view: string | null,
): "admin" | "vendor" | "user" | null {
  if (pathname.startsWith("/dashboard/admin") || view?.startsWith("admin-"))
    return "admin";
  if (
    pathname.startsWith("/dashboard/vendor") ||
    (view && VENDOR_VIEWS.has(view))
  )
    return "vendor";
  if (
    pathname.startsWith("/dashboard/customer") ||
    (view && CUSTOMER_VIEWS.has(view))
  )
    return "user";
  return null;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/auth")) return NextResponse.next();

  const isAuthPage = AUTH_PAGES.has(pathname);
  if (!isAuthPage && !isProtectedPath(pathname)) return NextResponse.next();

  const user = await resolveSession(request);
  if (user === "error") return NextResponse.next(); // fail open — page guards still apply

  // Signed-out: auth pages render normally; protected routes go to /login (return preserved).
  if (!user) {
    if (isAuthPage) return NextResponse.next();
    const callback = `${pathname}${request.nextUrl.search}`;
    const safeCallback =
      callback.startsWith("/") && !callback.startsWith("//")
        ? callback
        : "/dashboard";
    return redirectTo(request, "/login", { next: safeCallback });
  }

  // Signed-in: blocked users lose dashboard/order areas.
  if (user.isBlocked === true && !isAuthPage) {
    return redirectTo(request, "/");
  }

  // Signed-in users should not sit on login/signup — honor a safe internal
  // return path (?next= / ?callbackUrl=) instead of always dumping to /dashboard.
  if (isAuthPage) {
    const raw =
      request.nextUrl.searchParams.get("next") ??
      request.nextUrl.searchParams.get("callbackUrl");
    if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
      const dest = new URL(raw, request.url);
      if (
        dest.origin === request.nextUrl.origin &&
        !AUTH_PAGES.has(dest.pathname)
      ) {
        return NextResponse.redirect(dest);
      }
    }
    return redirectTo(request, "/dashboard");
  }

  // Role isolation for dashboard sub-routes / role views (URL tampering defense).
  const required = requiredRoleFor(
    pathname,
    request.nextUrl.searchParams.get("view"),
  );
  if (required && user.role !== required) {
    return redirectTo(request, "/dashboard");
  }

  return NextResponse.next();
}

export const config = {
  // Run on pages only — skip Next internals, static assets, and image optimization.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
