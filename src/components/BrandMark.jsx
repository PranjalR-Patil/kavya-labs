export default function BrandMark({ dark = false, size = "md" }) {
  const iconSize = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const textSize = size === "sm" ? "text-base" : "text-lg";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={`${iconSize} shrink-0`}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={dark ? "#111C33" : "#0B1220"}
          stroke={dark ? "rgba(255,255,255,0.14)" : "transparent"}
          strokeWidth="2"
        />
        <path
          d="M20 18v28"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M43 18L26.5 32 43 46"
          stroke="#10B981"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="44" cy="18" r="3" fill="#34D399" />
      </svg>
      <span
        className={`font-display ${textSize} font-bold tracking-tight ${
          dark ? "text-white" : "text-[#0b1220]"
        }`}
      >
        Kavya <span className="text-emerald-600 dark:text-emerald-400">Labs</span>
      </span>
    </span>
  );
}
