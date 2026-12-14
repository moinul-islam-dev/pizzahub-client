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

/** Re-read the session without cache so Navbar/Dashboard reflect Server Action results immediately. */
export async function refreshSession() {
  try {
    await authClient.getSession({
      fetchOptions: { cache: "no-store" },
    } as Parameters<typeof authClient.getSession>[0]);
  } catch {
    // Session may legitimately be absent after sign-out.
  }
}
