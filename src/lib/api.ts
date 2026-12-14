export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export interface ApiOptions {
  /** Explicit JWT (e.g. from getTokenFromServer() in a Server Component). */
  token?: string | null;
  /** Client-side default: auto-attach getTokenFromClient(). Pass false for public calls. */
  auth?: boolean;
}

/**
 * Express API helper — attaches `Authorization: Bearer <JWT>` for protected endpoints.
 * - Browser: token auto-fetched via getTokenFromClient() unless { auth:false } (public GETs).
 * - Server Components/Actions: pass { token: await getTokenFromServer() }.
 * Express accepts ONLY verified Better Auth JWTs on protected routes; public
 * endpoints (GET /api/pizzas) ignore the header.
 */
export async function api<T = unknown>(
  path: string,
  init: RequestInit = {},
  options: ApiOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((init.headers as Record<string, string>) || {}),
  };
  if (!headers.Authorization && !headers.authorization) {
    let token = options.token;
    if (
      token === undefined &&
      options.auth !== false &&
      typeof window !== "undefined"
    ) {
      try {
        const { getTokenFromClient } = await import("./getTokenFromClient");
        token = await getTokenFromClient();
      } catch {
        token = undefined;
      }
    }
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, {
    headers,
    ...init,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new ApiError(
      data?.error || `Request failed (${res.status})`,
      res.status,
      data?.code,
    );
  return data as T;
}

export const CATEGORIES = [
  "All",
  "Classic",
  "Signature",
  "Veggie",
  "Meat Lovers",
  "Combos",
] as const;

export interface Pizza {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  vendorId: string;
  vendorName?: string;
  vendorImage?: string | null;
  status: string;
  createdAt?: string;
}

export interface Order {
  _id: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  pizzaId: string;
  vendorId: string;
  vendorName?: string;
  vendorEmail?: string;
  vendorImage?: string | null;
  customerImage?: string | null;
  pizzaName: string;
  pizzaImage: string;
  price: number;
  quantity: number;
  total: number;
  status: string;
  notes?: string;
  createdAt?: string;
}

export interface SessionUser {
  id: string;
  _id?: string;
  name?: string;
  email: string;
  image?: string | null;
  role: "user" | "vendor" | "admin";
  premium?: boolean;
}

export const money = (n: number) => `$${Number(n || 0).toFixed(2)}`;
export const fmtDate = (d?: string) =>
  d
    ? new Date(d).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";
