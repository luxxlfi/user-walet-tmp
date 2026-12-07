"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Home, LayoutGrid, ScrollText, Settings, UserRound, Users, Wallet, type LucideIcon } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { AccountSwitcher } from "@/features/wallet/account-switcher";
import { formatTMP } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCurrentAccount } from "@/stores/session-store";
import { useSettings } from "@/stores/settings-store";

const items: { href: string; label: string; Icon: LucideIcon; match: (p: string) => boolean }[] = [
  { href: "/", label: "Beranda", Icon: Home, match: (p) => p === "/" },
  { href: "/wallet", label: "Dompet", Icon: Wallet, match: (p) => p.startsWith("/wallet") || p.startsWith("/withdrawal") },
  { href: "/assets", label: "Aset", Icon: BarChart3, match: (p) => p.startsWith("/assets") },
  { href: "/activities", label: "Aktivitas", Icon: ScrollText, match: (p) => p.startsWith("/activities") },
  { href: "/services", label: "Layanan", Icon: LayoutGrid, match: (p) => p.startsWith("/services") },
  { href: "/profile", label: "Profil", Icon: UserRound, match: (p) => p.startsWith("/profile") || p.startsWith("/notifications") },
  { href: "/settings", label: "Pengaturan", Icon: Settings, match: (p) => p.startsWith("/settings") },
];

/** Navigasi desktop (1024px ke atas). Di HP dan tablet yang tampil adalah BottomNav. */
export function Sidebar() {
  const pathname = usePathname();
  const account = useCurrentAccount();
  const hide = useSettings((s) => s.hideBalance);
  const [switching, setSwitching] = useState(false);

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-white lg:flex">
      <Link
        href="/"
        className="bg-brand-gradient px-5 py-5 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        aria-label="Token Merah Putih, ke Beranda"
      >
        <BrandLogo />
      </Link>

      <nav aria-label="Navigasi utama" className="flex-1 space-y-1 overflow-y-auto p-3">
        {items.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-2",
                active ? "bg-brand-soft text-brand" : "text-ink hover:bg-neutral-100",
              )}
            >
              <item.Icon className="size-5" strokeWidth={active ? 2.5 : 2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-border p-3">
        <div className="rounded-xl bg-brand-pink p-3">
          <p className="truncate font-bold text-ink">{account.name}</p>
          <p className="text-sm text-ink-2">{account.id}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-2">{hide ? "•••••• TMP" : formatTMP(account.balance)}</p>
        </div>
        <button
          type="button"
          onClick={() => setSwitching(true)}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border text-sm font-bold text-ink transition hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-brand-2"
        >
          <Users className="size-4" />
          Ganti Akun Demo
        </button>
        <p className="px-1 text-xs text-ink-2">Prototype · semua data simulasi</p>
      </div>

      <AccountSwitcher open={switching} onOpenChange={setSwitching} />
    </aside>
  );
}
