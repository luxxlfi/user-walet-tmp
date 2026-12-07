"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Home, ScrollText, UserRound, type LucideIcon } from "lucide-react";
import { TmpCoin } from "@/components/brand/logo";
import { EASE, gsap, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSettings } from "@/stores/settings-store";

const items: { href: string; label: string; Icon: LucideIcon; match: (p: string) => boolean }[] = [
  { href: "/", label: "Beranda", Icon: Home, match: (p) => p === "/" },
  { href: "/assets", label: "Aset", Icon: BarChart3, match: (p) => p.startsWith("/assets") },
  { href: "/activities", label: "Aktivitas", Icon: ScrollText, match: (p) => p.startsWith("/activities") },
  { href: "/profile", label: "Profil", Icon: UserRound, match: (p) => p.startsWith("/profile") || p.startsWith("/settings") },
];

/** Halaman dengan tombol aksi menempel di bawah. Navigasi disembunyikan supaya tidak bertumpuk. */
const HIDDEN_ON = ["/wallet/send", "/wallet/confirm", "/wallet/receive", "/services/cafe", "/services/events", "/services/merchant"];

export const hasBottomNav = (pathname: string) => !HIDDEN_ON.some((p) => pathname.startsWith(p));

function NavLink({ item, active }: { item: (typeof items)[number]; active: boolean }) {
  const iconRef = useRef<HTMLSpanElement>(null);
  const wasActive = useRef(active);
  const animations = useSettings((s) => s.animations);

  // Ikon memantul sekali saat tab ini baru saja jadi aktif.
  useLayoutEffect(() => {
    const becameActive = active && !wasActive.current;
    wasActive.current = active;
    const icon = iconRef.current;
    if (!becameActive || !icon || !animations || prefersReducedMotion()) return;
    const tween = gsap.fromTo(icon, { scale: 0.6, y: 5 }, { scale: 1, y: 0, duration: 0.55, ease: EASE.pop, clearProps: "transform" });
    return () => {
      tween.kill();
      gsap.set(icon, { clearProps: "transform" });
    };
  }, [active, animations]);

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-2",
        active ? "text-brand-2" : "text-ink",
      )}
    >
      <span ref={iconRef} className="inline-flex">
        <item.Icon className="size-6" strokeWidth={active ? 2.6 : 2} fill={active && item.href === "/" ? "currentColor" : "none"} />
      </span>
      {item.label}
    </Link>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  if (!hasBottomNav(pathname)) return null;
  const walletActive = pathname.startsWith("/wallet") || pathname.startsWith("/withdrawal");

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur md:max-w-[640px] lg:hidden"
    >
      <div className="flex items-end">
        <NavLink item={items[0]} active={items[0].match(pathname)} />
        <NavLink item={items[1]} active={items[1].match(pathname)} />
        <div className="flex flex-1 justify-center">
          <Link
            href="/wallet"
            aria-label="Dompet TMP"
            aria-current={walletActive ? "page" : undefined}
            className={cn(
              "-mt-7 mb-1 grid size-[4.5rem] place-items-center rounded-full bg-white shadow-[0_8px_20px_-6px_rgb(168_0_18/0.55)] transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2",
              walletActive && "ring-2 ring-brand-2/40",
            )}
          >
            <TmpCoin className="size-16" />
          </Link>
        </div>
        <NavLink item={items[2]} active={items[2].match(pathname)} />
        <NavLink item={items[3]} active={items[3].match(pathname)} />
      </div>
    </nav>
  );
}
