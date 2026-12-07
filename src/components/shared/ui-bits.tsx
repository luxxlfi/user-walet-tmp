"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { ChevronRight, FlaskConical, Info, type LucideIcon } from "lucide-react";
import { DISCLOSURE } from "@/lib/constants";
import { EASE, gsap, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSettings } from "@/stores/settings-store";

/** Kartu putih dengan bayangan lembut kemerahan, dipakai hampir di semua layar. */
export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("rounded-2xl border border-brand-soft bg-white shadow-soft", className)} {...props} />;
}

export function PrimaryButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-gradient px-5 text-lg font-bold text-white shadow-[0_10px_20px_-10px_rgb(168_0_18/0.7)] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2",
        className,
      )}
      {...props}
    />
  );
}

export function SoftButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-soft px-5 text-base font-bold text-brand transition active:scale-[0.98] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2",
        className,
      )}
      {...props}
    />
  );
}

/** Area tombol yang menempel di bawah layar di HP dan tablet. Di desktop jadi tombol biasa di dalam alur halaman. */
export function StickyBar({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="h-28 lg:hidden" aria-hidden />
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:max-w-[640px] lg:static lg:z-auto lg:max-w-none lg:translate-x-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        {children}
      </div>
    </>
  );
}

export function SectionTitle({
  children,
  href,
  hrefLabel = "Lihat Semua",
  Icon,
  className,
}: {
  children: React.ReactNode;
  href?: string;
  hrefLabel?: string;
  Icon?: LucideIcon;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
        {Icon && <Icon className="size-5 text-brand-2" />}
        {children}
      </h2>
      {href && (
        <Link href={href} className="flex items-center gap-0.5 text-sm font-bold text-brand-2">
          {hrefLabel}
          <ChevronRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ Icon, title, body, action }: { Icon: LucideIcon; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-brand-soft bg-brand-pink/60 px-6 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-brand-soft text-brand-2">
        <Icon className="size-7" />
      </span>
      <p className="font-bold text-ink">{title}</p>
      <p className="text-sm text-ink-2">{body}</p>
      {action}
    </div>
  );
}

/** Penanda kecil di area transaksi. */
export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800", className)}
    >
      <FlaskConical className="size-3" />
      Simulasi
    </span>
  );
}

/** Keterangan prototype yang wajib tampil. */
export function DemoNotice({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 rounded-2xl bg-neutral-100 px-4 py-3 text-xs leading-relaxed text-ink-2", className)}>
      <Info className="mt-0.5 size-4 shrink-0" />
      <span>{DISCLOSURE}</span>
    </p>
  );
}

export function InfoRow({
  label,
  value,
  strong,
  className,
}: {
  label: string;
  value: React.ReactNode;
  strong?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4 py-2.5", className)}>
      <span className="shrink-0 text-ink-2">{label}</span>
      <span className={cn("min-w-0 text-right break-words text-ink", strong ? "font-extrabold" : "font-semibold")}>{value}</span>
    </div>
  );
}

/** Baris tab berbentuk pil. Dipakai untuk filter dan kategori. Pil merahnya bergeser ke tab yang dipilih. */
export function PillTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  className,
}: {
  tabs: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);
  const animations = useSettings((s) => s.animations);

  useLayoutEffect(() => {
    const list = listRef.current;
    const thumb = thumbRef.current;
    if (!list || !thumb) return;

    const place = (animate: boolean) => {
      const active = list.querySelector<HTMLElement>("[aria-selected=true]");
      if (!active) return;
      const to = { x: active.offsetLeft, width: active.offsetWidth, opacity: 1 };
      if (animate) gsap.to(thumb, { ...to, duration: 0.45, ease: EASE.out, overwrite: true });
      else gsap.set(thumb, to);
    };

    place(placed.current && animations && !prefersReducedMotion());
    placed.current = true;

    // Lebar tab berubah saat layar diputar atau jendela diubah ukurannya.
    const observer = new ResizeObserver(() => {
      gsap.killTweensOf(thumb);
      place(false);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [value, animations]);

  return (
    <div ref={listRef} role="tablist" aria-label={label} className={cn("no-scrollbar relative flex gap-2 overflow-x-auto", className)}>
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              "relative h-10 flex-1 shrink-0 rounded-full bg-neutral-100 px-3 text-sm font-bold whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2",
              active ? "text-white" : "text-ink",
            )}
          >
            {/* Teks di atas pil merah, pil merah di atas latar abu-abu tombol. */}
            <span className="relative z-20">{tab.label}</span>
          </button>
        );
      })}
      <span
        ref={thumbRef}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-10 h-10 rounded-full bg-brand-gradient opacity-0 shadow-soft"
      />
    </div>
  );
}
