"use client";

import { useLayoutEffect, useRef } from "react";
import { EASE, ScrollTrigger, gsap, prefersReducedMotion, staggerFor } from "@/lib/motion";
import { useSettings } from "@/stores/settings-store";

/** Arah datang elemen, dari nilai atribut `data-animate`. Tanpa nilai: naik dari bawah. */
const FROM: Record<string, gsap.TweenVars> = {
  "": { y: 24 },
  down: { y: -14 },
  left: { x: -24 },
  right: { x: 24 },
  scale: { scale: 0.92 },
};

const fromOf = (el: Element) => FROM[el.getAttribute("data-animate") ?? ""] ?? FROM[""];

/**
 * Transisi halaman.
 * 1. Halaman memudar masuk.
 * 2. Elemen `data-animate` yang sudah terlihat masuk bergantian.
 * 3. Elemen `data-animate` di bawah layar baru masuk saat digulir sampai ke sana.
 *
 * Pembungkus halaman tidak diberi transform supaya tombol yang menempel di bawah
 * layar (position: fixed) tetap di tempatnya.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const animations = useSettings((s) => s.animations);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !animations || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(el, { opacity: 0, duration: 0.4, ease: "power2.out", clearProps: "opacity" });

      const items = gsap.utils.toArray<HTMLElement>("[data-animate]", el).filter((item) => item.offsetParent !== null);
      if (!items.length) return;

      // Transisi CSS dimatikan dulu supaya tidak berebut dengan GSAP, lalu dikembalikan setelah selesai.
      gsap.set(items, { transition: "none" });
      const done = "opacity,transform,transition";

      const fold = window.innerHeight;
      const visible = items.filter((item) => item.getBoundingClientRect().top < fold);
      const below = items.filter((item) => item.getBoundingClientRect().top >= fold);

      if (visible.length) {
        gsap.from(visible, {
          opacity: 0,
          x: (_, item) => Number(fromOf(item).x ?? 0),
          y: (_, item) => Number(fromOf(item).y ?? 0),
          scale: (_, item) => Number(fromOf(item).scale ?? 1),
          duration: 0.7,
          delay: 0.05,
          ease: EASE.out,
          stagger: staggerFor(visible.length, 0.06, 0.5),
          clearProps: done,
        });
      }

      if (below.length) {
        gsap.set(below, { opacity: 0, y: 28 });
        ScrollTrigger.batch(below, {
          // "top bottom": begitu ujung atasnya menyentuh tepi bawah layar. Batas yang lebih
          // ketat bisa tidak pernah tercapai oleh elemen kecil di ujung halaman.
          start: "top bottom",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: EASE.out,
              stagger: staggerFor(batch.length, 0.07, 0.35),
              overwrite: true,
              clearProps: done,
            }),
        });
      }
    }, el);

    return () => ctx.revert();
  }, [animations]);

  return <div ref={ref}>{children}</div>;
}
