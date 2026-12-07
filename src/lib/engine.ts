/**
 * Transaction engine: semua perubahan saldo lewat sini.
 *
 * Fungsi-fungsi di file ini murni: terima state lama, kembalikan state baru
 * atau pesan error. Tidak ada UI dan tidak ada akses ke store. Store cukup
 * memanggilnya lalu menyimpan hasilnya dalam satu `set`, jadi saldo, riwayat,
 * voucher, dan notifikasi selalu berubah bersamaan.
 *
 * Ini simulasi di browser, bukan sistem transaksi yang aman untuk produksi.
 */
import type {
  AppNotification,
  ArtKey,
  CartLine,
  LedgerState,
  OwnedVoucher,
  Transaction,
  TxCategory,
  TxType,
} from "@/types";
import { TRANSFER_FEE } from "./constants";
import { formatNumber } from "./format";

export type EngineResult =
  | { ok: true; state: LedgerState; tx: Transaction }
  | { ok: false; error: string };

interface Posting {
  requestId: string;
  type: TxType;
  category: TxCategory;
  title: string;
  description: string;
  amount: number;
  fee?: number;
  fromId: string | null;
  fromName?: string;
  toId: string | null;
  toName?: string;
  note?: string;
  art: ArtKey;
  /** Poin yang ikut berubah untuk akun pelaku (boleh negatif). */
  pointsDelta?: number;
  voucher?: Pick<OwnedVoucher, "kind" | "title" | "detail" | "art">;
  claimKey?: string;
}

const random = (length: number) =>
  Array.from({ length }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");

function newTxId(now: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `TMP-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${random(6)}`;
}

export const newRequestId = () => `req-${Date.now().toString(36)}-${random(6)}`;

/** Satu-satunya tempat saldo diubah. */
function post(state: LedgerState, p: Posting): EngineResult {
  const fee = p.fee ?? 0;

  if (!Number.isInteger(p.amount) || p.amount < 0) {
    return { ok: false, error: "Jumlah harus berupa angka bulat." };
  }
  if (p.amount === 0 && !p.pointsDelta) {
    return { ok: false, error: "Jumlah harus lebih dari nol." };
  }
  if (state.transactions.some((t) => t.requestId === p.requestId)) {
    return { ok: false, error: "Transaksi ini sudah diproses." };
  }

  const from = p.fromId ? state.accounts.find((a) => a.id === p.fromId) : undefined;
  const to = p.toId ? state.accounts.find((a) => a.id === p.toId) : undefined;
  if (p.fromId && !from) return { ok: false, error: "Akun pengirim tidak ditemukan." };
  if (p.toId && !to) return { ok: false, error: "Penerima tidak ditemukan." };
  if (from && to && from.id === to.id) {
    return { ok: false, error: "Tidak bisa mengirim ke akun sendiri." };
  }
  if (from && from.balance < p.amount + fee) {
    return { ok: false, error: `Saldo tidak cukup. Saldo kamu ${formatNumber(from.balance)} TMP.` };
  }

  const actorId = p.fromId ?? p.toId;
  const actor = state.accounts.find((a) => a.id === actorId);
  if (p.pointsDelta && actor && actor.points + p.pointsDelta < 0) {
    return { ok: false, error: `Poin tidak cukup. Poin kamu ${formatNumber(actor.points)}.` };
  }

  const claimId = p.claimKey && actorId ? `${actorId}:${p.claimKey}` : null;
  if (claimId && state.claims[claimId]) {
    return { ok: false, error: "Reward ini sudah kamu klaim." };
  }

  const now = new Date();
  const createdAt = now.toISOString();
  const tx: Transaction = {
    id: newTxId(now),
    requestId: p.requestId,
    type: p.type,
    category: p.category,
    status: "SUCCESS",
    title: p.title,
    description: p.description,
    amount: p.amount,
    points: p.pointsDelta || undefined,
    fee,
    fromId: p.fromId,
    fromName: from?.name ?? p.fromName ?? "-",
    toId: p.toId,
    toName: to?.name ?? p.toName ?? "-",
    note: p.note?.trim() || undefined,
    art: p.art,
    createdAt,
  };

  const accounts = state.accounts.map((a) => {
    let next = a;
    if (a.id === p.fromId) next = { ...next, balance: next.balance - p.amount - fee };
    if (a.id === p.toId) next = { ...next, balance: next.balance + p.amount };
    if (a.id === actorId && p.pointsDelta) next = { ...next, points: next.points + p.pointsDelta };
    return next;
  });

  const vouchers =
    p.voucher && actorId
      ? [
          {
            ...p.voucher,
            id: `VCR-${random(8)}`,
            ownerId: actorId,
            code: `TMP-${random(4)}-${random(4)}`,
            txId: tx.id,
            acquiredAt: createdAt,
          },
          ...state.vouchers,
        ]
      : state.vouchers;

  const notifications: AppNotification[] =
    p.type === "TRANSFER" && to && from
      ? [
          {
            id: `NTF-${random(8)}`,
            userId: to.id,
            title: "TMP masuk",
            body: `${from.name} mengirim ${formatNumber(p.amount)} TMP ke kamu.`,
            href: `/activities/${tx.id}`,
            read: false,
            createdAt,
          },
          ...state.notifications,
        ]
      : state.notifications;

  return {
    ok: true,
    tx,
    state: {
      accounts,
      transactions: [tx, ...state.transactions],
      vouchers,
      notifications,
      claims: claimId ? { ...state.claims, [claimId]: true } : state.claims,
    },
  };
}

export function transferTMP(
  state: LedgerState,
  input: { requestId: string; fromId: string; toId: string; amount: number; note?: string },
): EngineResult {
  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    return { ok: false, error: "Jumlah harus lebih dari nol." };
  }
  return post(state, {
    ...input,
    type: "TRANSFER",
    category: "transaksi",
    title: "Transfer TMP",
    description: "Kirim TMP antar akun",
    fee: TRANSFER_FEE,
    art: "transfer",
  });
}

export function purchaseProduct(
  state: LedgerState,
  input: { requestId: string; userId: string; merchant: string; lines: CartLine[]; art: ArtKey },
): EngineResult {
  const lines = input.lines.filter((l) => l.qty > 0);
  if (lines.length === 0) return { ok: false, error: "Keranjang masih kosong." };
  const amount = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  return post(state, {
    requestId: input.requestId,
    type: "PURCHASE",
    category: "transaksi",
    title: `Belanja di ${input.merchant}`,
    description: lines.map((l) => `${l.qty}× ${l.name}`).join(", "),
    amount,
    fromId: input.userId,
    toId: null,
    toName: input.merchant,
    art: input.art,
  });
}

export function purchaseTicket(
  state: LedgerState,
  input: { requestId: string; userId: string; event: string; category: string; price: number; date: string },
): EngineResult {
  return post(state, {
    requestId: input.requestId,
    type: "TICKET",
    category: "event",
    title: `Nonton ${input.event}`,
    description: `Pembelian tiket konser (Kategori ${input.category})`,
    amount: input.price,
    fromId: input.userId,
    toId: null,
    toName: "Konser & Event",
    art: "concert",
    voucher: { kind: "ticket", title: `Tiket ${input.event}`, detail: `${input.category} · ${input.date}`, art: "concert" },
  });
}

export function redeemVoucher(
  state: LedgerState,
  input: {
    requestId: string;
    userId: string;
    title: string;
    detail: string;
    art: ArtKey;
    /** Isi salah satu: harga dalam TMP atau harga dalam poin. */
    price?: number;
    points?: number;
  },
): EngineResult {
  const usePoints = !input.price && !!input.points;
  return post(state, {
    requestId: input.requestId,
    type: "VOUCHER",
    category: "transaksi",
    title: `Tukar ${input.title}`,
    description: usePoints
      ? `Tukar ${formatNumber(input.points!)} poin menjadi ${input.title}`
      : `Tukar ${formatNumber(input.price ?? 0)} TMP menjadi ${input.title}`,
    amount: usePoints ? 0 : (input.price ?? 0),
    pointsDelta: usePoints ? -input.points! : undefined,
    fromId: input.userId,
    toId: null,
    toName: "Voucher Hiburan",
    art: input.art,
    voucher: { kind: "voucher", title: input.title, detail: input.detail, art: input.art },
  });
}

export function receiveReward(
  state: LedgerState,
  input: {
    requestId: string;
    userId: string;
    title: string;
    description: string;
    amount?: number;
    points?: number;
    art?: ArtKey;
    /** Kalau diisi, reward hanya bisa diklaim sekali per kunci. */
    claimKey?: string;
  },
): EngineResult {
  return post(state, {
    requestId: input.requestId,
    type: "REWARD",
    category: "reward",
    title: input.title,
    description: input.description,
    amount: input.amount ?? 0,
    pointsDelta: input.points,
    fromId: null,
    fromName: "Program Reward",
    toId: input.userId,
    art: input.art ?? "reward",
    claimKey: input.claimKey,
  });
}

export function getTransactionHistory(state: LedgerState, userId: string, category?: TxCategory) {
  return state.transactions.filter(
    (t) => (t.fromId === userId || t.toId === userId) && (!category || t.category === category),
  );
}

export function getTransactionDetail(state: LedgerState, id: string) {
  return state.transactions.find((t) => t.id === id) ?? null;
}

export const hasClaimed = (state: LedgerState, userId: string, claimKey: string) =>
  Boolean(state.claims[`${userId}:${claimKey}`]);
