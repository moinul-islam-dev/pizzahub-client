// src/lib/auth/get-user.ts
import "server-only";
import { headers } from "next/headers";
import { auth } from "../auth";

export const getCurrentUser = async () => {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return {
        success: false,
        user: null,
        message: "No active session found.",
      };
    }

    const user = session.user as typeof session.user & {
      role?: string;
      premium?: boolean;
    };

    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        role: user.role ?? "user",
        premium: user.premium ?? false,
      },
    };
  } catch (err) {
    console.error("Get current user error:", err);

    return {
      success: false,
      user: null,
      message: "Failed to fetch the current user.",
    };
  }
};
