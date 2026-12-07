"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUp, CalendarDays, Coins, Eye, EyeOff, Link2, Wallet } from "lucide-react";
import { TmpCoin } from "@/components/brand/logo";
import { TMP_PRICE_CHANGE_24H, TMP_PRICE_IDR, WITHDRAWAL_DATE_LABEL } from "@/lib/constants";
import { formatNumber, formatPercent, formatRupiah, tmpToRupiah } from "@/lib/format";
import { EASE, gsap, useGsap } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useCurrentAccount } from "@/stores/session-store";
import { useSettings } from "@/stores/settings-store";

/** Angka yang berhitung naik/turun ke nilai baru. */
export function CountUp({ value, format = formatNumber }: { value: number; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(0);
  const animations = useSettings((s) => s.animations);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = previous.current;
    previous.current = value;
    const still = !animations || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || from === value) {
      el.textContent = format(value);
      return;
    }
    const counter = { n: from };
    el.textContent = format(from);
    const tween = gsap.to(counter, {
      n: value,
      duration: 1,
      ease: EASE.out,
      onUpdate: () => {
        el.textContent = format(counter.n);
      },
    });
    return () => {
      tween.kill();
      el.textContent = format(value);
    };
  }, [value, animations, format]);

  return <span ref={ref}>{format(value)}</span>;
}

export function PriceChange({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5 rounded-md bg-success/90 px-1.5 py-0.5 text-xs font-bold text-white", className)}>
      <ArrowUp className="size-3" strokeWidth={3} />
      {formatPercent(TMP_PRICE_CHANGE_24H)}
    </span>
  );
}

const HIDDEN = "••••••";

/** Kartu merah berisi saldo. Komponen visual utama aplikasi. */
export function WalletCard({ label = "Dompet TMP", className }: { label?: string; className?: string }) {
  const account = useCurrentAccount();
  const hide = useSettings((s) => s.hideBalance);
  const update = useSettings((s) => s.update);
  const rupiah = tmpToRupiah(account.balance);

  // Kilau menyapu kartu saat tampil dan setiap saldo berubah; koin mengambang pelan.
  const cardRef = useGsap<HTMLElement>((card) => {
    gsap.fromTo(
      "[data-sheen]",
      { xPercent: -120, skewX: -18, opacity: 1 },
      { xPercent: 520, duration: 1.4, delay: 0.45, ease: EASE.inOut, onComplete: () => gsap.set("[data-sheen]", { opacity: 0 }) },
    );
    gsap.to(card.querySelector("[data-coin]"), { y: -4, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }, account.balance);

  return (
    <section
      ref={cardRef}
      aria-label={label}
      className={cn(
        "relative overflow-hidden rounded-[1.75rem] bg-brand-gradient p-5 text-white shadow-[0_18px_34px_-16px_rgb(127_0_16/0.8)] ring-4 ring-white/70",
        className,
      )}
    >
      <div aria-hidden className="absolute -top-16 -left-10 size-56 rounded-full bg-white/15 blur-2xl" />
      <div aria-hidden className="absolute -right-12 -bottom-16 h-36 w-72 rotate-[-8deg] rounded-[50%] bg-white/20 blur-xl" />
      <div
        aria-hidden
        data-sheen
        className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-linear-to-r from-transparent via-white/25 to-transparent opacity-0"
      />

      <div className="relative flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-base font-bold whitespace-nowrap">
          <Wallet className="size-5" />
          {label}
        </p>
        <Link
          href="/services"
          className="flex items-center gap-1 rounded-full border border-white/50 bg-black/15 px-2 py-1 text-[0.7rem] font-semibold whitespace-nowrap"
        >
          <Link2 className="size-3" />
          Terhubung ke SuperApp
          <span className="size-2 rounded-full bg-emerald-400 ring-2 ring-white/60" />
        </Link>
      </div>

      <div className="relative mt-4 flex items-center gap-4">
        <span data-coin className="inline-flex shrink-0 rounded-full">
          <TmpCoin className="size-[4.5rem] shadow-lg ring-[3px] ring-white/90" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[2rem] leading-none font-extrabold tracking-tight whitespace-nowrap">
            {hide ? HIDDEN : <CountUp value={account.balance} />} <span className="text-[1.6rem]">TMP</span>
          </p>
          <p className="mt-1.5 text-lg text-white/90">≈ {hide ? `Rp ${HIDDEN}` : formatRupiah(rupiah)}</p>
        </div>
        <button
          type="button"
          onClick={() => update({ hideBalance: !hide })}
          aria-label={hide ? "Tampilkan saldo" : "Sembunyikan saldo"}
          aria-pressed={hide}
          className="grid size-10 shrink-0 place-items-center rounded-full transition active:scale-90 focus-visible:outline-2 focus-visible:outline-white"
        >
          {hide ? <EyeOff className="size-6" /> : <Eye className="size-6" />}
        </button>
      </div>

      <div className="relative mt-4 grid grid-cols-[1fr_auto] divide-x divide-white/30 border-t border-white/30 pt-3">
        <div className="min-w-0 pr-2">
          <p className="text-xs text-white/85">Harga 1 TMP</p>
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-base font-extrabold whitespace-nowrap">
            {formatRupiah(TMP_PRICE_IDR)}
            <PriceChange />
          </p>
        </div>
        <div className="pl-3">
          <p className="text-xs text-white/85">Estimasi Nilai Aset</p>
          <p className="text-base font-extrabold whitespace-nowrap">{hide ? `Rp ${HIDDEN}` : formatRupiah(rupiah)}</p>
        </div>
      </div>
    </section>
  );
}

/** Jadwal pencairan + tombol Cairkan. Tombolnya hanya membuka halaman informasi simulasi. */
export function WithdrawalCard({ className }: { className?: string }) {
  return (
    <section
      aria-label="Pencairan token"
      className={cn("flex items-center gap-2.5 rounded-2xl border border-brand-soft bg-brand-pink/70 p-3 shadow-soft", className)}
    >
      <CalendarDays className="size-9 shrink-0 text-brand-2" strokeWidth={1.8} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-ink">Pencairan Token</p>
        <p className="text-xl leading-tight font-extrabold whitespace-nowrap text-ink">{WITHDRAWAL_DATE_LABEL}</p>
      </div>
      <Link
        href="/withdrawal"
        className="flex h-12 shrink-0 items-center gap-2 rounded-xl bg-brand-gradient px-4 text-lg font-bold text-white shadow-[0_8px_16px_-8px_rgb(168_0_18/0.7)] transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2"
      >
        <Coins className="size-5" />
        Cairkan
      </Link>
    </section>
  );
}
