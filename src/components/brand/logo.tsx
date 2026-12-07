"use client";

import { cn } from "@/lib/utils";
import { SmartImage } from "./art";

/** Tanda bendera berkibar. Placeholder sampai /public/images/logo-mark.png tersedia. */
function FlagMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 56" className={className} aria-hidden>
      <path d="M2 6c12 6 22 8 34 2 9-4 17-5 26-2-3 11-12 18-24 20C24 28 12 22 2 6z" fill="#ff3b45" />
      <path
        d="M10 22c10 6 20 7 30 3 8-3 14-2 20 1-6 12-17 22-34 26 6-8 6-15-2-20-6-3-10-6-14-10z"
        fill="#fff"
      />
    </svg>
  );
}

export function BrandLogo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2 text-white", className)}>
      <SmartImage
        src="/images/logo-mark.png"
        alt=""
        className="size-11 shrink-0"
        imgClassName="object-contain"
        fallback={<FlagMark className="absolute inset-0 size-full drop-shadow" />}
      />
      {!compact && (
        <span className="text-[17px] leading-[1.05] font-extrabold tracking-tight">
          Token
          <br />
          Merah Putih
        </span>
      )}
    </span>
  );
}

/** Koin TMP bulat dari /public/images/logo-coin.png. SVG di bawah hanya cadangan kalau file-nya hilang. */
export function TmpCoin({ className }: { className?: string }) {
  return (
    <SmartImage
      src="/images/logo-coin.png"
      alt=""
      className={cn("size-16 shrink-0 rounded-full", className)}
      imgClassName="object-contain"
      fallback={
        <svg viewBox="0 0 64 64" className="absolute inset-0 size-full" aria-hidden>
          <defs>
            <radialGradient id="tmp-coin" cx="35%" cy="28%" r="80%">
              <stop offset="0" stopColor="#ff4a52" />
              <stop offset="0.55" stopColor="#d71920" />
              <stop offset="1" stopColor="#8a0010" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="31" fill="#fff" />
          <circle cx="32" cy="32" r="28.5" fill="url(#tmp-coin)" />
          <path d="M6 41c9-7 18-7 27-2 8 4 16 3 25-3-3 14-13 23-26 23-12 0-21-7-26-18z" fill="#fff" />
          <text
            x="32"
            y="31"
            textAnchor="middle"
            fontSize="15"
            fontWeight="800"
            fill="#fff"
            fontFamily="var(--font-jakarta), sans-serif"
          >
            TMP
          </text>
        </svg>
      }
    />
  );
}

/** Logo "S" TV Sulut / SuperApp. Placeholder sampai /public/images/logo-superapp.png tersedia. */
export function SuperAppMark({ className }: { className?: string }) {
  return (
    <SmartImage
      src="/images/logo-superapp.png"
      alt=""
      className={cn("size-12 shrink-0 rounded-2xl bg-white shadow-md", className)}
      imgClassName="object-contain p-1"
      fallback={
        <svg viewBox="0 0 48 48" className="absolute inset-0 size-full" aria-hidden>
          <rect width="48" height="48" rx="12" fill="#fff" />
          <path d="M33 13H20l-7 5 7 5h9l6 4-6 4H15v4h14l7-4v-8l-7-5h-9l-2-1 2-1h13z" fill="#d71920" />
          <path d="M20 23h9l6 4-6 4H15l5-3h6l-6-5z" fill="#3f3f46" />
        </svg>
      }
    />
  );
}
