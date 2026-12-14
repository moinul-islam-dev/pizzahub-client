"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { signInSocial, signUp, updateUser } from "@/lib/actions/auth-actions";
import { API_URL } from "@/lib/api";
import { refreshSession } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

// Express /api/upload/image is JWT-protected: a Better Auth JWT is required.
async function uploadImage(file: File): Promise<string> {
  const token = await getTokenFromClient();
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${API_URL}/api/upload/image`, {
    method: "POST",
    body: form,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || "Image upload failed");
  return data.url as string;
}

export function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"user" | "vendor">("user");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.type)
    ) {
      return toast.error("Please choose a JPG, PNG, WebP or GIF image");
    }
    if (f.size > 5 * 1024 * 1024) {
      return toast.error("Image must be under 5MB");
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const removePhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      // 1) Account first via Next.js Server Action (role sanitized server-side).
      //    Express upload is JWT-protected, so the session/JWT must exist before uploading.
      const res = await signUp({ name, email, password, role });
      if (!res.success) throw new Error(res.message || "Sign up failed");

      await refreshSession(); // session cookie set -> JWT mintable, Navbar syncs

      // 2) Optional profile photo: Express (Bearer JWT) -> ImgBB, then persist via Server Action
      if (file) {
        try {
          const image = await uploadImage(file);
          await updateUser({ image });
          await refreshSession();
        } catch {
          toast(
            "Account created, but the profile photo could not be uploaded. You can add it later in Profile Settings.",
            { icon: "⚠️" },
          );
        }
      }

      toast.success("Account created — welcome to PizzaHub!");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    const res = await signInSocial("google");
    if (res.success && res.url) {
      window.location.href = res.url;
    } else {
      toast.error(res.message || "Google sign-in failed");
    }
  };

  const cls =
    "w-full rounded-full border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary";

  return (
    <form onSubmit={submit} className="mt-6">
      <div className="flex items-center gap-4">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Profile preview"
            className="h-20 w-20 rounded-full object-cover shadow"
          />
        ) : (
          <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-secondary font-heading text-xl font-extrabold text-primary">
            PH
          </span>
        )}
        <div className="flex flex-col gap-2 text-sm">
          <label className="cursor-pointer rounded-full bg-secondary px-4 py-2 text-center font-bold hover:opacity-80">
            {file ? "Change photo" : "Upload photo (optional)"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => pick(e.target.files?.[0])}
            />
          </label>
          {file && (
            <button
              type="button"
              onClick={removePhoto}
              className="cursor-pointer rounded-full px-4 py-2 font-bold text-destructive hover:bg-destructive/10"
            >
              Remove photo
            </button>
          )}
          <span className="text-xs text-muted-foreground">
            JPG/PNG/WebP/GIF · max 5MB
          </span>
        </div>
      </div>

      <label className="mt-5 block text-sm font-bold">
        Full name
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`${cls} mt-1.5`}
          placeholder="Your name"
        />
      </label>

      <label className="mt-4 block text-sm font-bold">
        Email
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${cls} mt-1.5`}
          placeholder="you@example.com"
        />
      </label>

      <label className="mt-4 block text-sm font-bold">
        Password
        <input
          required
          type="password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`${cls} mt-1.5`}
          placeholder="At least 8 characters"
        />
      </label>

      <span className="mt-5 block text-sm font-bold">I am a…</span>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {(["user", "vendor"] as const).map((r) => (
          <button
            type="button"
            key={r}
            onClick={() => setRole(r)}
            className={`cursor-pointer rounded-full px-4 py-3 text-sm font-bold transition ${
              role === r
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:opacity-80"
            }`}
          >
            {r === "user" ? "Customer" : "Vendor / Pizzeria"}
          </button>
        ))}
      </div>

      <button
        type="submit"
        disabled={busy}
        className="mt-6 w-full cursor-pointer rounded-full bg-primary py-3.5 font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Creating account…" : "Sign Up"}
      </button>

      <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <button
        type="button"
        onClick={google}
        className="w-full cursor-pointer rounded-full border border-border bg-background py-3.5 font-bold transition hover:bg-secondary"
      >
        Continue with Google
      </button>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
