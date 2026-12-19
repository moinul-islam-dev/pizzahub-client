"use server";

import { headers } from "next/headers";
import { auth } from "../auth";

interface SignUpProps {
  name: string;
  email: string;
  password: string;
  image?: string; // ImgBB URL uploaded via the Express server (optional)
  role?: "user" | "vendor"; // default "user"; "admin" is never allowed here
}

interface SignInProps {
  email: string;
  password: string;
}

export const signUp = async ({
  name,
  email,
  password,
  image,
  role,
}: SignUpProps) => {
  try {
    // Server-side role sanitization: only vendor/user, never admin/premium.
    const safeRole = role === "vendor" ? "vendor" : "user";

    const response = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        image,
        role: safeRole,
        callbackURL: "/",
      },

      headers: await headers(),
    });

    const user = response.user as typeof response.user & {
      role?: string;
      premium?: boolean;
    };

    return {
      success: true,
      message: "Account successfully created.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        role: user.role ?? safeRole,
        premium: user.premium ?? false,
      },
    };
  } catch (err) {
    console.error("Sign-up error: ", err);

    return {
      success: false,
      message:
        err instanceof Error ? err.message : "Failed to create an account.",
      user: null,
    };
  }
};

export const signIn = async ({ email, password }: SignInProps) => {
  try {
    const response = await auth.api.signInEmail({
      body: {
        email,
        password,
        callbackURL: "/",
      },

      headers: await headers(),
    });

    const user = response.user as typeof response.user & {
      role?: string;
      premium?: boolean;
    };

    return {
      success: true,
      message: "You have successfully signed in.",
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
    console.error("Sign-in error: ", err);

    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Invalid email or password. Please try again.",
      user: null,
    };
  }
};

export const signInSocial = async (
  provider: "google" | "github",
  callbackURL = "/dashboard",
) => {
  try {
    const response = await auth.api.signInSocial({
      body: { provider, callbackURL },
      headers: await headers(),
    });

    const { url } = response;

    if (!url) {
      return {
        success: false,
        url: null,
        message: `Unable to initialize ${provider} sign-in. Please try again.`,
      };
    }

    return {
      success: true,
      url,
      message: "Social signing successful",
    };
  } catch (err) {
    console.error("Social signing error: ", err);

    return {
      success: false,
      user: null,
      message: "Something went wrong. Please try again later.",
    };
  }
};

export const signOut = async () => {
  try {
    await auth.api.signOut({
      headers: await headers(),
    });

    return {
      success: true,
      message: "You have successfully signed out.",
    };
  } catch (err) {
    console.error("Sign out error: ", err);

    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Unable to sign out. Please try again.",
    };
  }
};

export const updateUser = async ({
  name,
  image,
}: {
  name?: string;
  image?: string;
}) => {
  try {
    // first check if the user is logged-in or not
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // if the user is not logged-in then return an object with success false and meaningful message
    if (!session) {
      return {
        success: false,
        message: "You have to log in first.",
      };
    }

    const body: { name?: string; image?: string } = {};

    if (name !== undefined) {
      // cut the remaining trailing spaces in the name
      const trimmedName = name.trim();

      // if name is empty send a message to the user : not to keep the name as empty
      if (!trimmedName) {
        return {
          success: false,
          message: "Name can not be empty. ",
        };
      }

      // if name is greater than 55 characters
      if (trimmedName.length > 55) {
        return {
          success: false,
          message: "Name must be 55 characters or less.",
        };
      }

      body.name = trimmedName;
    }

    if (image !== undefined) {
      if (!/^https?:\/\//.test(image)) {
        return { success: false, message: "Invalid image URL." };
      }
      body.image = image;
    }

    if (!body.name && !body.image) {
      return { success: false, message: "Nothing to update." };
    }

    await auth.api.updateUser({
      body,

      headers: await headers(),
    });

    return {
      success: true,
      message: "Profile has been successfully updated.",
    };
  } catch (err) {
    console.error("Update user error:", err);

    return {
      success: false,
      message: "Failed to update profile.",
    };
  }
};

/** Current session user for Server Components / protected pages. */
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
      message: "Session found.",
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
