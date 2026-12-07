"use client";

import { useLayoutEffect, useRef } from "react";
import { EASE, enter, gsap, prefersReducedMotion, useGsap } from "@/lib/motion";
import { useSettings } from "@/stores/settings-store";

/**
 * Menganimasikan isinya setiap kali `watch` berubah (ganti tab, ganti filter).
 * Tidak jalan saat pertama tampil: itu sudah ditangani transisi halaman.
 * `selector` memilih elemen yang masuk bergantian; tanpa itu yang dianimasikan anak langsungnya.
 */
export function Reveal({
  watch,
  selector,
  children,
  ...props
}: { watch: unknown; selector?: string } & Omit<React.ComponentProps<"div">, "ref">) {
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef(watch);
  const enabled = useSettings((s) => s.animations);

  useLayoutEffect(() => {
    if (Object.is(previous.current, watch)) return;
    previous.current = watch;
    const el = ref.current;
    if (!el || !enabled || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      enter(selector ? el.querySelectorAll(selector) : el.children, { y: 14, duration: 0.45 });
    }, el);
    return () => ctx.revert();
  }, [watch, selector, enabled]);

  return (
    <div ref={ref} {...props}>
      {children}
    </div>
  );
}

/** Isinya tersingkap dari kiri ke kanan. Dipakai untuk grafik; berulang setiap `watch` berubah. */
export function Wipe({ watch, children, ...props }: { watch?: unknown } & Omit<React.ComponentProps<"div">, "ref">) {
  const ref = useGsap((el) => {
    gsap.fromTo(
      el,
      { clipPath: "inset(0% 100% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: EASE.inOut, clearProps: "clipPath" },
    );
  }, watch);

  return (
    <div ref={ref} {...props}>
      {children}
    </div>
  );
}

/** Isinya muncul membesar dengan sedikit pantulan. Dipakai untuk ikon status transaksi. */
export function Pop({ delay = 0.15, children, ...props }: { delay?: number } & Omit<React.ComponentProps<"span">, "ref">) {
  const ref = useGsap<HTMLSpanElement>((el) => {
    gsap.from(el, { scale: 0, rotate: -25, duration: 0.7, delay, ease: EASE.pop, clearProps: "transform" });
  });

  return (
    <span ref={ref} {...props}>
      {children}
    </span>
  );
}

/** Batang kemajuan yang terisi dari kiri. */
export function ProgressFill({ value, className }: { value: number; className?: string }) {
  const ref = useGsap((el) => {
    gsap.from(el, { scaleX: 0, transformOrigin: "left center", duration: 1, delay: 0.25, ease: EASE.out, clearProps: "transform" });
  }, value);

  return <div ref={ref} className={className} style={{ width: `${Math.min(Math.max(value, 0), 1) * 100}%` }} />;
}
