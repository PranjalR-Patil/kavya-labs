"use client";

import { useState } from "react";

function getInitials(name, email) {
  const source = (name || email || "K").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function UserAvatar({ src, name, email, size = "sm" }) {
  const [imgError, setImgError] = useState(false);

  const dimensions =
    size === "lg" ? "h-14 w-14 text-lg" : size === "md" ? "h-10 w-10 text-sm" : "h-8 w-8 text-xs";

  if (src && !imgError) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name ? `${name}'s profile picture` : "User profile picture"}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${dimensions} shrink-0 rounded-full border border-slate-200 object-cover bg-slate-100`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${dimensions} inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-600 font-semibold text-white`}
    >
      {getInitials(name, email)}
    </span>
  );
}
