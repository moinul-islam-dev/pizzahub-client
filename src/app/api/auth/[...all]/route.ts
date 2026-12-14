import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Better Auth lives in Next.js. Business APIs (pizzas/orders/stripe/ImgBB/admin)
// stay on the Express server and verify the shared MongoDB session directly.
export const { GET, POST } = toNextJsHandler(auth.handler);
