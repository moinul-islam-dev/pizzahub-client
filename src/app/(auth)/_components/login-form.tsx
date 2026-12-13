"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaEye, FaEyeSlash, FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { signIn, signInSocial } from "@/lib/actions/auth-actions";
import { cn } from "@/lib/utils";

type Provider = "google" | "github";

interface FormFields {
  email: string;
  password: string;
}

interface LoginFormProps extends React.ComponentProps<"div"> {
  passwordReset?: string;
}

const initialData: FormFields = { email: "", password: "" };

export function LoginForm({
  passwordReset,
  className,
  ...props
}: LoginFormProps) {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSocialLoading, setIsSocialLoading] = useState<Provider | null>(null);
  const [formData, setFormData] = useState<FormFields>(initialData);
  const [showPassword, setShowPassword] = useState(false);

  const isBusy = isSubmitting || isSocialLoading !== null;

  const router = useRouter();

  const handleChange = (field: keyof FormFields, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (error) setError("");
  };

  const handleSocialAuth = async (provider: Provider) => {
    // if (isSocialLoading) return;  // ইতিমধ্যে একটা OAuth চলছে? ইগনোর
    if (isBusy) return; // ইতিমধ্যে একটা OAuth চলছে? ইগনোর

    setError("");
    setIsSocialLoading(provider);

    try {
      const res = await signInSocial(provider);

      if (!res.success || !res.url) {
        setError(res.message ?? "Social sign-in failed. Please try again.");
        setIsSocialLoading(null); // fail হলে loading reset
        return;
      }

      // সফল — browser কে OAuth page-এ পাঠাও
      // ⚠️ এখানে setSocialLoading(null) দরকার নেই — page unload হবে

      // router.push(res.url);  // ❌ ভুল — external URL-এ Next router কাজ করবে না
      window.location.href = res.url;

      toast.success("Login successful.");
    } catch (err) {
      console.error("Social sign-in error: ", err);
      setError("Something went wrong. Please try again.");
      setIsSocialLoading(null); // fail হলে loading reset
    }
  };

  const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // if (isSubmitting) return;
    if (isBusy) return;

    setError("");

    const trimmedEmail = formData.email.trim();

    if (!trimmedEmail) {
      setError("Please Enter Email.");
      return;
    }

    if (!formData.password) {
      setError("Please Enter Password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await signIn({
        email: trimmedEmail,
        password: formData.password,
      });

      if (!res.success || !res.user) {
        setError("Invalid email or password.");
        return;
      }

      toast("Login successful.");

      router.replace("/");
      router.refresh();
    } catch (err) {
      console.error("Sign-in error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          {passwordReset === "success" && (
            <p className="text-sm text-green-600">
              Your password has been reset successfully. Please sign in with
              your new password.
            </p>
          )}

          <form onSubmit={handleEmailAuth}>
            <FieldGroup>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  autoComplete="email"
                  placeholder="m@example.com"
                  disabled={isBusy}
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <span
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </span>
                </div>

                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Your password"
                    value={formData.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    autoComplete="current-password"
                    minLength={8}
                    required
                    disabled={isBusy}
                    className="pr-10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    disabled={isBusy}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <FaEyeSlash className="size-4" />
                    ) : (
                      <FaEye className="size-4" />
                    )}
                  </button>
                </div>
              </Field>
              <Field>
                <Button type="submit" disabled={isBusy}>
                  {isSubmitting ? "Signing in..." : "Login"}
                </Button>

                <Separator className="h-px bg-gray-200 my-5" />

                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocialAuth("google")}
                  disabled={isSubmitting || isSocialLoading !== null}
                >
                  {isSocialLoading === "google"
                    ? "Redirecting..."
                    : "Login with Google"}
                  <FcGoogle />
                </Button>

                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocialAuth("github")}
                  disabled={isSubmitting || isSocialLoading !== null}
                >
                  {isSocialLoading === "github"
                    ? "Redirecting..."
                    : "Login with Github"}
                  <FaGithub />
                </Button>

                <FieldDescription className="text-center">
                  Don&apos;t have an account?{" "}
                  <Link href="/signup">Sign up</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
