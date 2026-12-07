"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { useStoresReady } from "@/stores/use-stores-ready";
import { cn } from "@/lib/utils";
import { BottomNav, hasBottomNav } from "./bottom-nav";
import { Sidebar } from "./sidebar";

function ShellSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat" className="min-h-dvh">
      <div className="h-28 bg-brand-gradient" />
      <div className="-mt-10 space-y-4 px-4 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-2 lg:gap-8 lg:space-y-0 lg:px-8">
        <div className="space-y-4">
          <Skeleton className="h-44 rounded-3xl bg-brand-soft" />
          <Skeleton className="h-16 rounded-2xl" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Kerangka aplikasi.
 * - HP (di bawah 768px): satu kolom selebar layar, navigasi di bawah.
 * - Tablet (768–1023px): kolom yang lebih lebar di tengah, navigasi di bawah.
 * - Desktop (1024px ke atas): sidebar di kiri, konten memakai sisa lebar layar.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const ready = useStoresReady();
  const pathname = usePathname();

  return (
    <div className="isolate min-h-dvh bg-neutral-200 lg:bg-white">
      {/* Latar di belakang kolom aplikasi (tablet dan HP lebar). Di laptop tertutup layout penuh. */}
      <div aria-hidden className="fixed inset-0 -z-10 bg-[url(/images/bg-flag.jpg)] bg-cover bg-center lg:hidden" />
      {ready && <Sidebar />}
      <div className="relative mx-auto min-h-dvh w-full max-w-[480px] overflow-x-clip bg-white shadow-2xl md:max-w-[640px] lg:mx-0 lg:max-w-none lg:pl-64 lg:shadow-none">
        <main className={cn(hasBottomNav(pathname) ? "pb-28" : "pb-6", "lg:pb-12")}>
          {ready ? <Suspense fallback={<ShellSkeleton />}>{children}</Suspense> : <ShellSkeleton />}
        </main>
        {ready && <BottomNav />}
      </div>
      <Toaster theme="light" position="top-center" richColors closeButton />
    </div>
  );
}
