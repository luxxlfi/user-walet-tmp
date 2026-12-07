"use client";

import Link from "next/link";
import { ArrowLeftRight, CalendarDays, Coffee, Coins, Gift, ReceiptText, Ticket, type LucideIcon } from "lucide-react";
import { Art } from "@/components/brand/art";
import { EmptyState } from "@/components/shared/ui-bits";
import { formatDateTime, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Transaction, TxStatus, TxType } from "@/types";

const TYPE_ICON: Record<TxType, LucideIcon> = {
  TRANSFER: ArrowLeftRight,
  PURCHASE: Coffee,
  TICKET: Ticket,
  VOUCHER: Gift,
  REWARD: Coins,
};

export const TYPE_LABEL: Record<TxType, string> = {
  TRANSFER: "Transfer TMP",
  PURCHASE: "Pembelian",
  TICKET: "Tiket event",
  VOUCHER: "Penukaran voucher",
  REWARD: "Reward",
};

/** Cara satu transaksi terlihat dari sudut pandang satu akun. */
export function viewTransaction(tx: Transaction, userId: string) {
  const incoming = tx.toId === userId;
  const pointsOnly = tx.amount === 0 && !!tx.points;
  const positive = pointsOnly ? (tx.points ?? 0) > 0 : incoming;
  const magnitude = pointsOnly ? `${formatNumber(Math.abs(tx.points ?? 0))} Poin` : `${formatNumber(tx.amount)} TMP`;

  let title = tx.title;
  let description = tx.description;
  if (tx.type === "TRANSFER") {
    title = incoming ? `Terima dari ${tx.fromName}` : `Kirim ke ${tx.toName}`;
    description = tx.note ? `Catatan: ${tx.note}` : incoming ? `Dari ${tx.fromId}` : `Ke ${tx.toId}`;
  }

  return { incoming, positive, title, description, amountLabel: `${positive ? "+" : "−"} ${magnitude}` };
}

export function StatusBadge({ status }: { status: TxStatus }) {
  const style: Record<TxStatus, string> = {
    SUCCESS: "bg-emerald-100 text-emerald-700",
    PENDING: "bg-amber-100 text-amber-800",
    FAILED: "bg-red-100 text-red-700",
  };
  const label: Record<TxStatus, string> = { SUCCESS: "Berhasil", PENDING: "Diproses", FAILED: "Gagal" };
  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", style[status])}>{label[status]}</span>;
}

export function AmountPill({ label, positive, className }: { label: string; positive: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2.5 py-1 text-[0.82rem] font-extrabold whitespace-nowrap",
        positive ? "bg-emerald-100 text-emerald-700" : "bg-brand-soft text-brand-2",
        className,
      )}
    >
      {label}
    </span>
  );
}

export function TransactionCard({ tx, userId, large = false }: { tx: Transaction; userId: string; large?: boolean }) {
  const view = viewTransaction(tx, userId);
  const Icon = TYPE_ICON[tx.type];

  return (
    <Link
      href={`/activities/${tx.id}`}
      className="flex items-center gap-2.5 rounded-2xl border border-neutral-100 bg-white p-2 shadow-soft transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-brand-2"
    >
      <Art name={tx.art} className={cn("shrink-0 rounded-xl", large ? "size-20" : "h-14 w-[4.5rem]")} />
      <div className="min-w-0 flex-1">
        <p className="flex items-start gap-1.5 text-[0.95rem] leading-snug font-bold text-ink">
          <Icon className="mt-0.5 size-4 shrink-0 text-brand-2" />
          <span className="line-clamp-2">{view.title}</span>
        </p>
        <p className="mt-0.5 line-clamp-2 text-[0.82rem] leading-snug text-ink-2">{view.description}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-2">
          <CalendarDays className="size-3.5" />
          {formatDateTime(tx.createdAt)}
        </p>
      </div>
      <AmountPill label={view.amountLabel} positive={view.positive} />
    </Link>
  );
}

export function TransactionList({
  transactions,
  userId,
  large,
  columns = false,
  emptyTitle = "Belum ada aktivitas",
  emptyBody = "Transaksi, reward, dan tiket kamu akan muncul di sini.",
}: {
  transactions: Transaction[];
  userId: string;
  large?: boolean;
  /** Dua kolom di desktop. Pakai hanya kalau daftar ini memenuhi lebar halaman. */
  columns?: boolean;
  emptyTitle?: string;
  emptyBody?: string;
}) {
  if (transactions.length === 0) {
    return <EmptyState Icon={ReceiptText} title={emptyTitle} body={emptyBody} />;
  }
  return (
    <ul className={cn("space-y-2.5", columns && "lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0")}>
      {transactions.map((tx) => (
        <li key={tx.id} data-animate>
          <TransactionCard tx={tx} userId={userId} large={large} />
        </li>
      ))}
    </ul>
  );
}
