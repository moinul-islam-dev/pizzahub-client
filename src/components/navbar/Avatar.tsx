"use client";

import { useState } from "react";

/**
 * Two-letter initials, PizzaHub-wide rule:
 * - "Moinul Islam" / "S M Moinul Islam" -> first letter of first + last word ("MI" / "SI")
 * - "Teuchi" (single word) -> first 2 characters ("TE")
 * - no name, email only -> first 2 characters of the email prefix
 */
export function getInitials(
  name?: string | null,
  email?: string | null,
): string {
  const words = (name || "").trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  const prefix = (email || "").split("@")[0].trim();
  if (prefix) return prefix.slice(0, 2).toUpperCase();
  return "PH";
}

function initialsTextSize(size: string): string {
  if (size.includes("h-20") || size.includes("w-20")) return "text-lg";
  if (size.includes("h-14") || size.includes("h-12")) return "text-sm";
  return "text-[11px]";
}

/**
 * Single avatar renderer for the whole app.
 * Priority: valid stored image (ImgBB upload or Google OAuth picture in user.image)
 * -> two-letter initials badge on error/missing (bg-primary design token).
 */
export function Avatar({
  src,
  name,
  email,
  size = "h-10 w-10",
}: {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  size?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const [prevSrc, setPrevSrc] = useState(src);

  // Reset the error flag whenever the source changes (new user / new upload).
  if (prevSrc !== src) {
    setPrevSrc(src);
    setImgError(false);
  }

  const validSrc = typeof src === "string" && src.trim() !== "" ? src : null;

  if (validSrc && !imgError) {
    return (
      <span
        className={`inline-block shrink-0 overflow-hidden rounded-full ${size}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={validSrc}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={name || email || "User"}
      className={`grid shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground ${initialsTextSize(size)} ${size}`}
    >
      {getInitials(name, email)}
    </span>
  );
}
