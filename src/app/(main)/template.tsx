"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { useSettings } from "@/stores/settings-store";

/**
 * Transisi halaman. Halaman memudar masuk, lalu elemen bertanda `data-animate`
 * naik bergantian. Pembungkus halaman tidak diberi transform supaya tombol
 * yang menempel di bawah layar (position: fixed) tetap di tempatnya.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const animations = useSettings((s) => s.animations);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !animations) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(el, { opacity: 0, duration: 0.25, ease: "power1.out", clearProps: "opacity" });
      const items = el.querySelectorAll("[data-animate]");
      if (items.length) {
        gsap.from(items, {
          opacity: 0,
          y: 16,
          duration: 0.4,
          stagger: 0.05,
          ease: "power2.out",
          clearProps: "opacity,transform",
        });
      }
    }, el);
    return () => ctx.revert();
  }, [animations]);

  return <div ref={ref}>{children}</div>;
}
