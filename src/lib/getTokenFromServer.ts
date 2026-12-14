import { headers } from "next/headers";
import { auth } from "./auth";

// Server Components / Server Actions only: mint a Better Auth JWT from the
// request session and pass it to Express as Authorization: Bearer <token>.
export const getTokenFromServer = async () => {
  const jwtToken = await auth.api.getToken({
    headers: await headers(),
  });

  const token = jwtToken?.token;

  return token;
};
