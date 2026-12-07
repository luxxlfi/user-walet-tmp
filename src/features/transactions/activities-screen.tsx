"use client";

import { useState } from "react";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { PageHeader, headerIconButton } from "@/components/layout/headers";
import { PillTabs } from "@/components/shared/ui-bits";
import type { TxCategory } from "@/types";
import { TransactionList } from "./transaction-card";
import { useHistory } from "./use-history";

type Filter = "semua" | TxCategory;

const tabs = [
  { value: "semua", label: "Semua" },
  { value: "transaksi", label: "Transaksi" },
  { value: "reward", label: "Reward" },
  { value: "event", label: "Event" },
] as const satisfies readonly { value: Filter; label: string }[];

const emptyBody: Record<Filter, string> = {
  semua: "Transaksi, reward, dan tiket kamu akan muncul di sini.",
  transaksi: "Belum ada transfer, belanja, atau penukaran voucher.",
  reward: "Belum ada reward. Coba klaim di Game & Reward.",
  event: "Belum ada tiket event. Lihat Konser & Event.",
};

export function ActivitiesScreen() {
  const [filter, setFilter] = useState<Filter>("semua");
  const { userId, transactions } = useHistory(filter === "semua" ? undefined : filter);

  return (
    <>
      <PageHeader
        title="Aktivitas TMP"
        right={
          <Link href="/settings" className={headerIconButton} aria-label="Pengaturan">
            <SlidersHorizontal className="size-6" />
          </Link>
        }
      />
      <div className="space-y-4 px-4 lg:mx-auto lg:max-w-6xl lg:px-8">
        <PillTabs tabs={tabs} value={filter} onChange={setFilter} label="Filter aktivitas" className="lg:max-w-xl" />
        <p className="text-sm text-ink-2" aria-live="polite">
          {transactions.length} aktivitas
        </p>
        {/* key: daftar dibuat ulang saat filter berganti, supaya tidak ada sisa animasi */}
        <div key={filter} role="tabpanel">
          <TransactionList transactions={transactions} userId={userId} large columns emptyBody={emptyBody[filter]} />
        </div>
      </div>
    </>
  );
}
