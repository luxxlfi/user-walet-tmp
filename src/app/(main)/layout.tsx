import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-neutral-200" />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
