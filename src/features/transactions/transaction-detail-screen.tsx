"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CircleCheck, CircleX, Clock, SearchX, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/headers";
import { Pop } from "@/components/shared/motion";
import { Card, DemoBadge, DemoNotice, EmptyState, InfoRow, SoftButton } from "@/components/shared/ui-bits";
import { AccountSwitcher } from "@/features/wallet/account-switcher";
import { CopyButton } from "@/features/wallet/wallet-screen";
import { formatDateTime, formatRupiah, formatTMP, tmpToRupiah } from "@/lib/format";
import { useLedger } from "@/stores/ledger-store";
import { useSession } from "@/stores/session-store";
import { cn } from "@/lib/utils";
import { StatusBadge, TYPE_LABEL, viewTransaction } from "./transaction-card";

const STATUS_ICON = { SUCCESS: CircleCheck, PENDING: Clock, FAILED: CircleX };
const STATUS_TONE = { SUCCESS: "text-success", PENDING: "text-amber-500", FAILED: "text-red-600" };

export function TransactionDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const userId = useSession((s) => s.currentUserId);
  const tx = useLedger((s) => s.transactions.find((t) => t.id === id));
  const [switching, setSwitching] = useState(false);

  // Transaksi milik akun lain tidak ditampilkan.
  const mine = tx && (tx.fromId === userId || tx.toId === userId);

  if (!tx || !mine) {
    return (
      <>
        <PageHeader title="Detail Transaksi" backHref="/activities" />
        <div className="space-y-4 px-4 lg:mx-auto lg:max-w-xl">
          <EmptyState
            Icon={SearchX}
            title="Transaksi tidak ditemukan"
            body={tx ? "Transaksi ini milik akun demo lain. Ganti akun untuk melihatnya." : "ID transaksi ini tidak ada di data demo."}
            action={
              <Link href="/activities" className="mt-2 font-bold text-brand-2">
                Kembali ke Aktivitas
              </Link>
            }
          />
          {tx && (
            <SoftButton onClick={() => setSwitching(true)}>
              <Users className="size-5" />
              Ganti Akun Demo
            </SoftButton>
          )}
        </div>
        <AccountSwitcher open={switching} onOpenChange={setSwitching} />
      </>
    );
  }

  const view = viewTransaction(tx, userId);
  const Icon = STATUS_ICON[tx.status];

  return (
    <>
      <PageHeader title="Detail Transaksi" backHref="/activities" />
      <div className="space-y-5 px-4 lg:mx-auto lg:max-w-xl">
        <Card data-animate className="flex flex-col items-center gap-2 p-6 text-center">
          <Pop className="inline-flex">
            <Icon className={cn("size-14", STATUS_TONE[tx.status])} strokeWidth={1.8} />
          </Pop>
          <StatusBadge status={tx.status} />
          <p className={cn("text-3xl font-extrabold", view.positive ? "text-success" : "text-brand-2")}>{view.amountLabel}</p>
          {tx.amount > 0 && <p className="text-ink-2">≈ {formatRupiah(tmpToRupiah(tx.amount))}</p>}
          <p className="text-lg font-bold text-ink">{view.title}</p>
          <DemoBadge />
        </Card>

        <Card data-animate className="divide-y divide-neutral-100 px-4 py-1">
          <InfoRow
            label="ID Transaksi"
            value={
              <>
                <span className="font-mono text-sm">{tx.id}</span>
                <CopyButton text={tx.id} label="ID transaksi" />
              </>
            }
          />
          <InfoRow label="Jenis" value={TYPE_LABEL[tx.type]} />
          <InfoRow label="Pengirim" value={tx.fromId ? `${tx.fromName} (${tx.fromId})` : tx.fromName} />
          <InfoRow label="Penerima" value={tx.toId ? `${tx.toName} (${tx.toId})` : tx.toName} />
          <InfoRow label="Keterangan" value={tx.description} />
          {tx.note && <InfoRow label="Catatan" value={tx.note} />}
          <InfoRow label="Jumlah" value={formatTMP(tx.amount)} strong />
          {tx.points ? (
            <InfoRow label="Poin" value={`${tx.points > 0 ? "+" : "−"}${Math.abs(tx.points).toLocaleString("id-ID")} Poin`} />
          ) : null}
          <InfoRow label="Biaya" value={formatTMP(tx.fee)} />
          <InfoRow label="Waktu" value={formatDateTime(tx.createdAt)} />
        </Card>

        {tx.type === "TRANSFER" && (
          <SoftButton data-animate onClick={() => setSwitching(true)}>
            <Users className="size-5" />
            {view.incoming ? "Lihat dari akun pengirim" : "Lihat dari akun penerima"}
          </SoftButton>
        )}
        <Link
          data-animate
          href="/activities"
          className="flex h-12 items-center justify-center rounded-2xl border border-border font-bold text-ink focus-visible:outline-2 focus-visible:outline-brand-2"
        >
          Lihat Semua Aktivitas
        </Link>
        <DemoNotice />
      </div>
      <AccountSwitcher open={switching} onOpenChange={setSwitching} />
    </>
  );
}
