"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Coffee,
  CupSoda,
  Croissant,
  FerrisWheel,
  Gift,
  LayoutGrid,
  Mountain,
  Music2,
  Palmtree,
  Play,
  ShoppingBag,
  Store,
  Ticket,
  UtensilsCrossed,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ArtKey } from "@/types";

interface ArtSpec {
  /** File di /public/images. Kalau belum ada, tampil gradien + ikon di bawah ini. */
  file: string;
  bg: string;
  Icon: LucideIcon;
  label?: string;
}

/**
 * Daftar gambar. Untuk mengganti placeholder dengan foto asli, cukup taruh
 * file dengan nama yang sama di /public/images. Tidak perlu ubah kode.
 */
export const ART: Record<ArtKey, ArtSpec> = {
  cafe: { file: "cafe.jpg", bg: "from-amber-900 via-stone-800 to-stone-950", Icon: Coffee, label: "Kafe Rakyat" },
  concert: { file: "concert.jpg", bg: "from-fuchsia-700 via-purple-800 to-indigo-950", Icon: Music2, label: "Sheila On 7" },
  dufan: { file: "dufan.jpg", bg: "from-sky-400 via-sky-600 to-blue-800", Icon: FerrisWheel, label: "Dufan · Ancol" },
  ancol: { file: "ancol.jpg", bg: "from-teal-400 via-cyan-600 to-blue-800", Icon: Palmtree, label: "Ancol" },
  tiktok: { file: "tiktok.png", bg: "from-neutral-800 to-black", Icon: Play, label: "TikTok" },
  tv: { file: "tv-sulut.jpg", bg: "from-sky-300 via-sky-500 to-blue-800", Icon: Mountain },
  merchant: { file: "merchant.jpg", bg: "from-rose-400 via-red-600 to-red-900", Icon: ShoppingBag },
  reward: { file: "reward.jpg", bg: "from-amber-300 via-amber-500 to-orange-600", Icon: Gift },
  transfer: { file: "transfer.jpg", bg: "from-red-500 via-red-700 to-red-900", Icon: ArrowLeftRight },
  voucher: { file: "voucher.jpg", bg: "from-rose-300 via-rose-500 to-red-700", Icon: Ticket },
  kopi: { file: "kopi.png", bg: "from-amber-100 to-amber-300", Icon: Coffee },
  teh: { file: "teh.png", bg: "from-orange-100 to-orange-300", Icon: CupSoda },
  roti: { file: "roti.png", bg: "from-yellow-100 to-amber-300", Icon: Croissant },
  paket: { file: "paket.png", bg: "from-stone-100 to-stone-300", Icon: UtensilsCrossed },
  program1: { file: "program-ekonomi.jpg", bg: "from-emerald-400 via-teal-600 to-sky-800", Icon: Waves },
  program2: { file: "program-umkm.jpg", bg: "from-orange-400 via-red-500 to-rose-800", Icon: Store },
  program3: { file: "program-bunaken.jpg", bg: "from-cyan-300 via-blue-500 to-indigo-800", Icon: Waves },
  superapp: { file: "superapp.jpg", bg: "from-red-500 via-red-700 to-red-900", Icon: LayoutGrid },
};

const LIGHT: ArtKey[] = ["kopi", "teh", "roti", "paket"];

type Status = "loading" | "ok" | "missing";

/** Gambar yang diam-diam mundur ke `fallback` kalau file-nya belum ada. */
export function SmartImage({
  src,
  alt,
  className,
  imgClassName,
  fallback,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallback: React.ReactNode;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [status, setStatus] = useState<Status>("loading");

  // Event load/error bisa terjadi sebelum React terpasang, jadi cek ulang di sini.
  useEffect(() => {
    const img = ref.current;
    if (!img || !img.complete) return;
    setStatus(img.naturalWidth > 0 ? "ok" : "missing");
  }, []);

  return (
    <span className={cn("relative block overflow-hidden", className)}>
      {status !== "ok" && fallback}
      {status !== "missing" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={ref}
          src={src}
          alt={alt}
          onLoad={() => setStatus("ok")}
          onError={() => setStatus("missing")}
          className={cn("absolute inset-0 size-full object-cover", status !== "ok" && "opacity-0", imgClassName)}
        />
      )}
    </span>
  );
}

export function Art({
  name,
  className,
  alt = "",
  showLabel = true,
  iconClassName,
}: {
  name: ArtKey;
  className?: string;
  alt?: string;
  showLabel?: boolean;
  iconClassName?: string;
}) {
  const spec = ART[name];
  const light = LIGHT.includes(name);

  return (
    <SmartImage
      src={`/images/${spec.file}`}
      alt={alt}
      className={className}
      fallback={
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 flex flex-col items-center justify-center gap-1 bg-gradient-to-br",
            spec.bg,
            light ? "text-amber-900/70" : "text-white",
          )}
        >
          <spec.Icon className={cn("size-[38%] max-h-12 max-w-12", iconClassName)} strokeWidth={1.6} />
          {showLabel && spec.label && (
            <span className="px-1 text-center text-[10px] leading-tight font-bold tracking-wide">{spec.label}</span>
          )}
        </span>
      }
    />
  );
}
