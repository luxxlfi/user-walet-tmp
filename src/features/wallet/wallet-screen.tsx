"use client";

import { useMemo } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowDownToLine, Copy, History, Send, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/layout/headers";
import { Card, DemoBadge, DemoNotice, InfoRow, SectionTitle } from "@/components/shared/ui-bits";
import { TransactionList } from "@/features/transactions/transaction-card";
import { useHistory } from "@/features/transactions/use-history";
import { TMP_PRICE_IDR } from "@/lib/constants";
import { formatRupiah, shortAddress, tmpToRupiah } from "@/lib/format";
import { useCurrentAccount } from "@/stores/session-store";
import { WalletCard } from "./wallet-card";

export async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} disalin`, { description: text });
  } catch {
    toast.error("Tidak bisa menyalin", { description: `Salin manual: ${text}` });
  }
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  return (
    <button
      type="button"
      onClick={() => copyText(text, label)}
      aria-label={`Salin ${label}`}
      className="ml-2 inline-grid size-8 place-items-center rounded-lg bg-brand-soft align-middle text-brand-2 transition active:scale-90 focus-visible:outline-2 focus-visible:outline-brand-2"
    >
      <Copy className="size-4" />
    </button>
  );
}

const actions: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/wallet/send", label: "Kirim", Icon: Send },
  { href: "/wallet/receive", label: "Terima", Icon: ArrowDownToLine },
  { href: "/activities", label: "Riwayat", Icon: History },
];

export function WalletActions() {
  return (
    <nav aria-label="Aksi dompet" className="grid grid-cols-3 gap-3">
      {actions.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          data-animate
          className="flex flex-col items-center gap-1.5 rounded-2xl border border-brand-soft bg-gradient-to-b from-white to-brand-pink py-4 font-bold text-ink shadow-soft transition active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-2"
        >
          <span className="grid size-12 place-items-center rounded-full bg-brand-gradient text-white">
            <Icon className="size-6" />
          </span>
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function WalletScreen() {
  const account = useCurrentAccount();
  const { userId, transactions } = useHistory();
  const transfers = useMemo(() => transactions.filter((t) => t.type === "TRANSFER").slice(0, 5), [transactions]);

  return (
    <>
      <PageHeader title="Dompet TMP" subtitle={account.name} />
      <div className="space-y-5 px-4 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-2 lg:items-start lg:gap-8 lg:space-y-0 lg:px-8">
        <div className="space-y-5">
          <div data-animate>
            <WalletCard />
          </div>
          <WalletActions />

          <Card data-animate className="divide-y divide-neutral-100 px-4 py-1">
            <InfoRow
              label="TMP ID"
              value={
                <>
                  {account.id}
                  <CopyButton text={account.id} label="TMP ID" />
                </>
              }
            />
            <InfoRow
              label="Alamat dompet"
              value={
                <>
                  <span className="font-mono text-sm">{shortAddress(account.address)}</span>
                  <CopyButton text={account.address} label="Alamat dompet" />
                </>
              }
            />
            <InfoRow label="Harga TMP" value={`${formatRupiah(TMP_PRICE_IDR)} / TMP`} />
            <InfoRow label="Estimasi nilai" value={formatRupiah(tmpToRupiah(account.balance))} strong />
            <InfoRow label="Jenis dompet" value={<DemoBadge />} />
          </Card>
        </div>
        <section className="space-y-3">
          <SectionTitle href="/activities">Transfer Terakhir</SectionTitle>
          <TransactionList
            transactions={transfers}
            userId={userId}
            emptyTitle="Belum ada transfer"
            emptyBody="Kirim TMP ke akun demo lain untuk mencobanya."
          />
        </section>
        <DemoNotice className="lg:col-span-2" />
      </div>
    </>
  );
}
