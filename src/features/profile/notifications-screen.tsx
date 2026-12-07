"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bell, BellOff, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/layout/headers";
import { EmptyState } from "@/components/shared/ui-bits";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useLedger } from "@/stores/ledger-store";
import { useSession } from "@/stores/session-store";

export function NotificationsScreen() {
  const userId = useSession((s) => s.currentUserId);
  const all = useLedger((s) => s.notifications);
  const markRead = useLedger((s) => s.markNotificationsRead);
  const mine = useMemo(() => all.filter((n) => n.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [all, userId]);

  // Yang belum dibaca saat halaman dibuka tetap ditandai "Baru" selama halaman ini terbuka.
  const [freshIds] = useState(() => new Set(mine.filter((n) => !n.read).map((n) => n.id)));

  useEffect(() => {
    markRead(userId);
  }, [markRead, userId]);

  return (
    <>
      <PageHeader title="Notifikasi" />
      <div className="space-y-3 px-4 lg:mx-auto lg:max-w-xl">
        {mine.length === 0 ? (
          <EmptyState Icon={BellOff} title="Belum ada notifikasi" body="Kabar TMP masuk dan info program akan muncul di sini." />
        ) : (
          <ul className="space-y-2.5">
            {mine.map((n) => {
              const fresh = freshIds.has(n.id);
              return (
                <li key={n.id} data-animate>
                  <Link
                    href={n.href ?? "/activities"}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border p-3 shadow-soft focus-visible:outline-2 focus-visible:outline-brand-2",
                      fresh ? "border-brand-soft bg-brand-pink" : "border-neutral-100 bg-white",
                    )}
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-2">
                      <Bell className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-bold text-ink">
                        {n.title}
                        {fresh && <span className="rounded-full bg-brand-2 px-2 py-0.5 text-[10px] text-white">Baru</span>}
                      </span>
                      <span className="block text-sm text-ink-2">{n.body}</span>
                      <span className="block text-xs text-ink-2">{formatDateTime(n.createdAt)}</span>
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-ink-2" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
