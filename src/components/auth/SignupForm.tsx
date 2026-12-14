"use client";

import {
  CheckmarkCircle02Icon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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

export function SignupForm({
  redirectTo = "/dashboard",
}: {
  redirectTo?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState<"user" | "vendor">("user");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  // ১. রিয়েল-টাইম পাসওয়ার্ড রুলস চেক
  const passwordRules = [
    {
      label: "A minimum of 8 characters",
      isValid: password.length >= 8,
    },
    {
      label: "Lower and uppercase letters",
      isValid: /[a-z]/.test(password) && /[A-Z]/.test(password),
    },
    {
      label: "At least 1 number",
      isValid: /[0-9]/.test(password),
    },
    {
      label: "At least 1 symbol",
      isValid: /[^a-zA-Z0-9]/.test(password),
    },
  ];

  // ২. পাসওয়ার্ড স্ট্রেংথ ক্যালকুলেশন
  const passedCount = passwordRules.filter((rule) => rule.isValid).length;

  const getStrengthDetails = () => {
    if (password.length === 0) {
      return { label: "", color: "bg-muted", width: "w-0", textColor: "" };
    }
    switch (passedCount) {
      case 0:
      case 1:
        return {
          label: "Weak",
          color: "bg-destructive",
          width: "w-1/4",
          textColor: "text-destructive",
        };
      case 2:
        return {
          label: "Fair",
          color: "bg-amber-500",
          width: "w-2/4",
          textColor: "text-amber-600 dark:text-amber-400",
        };
      case 3:
        return {
          label: "Good",
          color: "bg-sky-500",
          width: "w-3/4",
          textColor: "text-sky-600 dark:text-sky-400",
        };
      case 4:
        return {
          label: "Very Strong",
          color: "bg-primary",
          width: "w-full",
          textColor: "text-primary",
        };
      default:
        return { label: "", color: "bg-muted", width: "w-0", textColor: "" };
    }
  };

  const strength = getStrengthDetails();

  const validatePassword = (): boolean => {
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return false;
    }
    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
      setError("Password must contain both lowercase and uppercase letters.");
      return false;
    }
    if (!/[0-9]/.test(password)) {
      setError("Password must contain at least 1 number.");
      return false;
    }
    if (!/[^a-zA-Z0-9]/.test(password)) {
      setError("Password must contain at least 1 symbol.");
      return false;
    }
    if (password !== confirmPassword) {
      setError("Passwords don't match. Check both fields and try again.");
      return false;
    }
    return true;
  };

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
    if (busy) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!validatePassword()) return;

    setError("");
    setBusy(true);
    try {
      // 1) Account first via Next.js Server Action (role sanitized server-side).
      //    Express upload is JWT-protected, so the session/JWT must exist before uploading.
      const res = await signUp({
        name: trimmedName,
        email: trimmedEmail,
        password,
        role,
      });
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
      // replace (not push + refresh-after-push): avoids returning to the
      // signup form via Back (its server guard bounces to the dashboard).
      router.replace(redirectTo);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign up failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    if (busy) return;
    setError("");
    const res = await signInSocial("google", redirectTo);
    if (res.success && res.url) {
      window.location.href = res.url;
    } else {
      toast.error(res.message || "Google sign-in failed");
    }
  };

  const cls =
    "w-full rounded-full border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary disabled:opacity-50";

  return (
    <form onSubmit={submit} className="mt-6">
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-2xl bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive"
        >
          {error}
        </p>
      )}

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
              disabled={busy}
              onChange={(e) => pick(e.target.files?.[0])}
            />
          </label>
          {file && (
            <button
              type="button"
              disabled={busy}
              onClick={removePhoto}
              className="cursor-pointer rounded-full px-4 py-2 font-bold text-destructive hover:bg-destructive/10 disabled:opacity-50"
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
          disabled={busy}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError("");
          }}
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
          disabled={busy}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          className={`${cls} mt-1.5`}
          placeholder="you@example.com"
        />
      </label>

      <div className="mt-4">
        <label htmlFor="signup-password" className="block text-sm font-bold">
          Password
        </label>
        <div className="relative mt-1.5">
          <input
            id="signup-password"
            required
            type={showPassword ? "text" : "password"}
            minLength={8}
            value={password}
            disabled={busy}
            autoComplete="new-password"
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError("");
            }}
            className={`${cls} pr-11`}
            placeholder="At least 8 characters"
          />
          <button
            type="button"
            tabIndex={-1}
            disabled={busy}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            <HugeiconsIcon
              icon={showPassword ? ViewOffSlashIcon : ViewIcon}
              size={18}
            />
          </button>
        </div>

        {/* Password Strength Bar & Checklist */}
        <div className="mt-3 rounded-2xl border border-border/50 bg-secondary/40 p-3.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">
                Password strength
              </span>
              <span className={`font-bold ${strength.textColor}`}>
                {strength.label}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full transition-all duration-300 ${strength.color} ${strength.width}`}
              />
            </div>
          </div>

          <ul className="mt-3 space-y-1.5 text-xs">
            {passwordRules.map((rule) => (
              <li
                key={rule.label}
                className="flex items-center gap-2 transition-colors duration-200"
              >
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  size={16}
                  className={
                    rule.isValid
                      ? "shrink-0 text-primary"
                      : "shrink-0 text-muted-foreground/40"
                  }
                />
                <span
                  className={
                    rule.isValid
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground"
                  }
                >
                  {rule.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor="signup-confirm-password"
          className="block text-sm font-bold"
        >
          Confirm Password
        </label>
        <div className="relative mt-1.5">
          <input
            id="signup-confirm-password"
            required
            type={showConfirmPassword ? "text" : "password"}
            minLength={8}
            value={confirmPassword}
            disabled={busy}
            autoComplete="new-password"
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (error) setError("");
            }}
            className={`${cls} pr-11`}
            placeholder="Re-enter your password"
          />
          <button
            type="button"
            tabIndex={-1}
            disabled={busy}
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            <HugeiconsIcon
              icon={showConfirmPassword ? ViewOffSlashIcon : ViewIcon}
              size={18}
            />
          </button>
        </div>
      </div>

      <span className="mt-5 block text-sm font-bold">I am a…</span>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {(["user", "vendor"] as const).map((r) => (
          <button
            type="button"
            key={r}
            disabled={busy}
            onClick={() => setRole(r)}
            className={`cursor-pointer rounded-full px-4 py-3 text-sm font-bold transition disabled:opacity-50 ${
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
        disabled={busy}
        onClick={google}
        className="w-full cursor-pointer rounded-full border border-border bg-background py-3.5 font-bold transition hover:bg-secondary disabled:opacity-50"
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
