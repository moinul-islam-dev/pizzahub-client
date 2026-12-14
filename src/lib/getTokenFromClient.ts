import { authClient } from "./auth-client";

// Client Components only: mint a Better Auth JWT (via jwtClient) for Express calls.
export const getTokenFromClient = async () => {
  try {
    const { data } = await authClient.token();
    return data?.token;
  } catch {
    return undefined; // not signed in
  }
};
