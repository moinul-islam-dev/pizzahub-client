import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";

// Lightweight client for REACTIVE session reading only (useSession).
// All mutations (signIn/signUp/signOut/updateUser) go through the
// Server Actions in src/lib/actions/auth-actions.ts — never this client.
// Same-origin (Next.js serves /api/auth), so no baseURL is needed.
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
});

export const { useSession } = authClient;

/**
 * Invalidate the cached session atom so every mounted useSession() refetches.
 * NOTE: a standalone authClient.getSession() call does NOT update the atom
 * (and a pre-login null result is cached as "fresh" for a dedupe window,
 * which otherwise leaves /dashboard spinning after login). Notifying
 * $sessionSignal resets freshness and triggers a real refetch everywhere.
 */
export async function refreshSession() {
  try {
    authClient.$store.notify("$sessionSignal");
  } catch {
    // $store unavailable (SSR) — fall through to the plain fetch below.
  }
  try {
    await authClient.getSession({
      fetchOptions: { cache: "no-store" },
    } as Parameters<typeof authClient.getSession>[0]);
  } catch {
    // Session may legitimately be absent after sign-out.
  }
}
