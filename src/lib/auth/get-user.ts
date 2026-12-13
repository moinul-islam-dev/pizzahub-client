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

    return {
      success: true,
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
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
