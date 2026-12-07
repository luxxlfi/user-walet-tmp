"use client";

import { useEffectEvent, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSettings } from "@/stores/settings-store";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
}

export { gsap, ScrollTrigger };

/** Kurva gerak yang dipakai di seluruh aplikasi, supaya semua animasi terasa satu keluarga. */
export const EASE = {
  /** Masuk: cepat di awal, mendarat pelan. */
  out: "power3.out",
  /** Pindah posisi (tab, grafik): pelan-cepat-pelan. */
  inOut: "power2.inOut",
  /** Muncul dengan sedikit memantul (ikon sukses, ikon navigasi). */
  pop: "back.out(2)",
} as const;

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Jeda antar elemen. Dibatasi supaya daftar panjang tidak terasa lambat. */
export const staggerFor = (count: number, each = 0.06, total = 0.45) => Math.min(each, total / Math.max(count, 1));

/**
 * Elemen masuk: naik sedikit sambil memudar.
 * Transisi CSS dimatikan selama animasi. Kalau tidak, CSS ikut menghaluskan setiap
 * frame yang ditulis GSAP dan gerakannya jadi tersendat.
 */
export function enter(targets: gsap.TweenTarget, vars: gsap.TweenVars = {}) {
  const count = gsap.utils.toArray(targets).length;
  if (!count) return null;
  gsap.set(targets, { transition: "none" });
  return gsap.from(targets, {
    opacity: 0,
    y: 20,
    duration: 0.6,
    ease: EASE.out,
    stagger: staggerFor(count),
    clearProps: "opacity,transform,transition",
    ...vars,
  });
}

/**
 * Menjalankan animasi GSAP pada satu elemen, lalu membersihkannya sendiri.
 * Jalan saat elemen terpasang dan setiap kali `watch` berubah. Tidak jalan kalau
 * animasi dimatikan di Pengaturan atau perangkat meminta gerak dikurangi.
 */
export function useGsap<T extends HTMLElement = HTMLDivElement>(animate: (el: T) => void, watch?: unknown) {
  const ref = useRef<T>(null);
  const enabled = useSettings((s) => s.animations);
  const run = useEffectEvent(animate);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !enabled || prefersReducedMotion()) return;
    const ctx = gsap.context(() => run(el), el);
    return () => ctx.revert();
  }, [enabled, watch]);

  return ref;
}
