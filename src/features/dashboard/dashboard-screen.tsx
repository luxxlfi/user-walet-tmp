"use client";

import Link from "next/link";
import { BadgeCheck, Coffee, Gamepad2, Gift, LayoutGrid, Music2, Play, ShoppingBag, Ticket, Tv, type LucideIcon } from "lucide-react";
import { Art } from "@/components/brand/art";
import { SuperAppMark } from "@/components/brand/logo";
import { HomeHeader } from "@/components/layout/headers";
import { DemoNotice, SectionTitle } from "@/components/shared/ui-bits";
import { TransactionList } from "@/features/transactions/transaction-card";
import { useHistory } from "@/features/transactions/use-history";
import { WalletCard, WithdrawalCard } from "@/features/wallet/wallet-card";

const services: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/services/cafe", label: "Kafe Rakyat", Icon: Coffee },
  { href: "/services/events", label: "Konser & Event", Icon: Music2 },
  { href: "/services/vouchers", label: "Voucher Hiburan", Icon: Ticket },
  { href: "/services/tv", label: "TV Rakyat", Icon: Tv },
  { href: "/services/merchant", label: "Belanja & Merchant", Icon: ShoppingBag },
  { href: "/services/rewards#tukar-poin", label: "Tukar Poin", Icon: Gift },
  { href: "/services/rewards", label: "Game & Reward", Icon: Gamepad2 },
  { href: "/services", label: "Lainnya", Icon: LayoutGrid },
];

export function QuickServices() {
  return (
    <nav aria-label="Layanan cepat" className="grid grid-cols-4 gap-x-2 gap-y-3">
      {services.map(({ href, label, Icon }) => (
        <Link
          key={label}
          href={href}
          data-animate
          className="group flex flex-col items-center gap-1.5 rounded-2xl text-center focus-visible:outline-2 focus-visible:outline-brand-2"
        >
          <span className="grid size-16 place-items-center rounded-2xl border border-brand-soft bg-gradient-to-b from-white to-brand-pink text-brand-2 shadow-soft transition group-active:scale-95">
            <Icon className="size-8" strokeWidth={1.9} />
          </span>
          <span className="text-[13px] leading-tight font-bold text-ink">{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function TVSulutBanner() {
  return (
    <Link
      href="/services/tv"
      aria-label="TV Sulut Sejahtera sedang live. Tonton sekarang."
      className="relative block h-36 overflow-hidden rounded-2xl shadow-soft lg:h-44 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2"
    >
      <Art name="tv" className="absolute inset-0" iconClassName="ml-auto mr-8 opacity-40" />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-slate-900/85 via-slate-900/45 to-transparent" />
      <span className="absolute top-2.5 left-2.5 flex items-center gap-1 rounded-md bg-red-600 px-2 py-0.5 text-xs font-extrabold text-white">
        <span className="size-1.5 animate-pulse rounded-full bg-white" />
        LIVE
      </span>
      <span className="absolute inset-x-4 bottom-4 flex items-center gap-3 text-white">
        <SuperAppMark className="size-16" />
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 text-xl leading-tight font-extrabold">
            TV Sulut Sejahtera
            <BadgeCheck className="size-5 shrink-0 fill-white text-sky-600" />
          </span>
          <span className="block text-sm text-white/90">Jaringan TV Rakyat</span>
          <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-bold text-brand-2">
            Tonton Sekarang
            <Play className="size-3.5 fill-current" />
          </span>
        </span>
      </span>
    </Link>
  );
}

export function RecentActivities() {
  const { userId, transactions } = useHistory();
  return (
    <section className="space-y-3">
      <SectionTitle href="/activities">Aktivitas Terbaru</SectionTitle>
      <TransactionList
        transactions={transactions.slice(0, 4)}
        userId={userId}
        emptyBody="Coba kirim TMP atau belanja di Kafe Rakyat untuk melihat aktivitas di sini."
      />
    </section>
  );
}

export function DashboardScreen() {
  return (
    <>
      <HomeHeader />
      <div className="-mt-20 space-y-5 px-4 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-8 lg:space-y-0 lg:px-8">
        <div className="relative z-10 space-y-5">
          <div data-animate>
            <WalletCard />
          </div>
          <div data-animate>
            <WithdrawalCard />
          </div>
          <QuickServices />
        </div>
        <div className="relative z-10 space-y-5">
          <div data-animate>
            <TVSulutBanner />
          </div>
          <RecentActivities />
        </div>
        <DemoNotice className="lg:col-span-2" />
      </div>
    </>
  );
}
