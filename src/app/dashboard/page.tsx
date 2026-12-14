"use client";
import {
  Cancel01Icon,
  CheckmarkCircle01Icon,
  Clock01Icon,
  DashboardSquare01Icon,
  Delete01Icon,
  Edit01Icon,
  Logout01Icon,
  PackageIcon,
  PlusSignIcon,
  Settings01Icon,
  Shield01Icon,
  ShoppingBag01Icon,
  Store01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Avatar } from "@/components/navbar/Navbar";
import { signOut } from "@/lib/actions/auth-actions";
import {
  API_URL,
  ApiError,
  api,
  CATEGORIES,
  fmtDate,
  money,
  type Order,
  type Pizza,
  type SessionUser,
} from "@/lib/api";
import { refreshSession, useSession } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

type Role = "user" | "vendor" | "admin";
interface AdminUser {
  id: string;
  _id?: string;
  name?: string;
  email: string;
  image?: string | null;
  role: string;
  premium?: boolean;
  createdAt?: string;
}
interface Payment {
  _id: string;
  userId: string;
  email: string;
  stripeSessionId: string;
  paymentIntentId?: string;
  priceId?: string;
  amount: number;
  currency: string;
  status: string;
  createdAt?: string;
  verifiedAt?: string;
}

const NAV: Record<
  Role,
  { key: string; label: string; icon: typeof DashboardSquare01Icon }[]
> = {
  user: [
    { key: "overview", label: "Overview", icon: DashboardSquare01Icon },
    { key: "my-orders", label: "My Orders", icon: ShoppingBag01Icon },
    { key: "profile", label: "Profile Settings", icon: Settings01Icon },
  ],
  vendor: [
    { key: "overview", label: "Overview", icon: DashboardSquare01Icon },
    { key: "my-pizzas", label: "My Pizzas", icon: PackageIcon },
    { key: "add-pizza", label: "Add Pizza", icon: PlusSignIcon },
    {
      key: "incoming-orders",
      label: "Incoming Orders",
      icon: ShoppingBag01Icon,
    },
    { key: "premium", label: "Premium Status", icon: Shield01Icon },
    { key: "profile", label: "Profile Settings", icon: Settings01Icon },
  ],
  admin: [
    { key: "overview", label: "Overview", icon: DashboardSquare01Icon },
    { key: "admin-users", label: "All Users", icon: Store01Icon },
    { key: "admin-vendors", label: "All Vendors", icon: Store01Icon },
    { key: "admin-customers", label: "All Customers", icon: ShoppingBag01Icon },
    {
      key: "admin-approvals",
      label: "Pizza Approvals",
      icon: CheckmarkCircle01Icon,
    },
    { key: "admin-pizzas", label: "All Pizzas", icon: PackageIcon },
    { key: "admin-orders", label: "All Orders", icon: Clock01Icon },
    { key: "admin-payments", label: "Payment Records", icon: Shield01Icon },
    { key: "admin-settings", label: "Settings", icon: Settings01Icon },
  ],
};

const badge = (s: string) =>
  ({
    pending:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
    approved:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
    accepted:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
    completed: "bg-primary text-primary-foreground",
    cancelled: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
    paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  })[s] || "bg-secondary text-secondary-foreground";

const StatusBadge = ({ s }: { s: string }) => (
  <span
    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${badge(s)}`}
  >
    {s}
  </span>
);

const Card = ({
  title,
  value,
  sub,
}: {
  title: string;
  value: string | number;
  sub?: string;
}) => (
  <div className="rounded-[1.75rem] border border-border/60 bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-md">
    <p className="text-sm font-semibold text-muted-foreground">{title}</p>
    <p className="mt-1 font-heading text-3xl font-extrabold">{value}</p>
    {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
  </div>
);

const Empty = ({ text }: { text: string }) => (
  <div className="rounded-[1.75rem] border border-border/60 bg-card p-8 text-center text-muted-foreground">
    {text}
  </div>
);

const inputCls =
  "w-full rounded-full border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary";
const btnPrimary =
  "rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50";
const btnGhost =
  "rounded-full bg-secondary px-4 py-2 text-sm font-bold transition hover:opacity-80 disabled:opacity-50";

function OrderRow({ o, actions }: { o: Order; actions?: React.ReactNode }) {
  return (
    <tr className="border-b border-border/50 last:border-0">
      <td className="py-3 pr-3">
        <span className="flex items-center gap-3">
          {o.pizzaImage && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <Image
              src={o.pizzaImage}
              alt={o.pizzaName || ""}
              width={44}
              height={44}
              className="h-11 w-11 rounded-2xl object-cover"
            />
          )}
          <span>
            <span className="block font-bold">{o.pizzaName}</span>
            <span className="block text-xs text-muted-foreground">
              ×{o.quantity} · {fmtDate(o.createdAt)}
            </span>
          </span>
        </span>
      </td>
      <td className="py-3 pr-3 text-sm">
        <span className="flex items-center gap-2.5">
          <Avatar
            src={o.vendorImage}
            name={o.vendorName}
            email={o.vendorEmail}
            size="h-8 w-8"
          />
          <span>
            {o.vendorName || "—"}
            {o.customerEmail && (
              <span className="block text-xs text-muted-foreground">
                {o.customerName} · {o.customerEmail}
              </span>
            )}
          </span>
        </span>
      </td>
      <td className="py-3 pr-3 font-mono font-bold">{money(o.total)}</td>
      <td className="py-3 pr-3">
        <StatusBadge s={o.status} />
      </td>
      {actions && (
        <td className="py-3">
          <span className="flex flex-wrap gap-1.5">{actions}</span>
        </td>
      )}
    </tr>
  );
}

const OrderTable = ({
  orders,
  renderActions,
}: {
  orders: Order[];
  renderActions?: (o: Order) => React.ReactNode;
}) => (
  <div className="overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
    <table className="w-full min-w-[640px] text-left text-sm">
      <thead>
        <tr className="text-xs uppercase text-muted-foreground">
          <th className="pb-2 pr-3">Pizza</th>
          <th className="pb-2 pr-3">Vendor / Customer</th>
          <th className="pb-2 pr-3">Total</th>
          <th className="pb-2 pr-3">Status</th>
          {renderActions && <th className="pb-2">Actions</th>}
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <OrderRow key={o._id} o={o} actions={renderActions?.(o)} />
        ))}
      </tbody>
    </table>
  </div>
);

// ---------------- Pizza form (add + edit) ----------------
function PizzaForm({
  initial,
  onDone,
  onCancel,
}: {
  initial?: Pizza;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(initial?.name || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [category, setCategory] = useState(initial?.category || "Classic");
  const [imageUrl, setImageUrl] = useState(initial?.image || "");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const token = await getTokenFromClient();
      const res = await fetch(`${API_URL}/api/upload/image`, {
        method: "POST",
        body: form,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.error || "Upload failed");
      setImageUrl(d.url);
      toast.success("Image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const body = {
      name,
      description,
      price: +price,
      category,
      image: imageUrl,
    };
    try {
      if (initial) {
        await api(`/api/vendor/pizzas/${initial._id}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        });
        toast.success(
          "Pizza updated — sent for re-approval if it was approved",
        );
      } else {
        await api("/api/pizzas", {
          method: "POST",
          body: JSON.stringify(body),
        });
        toast.success("Pizza submitted for admin approval");
      }
      onDone();
    } catch (err) {
      if (err instanceof ApiError && err.code === "PREMIUM_REQUIRED")
        toast.error("Premium is required to add pizzas");
      else toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-[1.75rem] border border-border/60 bg-card p-6"
    >
      <h3 className="font-heading text-xl font-bold">
        {initial ? "Edit pizza" : "Add a new pizza"}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        New pizzas start as <b>pending</b> and appear publicly only after admin
        approval.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">
          Pizza name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${inputCls} mt-1.5`}
            placeholder="e.g. Smoked BBQ Chicken"
          />
        </label>
        <label className="text-sm font-bold">
          Price ($)
          <input
            required
            type="number"
            step="0.01"
            min="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={`${inputCls} mt-1.5`}
            placeholder="14.99"
          />
        </label>
      </div>
      <label className="mt-4 block text-sm font-bold">
        Category
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`${inputCls} mt-1.5`}
        >
          {CATEGORIES.filter((c) => c !== "All").map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="mt-4 block text-sm font-bold">
        Description (crust, toppings, ingredients)
        <textarea
          required
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1.5 w-full rounded-3xl border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary"
          placeholder="Hand-stretched sourdough crust, smoked chicken, red onion, mozzarella…"
        />
      </label>
      <div className="mt-4">
        <span className="text-sm font-bold">Pizza image</span>
        <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className={inputCls}
            placeholder="Paste image URL or upload below"
          />
          <label
            className={`${btnGhost} shrink-0 cursor-pointer py-3 text-center`}
          >
            {uploading ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            />
          </label>
        </div>
        {imageUrl && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <Image
            src={imageUrl}
            alt={name || "Pizza preview"}
            width={800}
            height={400}
            className="mt-3 aspect-[16/8] w-full rounded-3xl object-cover"
          />
        )}
      </div>
      <div className="mt-6 flex gap-2">
        <button
          type="submit"
          disabled={busy || uploading}
          className={btnPrimary}
        >
          {busy ? "Saving…" : initial ? "Save changes" : "Submit for approval"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={btnGhost}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

// ---------------- Dashboard ----------------
export default function DashboardPage() {
  const { data, isPending, refetch } = useSession();
  const router = useRouter();
  const me = data?.user as unknown as SessionUser | undefined;
  const role: Role = (me?.role as Role) || "user";
  const sessionRetryRef = useRef(false);
  const [sessionRetryDone, setSessionRetryDone] = useState(false);

  // Stale-cache guard: if the session atom resolved to null (e.g. cached from
  // the pre-login page), refetch exactly once before giving up — this clears
  // the post-login infinite spinner without a manual browser reload.
  useEffect(() => {
    if (isPending || me || sessionRetryRef.current) return;
    sessionRetryRef.current = true;
    void refetch().finally(() => setSessionRetryDone(true));
  }, [isPending, me, refetch]);

  // Still signed out after the refetch: go to login (login reads `next`),
  // preserving the exact path + view the user was headed to.
  useEffect(() => {
    if (!isPending && !me && sessionRetryDone) {
      const next = `${window.location.pathname}${window.location.search}`;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [isPending, me, sessionRetryDone, router]);
  const [view, setView] = useState("overview");

  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("view");
    if (v) setView(v);
  }, []);
  useEffect(() => {
    if (me && !NAV[role].some((n) => n.key === view)) setView("overview");
  }, [me, role, view]);

  const go = (k: string) => {
    setView(k);
    window.history.replaceState(null, "", `/dashboard?view=${k}`);
  };

  // data
  const [stats, setStats] = useState<Record<string, number>>({});
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [myPizzas, setMyPizzas] = useState<Pizza[]>([]);
  const [incoming, setIncoming] = useState<Order[]>([]);
  const [incomingFilter, setIncomingFilter] = useState("");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [pendingPizzas, setPendingPizzas] = useState<Pizza[]>([]);
  const [allPizzas, setAllPizzas] = useState<Pizza[]>([]);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [editing, setEditing] = useState<Pizza | null>(null);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      if (role === "admin") {
        const [s, pp, ap, ao, pay] = await Promise.all([
          api<Record<string, number>>("/api/admin/stats"),
          api<{ items: Pizza[] }>("/api/admin/pizzas/pending"),
          api<{ items: Pizza[] }>("/api/admin/pizzas?limit=50"),
          api<{ items: Order[] }>("/api/admin/orders?limit=50"),
          api<{ items: Payment[] }>("/api/admin/payments"),
        ]);
        setStats(s);
        setPendingPizzas(pp.items);
        setAllPizzas(ap.items);
        setAdminOrders(ao.items);
        setPayments(pay.items);
      } else if (role === "vendor") {
        const [s, pz, ord, pay] = await Promise.all([
          api<Record<string, number>>("/api/vendor/stats"),
          api<{ items: Pizza[] }>("/api/vendor/pizzas"),
          api<{ items: Order[] }>(
            `/api/vendor/orders${incomingFilter ? `?status=${incomingFilter}` : ""}`,
          ),
          api<{ items: Payment[]; premium?: boolean }>("/api/vendor/payments"),
        ]);
        setStats(s);
        setMyPizzas(pz.items);
        setIncoming(ord.items);
        setPayments(pay.items);
      } else {
        const [s, ord] = await Promise.all([
          api<Record<string, number>>("/api/user/stats"),
          api<{ items: Order[] }>("/api/orders/my"),
        ]);
        setStats(s);
        setMyOrders(ord.items);
      }
    } catch {
      /* surfaced per-action */
    }
  }, [role, incomingFilter]);

  useEffect(() => {
    if (me) load();
  }, [me, load]);

  if (!me)
    return (
      <section className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-secondary border-t-primary" />
        <p className="mt-4 text-muted-foreground">Checking your session…</p>
      </section>
    );

  const logout = async () => {
    await signOut();
    await refreshSession();
    router.push("/");
    router.refresh();
  };
  const cancelOrder = async (id: string) => {
    try {
      await api(`/api/orders/${id}/cancel`, { method: "PATCH" });
      toast.success("Order cancelled");
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };
  const vendorOrder = async (id: string, status: string) => {
    try {
      await api(`/api/vendor/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Order ${status}`);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };
  const decidePizza = async (id: string, status: string) => {
    try {
      await api(`/api/admin/pizzas/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Pizza ${status}`);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };
  const delPizza = async (id: string) => {
    try {
      await api(`/api/vendor/pizzas/${id}`, { method: "DELETE" });
      toast.success("Pizza deleted");
      setConfirmDelete(null);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };
  const checkout = async () => {
    setCheckoutBusy(true);
    try {
      const r = await api<{ url: string }>(
        "/api/stripe/create-checkout-session",
        { method: "POST", body: JSON.stringify({}) },
      );
      window.location.href = r.url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Checkout failed");
      setCheckoutBusy(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl gap-0 px-4 py-6 sm:px-6">
      {/* Desktop Sidebar */}
      <aside className="sticky top-28 hidden h-[calc(100vh-9rem)] w-72 shrink-0 overflow-y-auto rounded-[2rem] border border-border/60 bg-card lg:block">
        <div className="flex h-full flex-col">
          <nav className="flex flex-col gap-1 p-3">
            {NAV[role].map((n) => (
              <button
                type="button"
                key={n.key}
                onClick={() => go(n.key)}
                className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-left text-sm font-bold transition ${view === n.key ? "bg-accent text-accent-foreground shadow-sm" : "text-secondary-foreground hover:bg-secondary"}`}
              >
                <HugeiconsIcon icon={n.icon} size={18} /> {n.label}
                {n.key === "admin-approvals" && stats.pendingPizzas > 0 && (
                  <span className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-xs text-destructive-foreground">
                    {stats.pendingPizzas}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="mt-auto p-3">
            <div className="rounded-3xl bg-secondary p-4">
              <div className="flex items-center gap-3">
                <Avatar src={me.image} name={me.name} email={me.email} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">
                    {me.name || me.email}
                  </p>
                  <p className="text-xs capitalize text-muted-foreground">
                    {role}
                    {role === "vendor"
                      ? me.premium
                        ? " · Premium ✓"
                        : " · Free plan"
                      : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-card px-4 py-2.5 text-sm font-bold text-destructive transition hover:opacity-80"
              >
                <HugeiconsIcon icon={Logout01Icon} size={16} /> Logout
              </button>
            </div>
          </div>
        </div>
      </aside>

      <section className="min-w-0 flex-1 lg:px-6">
        {/* Clean Header (No duplicate hamburger, theme toggle, or profile avatar) */}
        <div>
          <h1 className="font-heading text-2xl font-extrabold capitalize sm:text-3xl">
            {NAV[role].find((n) => n.key === view)?.label || "Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {me.name || me.email} · <span className="capitalize">{role}</span>
            {role === "vendor" && (
              <>
                {" "}
                · Premium:{" "}
                <b className={me.premium ? "text-primary" : ""}>
                  {me.premium ? "Active" : "Not active"}
                </b>
              </>
            )}
          </p>
        </div>

        {/* Mobile/Tablet Horizontal View Tabs (Replaces extra hamburger drawer) */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
          {NAV[role].map((n) => (
            <button
              type="button"
              key={n.key}
              onClick={() => go(n.key)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                view === n.key
                  ? "bg-accent text-accent-foreground shadow-sm"
                  : "bg-secondary text-secondary-foreground hover:opacity-80"
              }`}
            >
              <HugeiconsIcon icon={n.icon} size={15} />
              {n.label}
              {n.key === "admin-approvals" && stats.pendingPizzas > 0 && (
                <span className="rounded-full bg-destructive px-1.5 py-0.5 text-[10px] text-destructive-foreground">
                  {stats.pendingPizzas}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-7 space-y-6 pb-16">
          {view === "overview" && role === "user" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card title="Total orders" value={stats.total ?? 0} />
                <Card title="Pending" value={stats.pending ?? 0} />
                <Card title="Accepted" value={stats.accepted ?? 0} />
                <Card title="Cancelled" value={stats.cancelled ?? 0} />
              </div>
              <h2 className="font-heading text-xl font-bold">Recent orders</h2>
              {myOrders.length ? (
                <OrderTable orders={myOrders.slice(0, 5)} />
              ) : (
                <Empty text="No orders yet — browse the menu and place your first order." />
              )}
            </>
          )}
          {view === "overview" && role === "vendor" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card title="Total pizzas" value={stats.totalPizzas ?? 0} />
                <Card title="Approved" value={stats.approved ?? 0} />
                <Card title="Pending approval" value={stats.pending ?? 0} />
                <Card
                  title="Incoming orders"
                  value={stats.totalOrders ?? 0}
                  sub={`Pending ${stats.pendingOrders ?? 0} · Accepted ${stats.accepted ?? 0} · Cancelled ${stats.cancelled ?? 0}`}
                />
              </div>
              {!me.premium && (
                <div className="rounded-[1.75rem] border border-accent/60 bg-accent/15 p-6">
                  <h3 className="font-heading text-lg font-bold">
                    Unlock pizza creation with Premium
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    One-time lifetime payment via Stripe.{" "}
                    <Link
                      href="/dashboard?view=premium"
                      onClick={(e) => {
                        e.preventDefault();
                        go("premium");
                      }}
                      className="font-bold text-primary"
                    >
                      View Premium status →
                    </Link>
                  </p>
                </div>
              )}
              <h2 className="font-heading text-xl font-bold">
                Latest incoming orders
              </h2>
              {incoming.length ? (
                <OrderTable orders={incoming.slice(0, 5)} />
              ) : (
                <Empty text="No incoming orders yet." />
              )}
            </>
          )}
          {view === "overview" && role === "admin" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card
                  title="Total users"
                  value={stats.totalUsers ?? 0}
                  sub={`${stats.vendors ?? 0} vendors · ${stats.customers ?? 0} customers`}
                />
                <Card
                  title="Premium vendors"
                  value={stats.premiumVendors ?? 0}
                />
                <Card
                  title="Pizzas"
                  value={stats.totalPizzas ?? 0}
                  sub={`${stats.pendingPizzas ?? 0} pending approval`}
                />
                <Card
                  title="Orders"
                  value={stats.totalOrders ?? 0}
                  sub={`Pending ${stats.pendingOrders ?? 0} · Completed ${stats.completedOrders ?? 0}`}
                />
              </div>
              <h2 className="font-heading text-xl font-bold">
                Pending pizza approvals
              </h2>
              {pendingPizzas.length ? (
                <PizzaAdminList pizzas={pendingPizzas} onDecide={decidePizza} />
              ) : (
                <Empty text="No pending pizzas. New submissions will appear here." />
              )}
            </>
          )}

          {view === "my-orders" &&
            (myOrders.length ? (
              <OrderTable
                orders={myOrders}
                renderActions={(o) =>
                  o.status === "pending" ? (
                    <button
                      type="button"
                      onClick={() => cancelOrder(o._id)}
                      className="rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive"
                    >
                      Cancel
                    </button>
                  ) : null
                }
              />
            ) : (
              <Empty text="You have no orders yet." />
            ))}

          {view === "my-pizzas" && (
            <>
              {editing ? (
                <PizzaForm
                  initial={editing}
                  onDone={() => {
                    setEditing(null);
                    load();
                  }}
                  onCancel={() => setEditing(null)}
                />
              ) : myPizzas.length ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {myPizzas.map((p) => (
                    <div
                      key={p._id}
                      className="rounded-[1.75rem] border border-border/60 bg-card p-3"
                    >
                      {p.image && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <Image
                          src={p.image}
                          alt={p.name || "Pizza image"}
                          width={800}
                          height={450}
                          className="aspect-[16/9] w-full rounded-2xl object-cover"
                        />
                      )}
                      <div className="flex items-start justify-between gap-2 px-2 pt-3">
                        <h3 className="font-bold">{p.name}</h3>
                        <StatusBadge s={p.status} />
                      </div>
                      <p className="px-2 text-sm text-muted-foreground">
                        {p.category} ·{" "}
                        <span className="font-mono font-bold text-primary">
                          {money(p.price)}
                        </span>
                      </p>
                      {confirmDelete === p._id ? (
                        <p className="mt-3 flex items-center gap-2 px-2 pb-2 text-sm">
                          <span className="font-bold text-destructive">
                            Delete this pizza?
                          </span>
                          <button
                            type="button"
                            onClick={() => delPizza(p._id)}
                            className="rounded-full bg-destructive px-3 py-1.5 text-xs font-bold text-destructive-foreground"
                          >
                            Yes, delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                            className={btnGhost}
                          >
                            Keep
                          </button>
                        </p>
                      ) : (
                        <p className="mt-3 flex gap-2 px-2 pb-2">
                          <button
                            type="button"
                            onClick={() => setEditing(p)}
                            className={`${btnGhost} flex items-center gap-1.5`}
                          >
                            <HugeiconsIcon icon={Edit01Icon} size={15} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(p._id)}
                            className="flex items-center gap-1.5 rounded-full bg-destructive/10 px-4 py-2 text-sm font-bold text-destructive"
                          >
                            <HugeiconsIcon icon={Delete01Icon} size={15} />{" "}
                            Delete
                          </button>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <Empty text="No pizzas yet. Add your first pizza from Add Pizza." />
              )}
            </>
          )}

          {view === "add-pizza" &&
            (me.premium ? (
              <PizzaForm onDone={() => go("my-pizzas")} />
            ) : (
              <div className="rounded-[2rem] border border-border/60 bg-card p-8 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent text-accent-foreground">
                  <HugeiconsIcon icon={Shield01Icon} size={26} />
                </span>
                <h2 className="mt-4 font-heading text-2xl font-extrabold">
                  Premium required
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Creating pizzas requires a one-time lifetime Premium
                  membership. Activate it securely with Stripe — your email is
                  filled in automatically at checkout.
                </p>
                <button
                  type="button"
                  onClick={() => go("premium")}
                  className={`${btnPrimary} mt-5`}
                >
                  Go to Premium Status
                </button>
              </div>
            ))}

          {view === "incoming-orders" && (
            <>
              <div className="flex flex-wrap gap-2">
                {["", "pending", "accepted", "completed", "cancelled"].map(
                  (s) => (
                    <button
                      type="button"
                      key={s || "all"}
                      onClick={() => setIncomingFilter(s)}
                      className={`rounded-full px-4 py-2 text-sm font-bold ${incomingFilter === s ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
                    >
                      {s || "All"}
                    </button>
                  ),
                )}
              </div>
              {incoming.length ? (
                <OrderTable
                  orders={incoming}
                  renderActions={(o) => (
                    <>
                      {o.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => vendorOrder(o._id, "accepted")}
                            className="rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => vendorOrder(o._id, "cancelled")}
                            className="rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      {o.status === "accepted" && (
                        <button
                          type="button"
                          onClick={() => vendorOrder(o._id, "completed")}
                          className="flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground"
                        >
                          <HugeiconsIcon
                            icon={CheckmarkCircle01Icon}
                            size={13}
                          />{" "}
                          Complete
                        </button>
                      )}
                    </>
                  )}
                />
              ) : (
                <Empty text="No incoming orders in this view." />
              )}
            </>
          )}

          {view === "premium" && (
            <>
              <div className="rounded-[2rem] border border-border/60 bg-card p-7">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-heading text-2xl font-extrabold">
                      {me.premium
                        ? "Premium is active ✓"
                        : "Upgrade to Premium"}
                    </h2>
                    <p className="mt-1 max-w-lg text-sm text-muted-foreground">
                      {me.premium
                        ? "Lifetime Premium — you can create unlimited pizzas (subject to admin approval). Thank you!"
                        : "One-time lifetime payment via Stripe Checkout. Your account email is pre-filled at checkout, and Premium activates only after our server verifies the payment with Stripe (no webhooks)."}
                    </p>
                  </div>
                  {!me.premium && (
                    <button
                      type="button"
                      disabled={checkoutBusy}
                      onClick={checkout}
                      className="rounded-full bg-accent px-7 py-3.5 font-bold text-accent-foreground shadow transition hover:brightness-105 disabled:opacity-50"
                    >
                      {checkoutBusy
                        ? "Redirecting to Stripe…"
                        : "Pay with Stripe →"}
                    </button>
                  )}
                  {me.premium && (
                    <span className="rounded-full bg-accent px-5 py-2.5 font-bold text-accent-foreground">
                      Premium Active
                    </span>
                  )}
                </div>
              </div>
              <h3 className="font-heading text-xl font-bold">
                Payment history
              </h3>
              {payments.length ? (
                <div className="overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="text-xs uppercase text-muted-foreground">
                        <th className="pb-2 pr-3">Email</th>
                        <th className="pb-2 pr-3">Amount</th>
                        <th className="pb-2 pr-3">Stripe Session</th>
                        <th className="pb-2 pr-3">Status</th>
                        <th className="pb-2">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((p) => (
                        <tr key={p._id} className="border-t border-border/50">
                          <td className="py-3 pr-3">{p.email}</td>
                          <td className="py-3 pr-3 font-mono font-bold">
                            {money(p.amount)} {p.currency?.toUpperCase()}
                          </td>
                          <td className="max-w-[180px] truncate py-3 pr-3 font-mono text-xs">
                            {p.stripeSessionId}
                          </td>
                          <td className="py-3 pr-3">
                            <StatusBadge s={p.status} />
                          </td>
                          <td className="py-3">
                            {fmtDate(p.verifiedAt || p.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty text="No Premium payments yet." />
              )}
            </>
          )}

          {view === "profile" && (
            <ProfileSettings
              me={me}
              onSaved={async () => {
                await refreshSession();
                await refetch();
              }}
            />
          )}
          {view.startsWith("admin-") && view !== "admin-settings" && (
            <AdminView
              view={view}
              go={go}
              onDecide={decidePizza}
              payments={payments}
              pendingPizzas={pendingPizzas}
              allPizzas={allPizzas}
              adminOrders={adminOrders}
              reload={load}
            />
          )}
          {view === "admin-settings" && (
            <div className="rounded-[1.75rem] border border-border/60 bg-card p-6 text-sm leading-relaxed">
              <h3 className="font-heading text-lg font-bold">
                Platform settings
              </h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted-foreground">
                <li>
                  Authentication: Better Auth on Express (email/password +
                  Google). Roles are verified server-side on every API.
                </li>
                <li>
                  Premium: one-time Stripe Checkout verified via{" "}
                  <span className="font-mono">
                    POST /api/stripe/verify-payment
                  </span>{" "}
                  — no webhooks.
                </li>
                <li>
                  Image uploads: ImgBB via the Express server only (API key
                  never reaches the browser).
                </li>
                <li>
                  Customer orders use <b>Demo Payment / Cash on Delivery</b>; no
                  real charge is taken for food orders.
                </li>
                <li>
                  Admins are promoted manually in MongoDB (set{" "}
                  <span className="font-mono">role: &quot;admin&quot;</span> on
                  the user document) — never via signup.
                </li>
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function PizzaAdminList({
  pizzas,
  onDecide,
}: {
  pizzas: Pizza[];
  onDecide: (id: string, s: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {pizzas.map((p) => (
        <div
          key={p._id}
          className="rounded-[1.75rem] border border-border/60 bg-card p-3"
        >
          {p.image && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <Image
              src={p.image}
              alt={p.name || ""}
              width={800}
              height={450}
              className="aspect-[16/9] w-full rounded-2xl object-cover"
            />
          )}
          <div className="flex items-start justify-between gap-2 px-2 pt-3">
            <h3 className="font-bold">{p.name}</h3>
            <StatusBadge s={p.status} />
          </div>
          <p className="px-2 text-sm text-muted-foreground">
            {p.category} ·{" "}
            <span className="font-mono font-bold text-primary">
              {money(p.price)}
            </span>{" "}
            · by {p.vendorName || p.vendorId}
          </p>
          <p className="line-clamp-2 px-2 pt-1 text-sm text-muted-foreground">
            {p.description}
          </p>
          <p className="mt-3 flex gap-2 px-2 pb-2">
            <button
              type="button"
              onClick={() => onDecide(p._id, "approved")}
              className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
            >
              <HugeiconsIcon icon={CheckmarkCircle01Icon} size={15} /> Approve
            </button>
            <button
              type="button"
              onClick={() => onDecide(p._id, "rejected")}
              className="flex items-center gap-1 rounded-full bg-destructive/10 px-4 py-2 text-sm font-bold text-destructive"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={15} /> Reject
            </button>
          </p>
        </div>
      ))}
    </div>
  );
}

function AdminUsersTable({ roleFilter }: { roleFilter?: string }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [premium, setPremium] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  useEffect(() => {
    const qs = new URLSearchParams({ page: String(page), limit: "12" });
    if (roleFilter) qs.set("role", roleFilter);
    if (premium) qs.set("premium", premium);
    if (search) qs.set("search", search);
    api<{ items: AdminUser[]; pages: number }>(`/api/admin/users?${qs}`)
      .then((d) => {
        setUsers(d.items);
        setPages(d.pages);
      })
      .catch(() => setUsers([]));
  }, [search, premium, page, roleFilter]);
  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search name or email…"
          className={inputCls}
        />
        <select
          value={premium}
          onChange={(e) => {
            setPremium(e.target.value);
            setPage(1);
          }}
          className="rounded-full border border-border/60 bg-card px-4 py-3 text-sm outline-none sm:w-52"
        >
          <option value="">Premium: All</option>
          <option value="true">Premium only</option>
          <option value="false">Non-premium</option>
        </select>
      </div>
      {users.length ? (
        <div className="mt-4 overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase text-muted-foreground">
                <th className="pb-2 pr-3">User</th>
                <th className="pb-2 pr-3">Role</th>
                <th className="pb-2 pr-3">Premium</th>
                <th className="pb-2">Registered</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-border/50">
                  <td className="py-3 pr-3">
                    <span className="flex items-center gap-3">
                      <Avatar
                        src={u.image}
                        name={u.name}
                        email={u.email}
                        size="h-9 w-9"
                      />
                      <span>
                        <span className="block font-bold">{u.name || "—"}</span>
                        <span className="block text-xs text-muted-foreground">
                          {u.email}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className="py-3 pr-3 capitalize font-semibold">
                    {u.role}
                  </td>
                  <td className="py-3 pr-3">
                    {u.premium ? (
                      <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                        Premium
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="py-3">{fmtDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4">
          <Empty text="No users match these filters." />
        </div>
      )}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className={`${btnGhost} disabled:opacity-40`}
          >
            Previous
          </button>
          <span className="font-mono text-sm">
            {page}/{pages}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
            className={`${btnGhost} disabled:opacity-40`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

function AdminView({
  view,
  payments,
  pendingPizzas,
  allPizzas,
  adminOrders,
  onDecide,
}: {
  view: string;
  go: (k: string) => void;
  payments: Payment[];
  pendingPizzas: Pizza[];
  allPizzas: Pizza[];
  adminOrders: Order[];
  onDecide: (id: string, s: string) => void;
  reload: () => void;
}) {
  if (view === "admin-users") return <AdminUsersTable />;
  if (view === "admin-vendors") return <AdminUsersTable roleFilter="vendor" />;
  if (view === "admin-customers") return <AdminUsersTable roleFilter="user" />;
  if (view === "admin-approvals")
    return pendingPizzas.length ? (
      <PizzaAdminList pizzas={pendingPizzas} onDecide={onDecide} />
    ) : (
      <Empty text="No pending pizzas awaiting approval." />
    );
  if (view === "admin-pizzas")
    return allPizzas.length ? (
      <div className="overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="text-xs uppercase text-muted-foreground">
              <th className="pb-2 pr-3">Pizza</th>
              <th className="pb-2 pr-3">Vendor</th>
              <th className="pb-2 pr-3">Price</th>
              <th className="pb-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {allPizzas.map((p) => (
              <tr key={p._id} className="border-t border-border/50">
                <td className="py-3 pr-3 font-bold">
                  {p.name}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {p.category} · {fmtDate(p.createdAt)}
                  </span>
                </td>
                <td className="py-3 pr-3">{p.vendorName || p.vendorId}</td>
                <td className="py-3 pr-3 font-mono font-bold">
                  {money(p.price)}
                </td>
                <td className="py-3">
                  <StatusBadge s={p.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <Empty text="No pizzas on the platform yet." />
    );
  if (view === "admin-orders")
    return adminOrders.length ? (
      <OrderTable orders={adminOrders} />
    ) : (
      <Empty text="No orders yet." />
    );
  if (view === "admin-payments")
    return payments.length ? (
      <div className="overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="text-xs uppercase text-muted-foreground">
              <th className="pb-2 pr-3">Vendor Email</th>
              <th className="pb-2 pr-3">Amount</th>
              <th className="pb-2 pr-3">Stripe Session / Intent</th>
              <th className="pb-2 pr-3">Status</th>
              <th className="pb-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p._id} className="border-t border-border/50">
                <td className="py-3 pr-3">
                  {p.email}
                  <span className="block text-xs text-muted-foreground">
                    user {p.userId}
                  </span>
                </td>
                <td className="py-3 pr-3 font-mono font-bold">
                  {money(p.amount)} {(p.currency || "").toUpperCase()}
                </td>
                <td className="max-w-[220px] py-3 pr-3 font-mono text-xs">
                  <span className="block truncate">{p.stripeSessionId}</span>
                  {p.paymentIntentId && (
                    <span className="block truncate text-muted-foreground">
                      {p.paymentIntentId}
                    </span>
                  )}
                </td>
                <td className="py-3 pr-3">
                  <StatusBadge s={p.status} />
                </td>
                <td className="py-3">{fmtDate(p.verifiedAt || p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <Empty text="No Premium payment records yet." />
    );
  return null;
}

function ProfileSettings({
  me,
  onSaved,
}: {
  me: SessionUser;
  onSaved: () => Promise<void>;
}) {
  const [name, setName] = useState(me.name || "");
  const [preview, setPreview] = useState<string | null>(me.image || null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      let image = preview || undefined;
      if (file) {
        const form = new FormData();
        form.append("image", file);
        const token = await getTokenFromClient();
        const res = await fetch(`${API_URL}/api/upload/image`, {
          method: "POST",
          body: form,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const d = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(d?.error || "Upload failed");
        image = d.url;
        setPreview(d.url);
        setFile(null);
      }
      await api("/api/users/me/profile", {
        method: "PATCH",
        body: JSON.stringify({ name, image }),
      });
      toast.success("Profile updated");
      await onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      onSubmit={save}
      className="max-w-lg rounded-[1.75rem] border border-border/60 bg-card p-6"
    >
      <div className="flex items-center gap-4">
        <Avatar src={preview} name={name} email={me.email} size="h-20 w-20" />
        <label className={`${btnGhost} cursor-pointer`}>
          Change photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                setPreview(URL.createObjectURL(f));
              }
            }}
          />
        </label>
      </div>
      <label className="mt-5 block text-sm font-bold">
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`${inputCls} mt-1.5`}
        />
      </label>
      <label className="mt-4 block text-sm font-bold">
        Email
        <input
          value={me.email}
          disabled
          className={`${inputCls} mt-1.5 opacity-60`}
        />
      </label>
      <p className="mt-4 text-sm text-muted-foreground">
        Role: <b className="capitalize text-foreground">{me.role}</b>
        {me.role === "vendor" && (
          <>
            {" "}
            · Premium:{" "}
            <b className="text-foreground">
              {me.premium ? "Active" : "Not active"}
            </b>
          </>
        )}
      </p>
      <button type="submit" disabled={busy} className={`${btnPrimary} mt-5`}>
        {busy ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
