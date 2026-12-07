import type { Account, AppNotification, LedgerState, OwnedVoucher, Transaction } from "@/types";

const A = "TMP10001";

const accounts: Account[] = [
  {
    id: A,
    name: "Muhammad Faris Ahlul Firdaus",
    email: "usera@tmp.test",
    address: "tmp1qdemo7f3a9c2e5b8d1046aa01",
    balance: 12_500,
    points: 32_500,
    membership: "Rakyat Partner",
  },
  {
    id: "TMP10002",
    name: "Siti Rahmawati",
    email: "userb@tmp.test",
    address: "tmp1qdemo2b6d8e1f4a7c9350bb02",
    balance: 5_000,
    points: 4_200,
    membership: "Rakyat Member",
  },
  {
    id: "TMP10003",
    name: "Budi Santoso",
    email: "userc@tmp.test",
    address: "tmp1qdemo9e4c1a7b3f5d2681cc03",
    balance: 2_500,
    points: 1_150,
    membership: "Rakyat Member",
  },
];

const name = accounts[0].name;

/** Riwayat awal User A, sama dengan yang ada di desain. Saldo 12.500 sudah memperhitungkan ini. */
const transactions: Transaction[] = [
  {
    id: "TMP-20261205-KF0193",
    requestId: "seed-1",
    type: "PURCHASE",
    category: "transaksi",
    status: "SUCCESS",
    title: "Belanja di Kafe Rakyat",
    description: "Pembayaran dengan TMP",
    amount: 50,
    fee: 0,
    fromId: A,
    fromName: name,
    toId: null,
    toName: "Kafe Rakyat",
    art: "cafe",
    createdAt: "2026-12-05T19:32:00",
  },
  {
    id: "TMP-20261203-EV0744",
    requestId: "seed-2",
    type: "TICKET",
    category: "event",
    status: "SUCCESS",
    title: "Nonton Konser Sheila On Seven",
    description: "Pembelian tiket konser (Kategori Festival)",
    amount: 500,
    fee: 0,
    fromId: A,
    fromName: name,
    toId: null,
    toName: "Konser & Event",
    art: "concert",
    createdAt: "2026-12-03T20:00:00",
  },
  {
    id: "TMP-20261201-VC0518",
    requestId: "seed-3",
    type: "VOUCHER",
    category: "transaksi",
    status: "SUCCESS",
    title: "Tukarkan Poin Voucher Dufan & Ancol",
    description: "Tukar 2.000 TMP menjadi Voucher Rp 2.000.000",
    amount: 2_000,
    fee: 0,
    fromId: A,
    fromName: name,
    toId: null,
    toName: "Voucher Hiburan",
    art: "dufan",
    createdAt: "2026-12-01T14:10:00",
  },
  {
    id: "TMP-20261130-RW0027",
    requestId: "seed-4",
    type: "REWARD",
    category: "reward",
    status: "SUCCESS",
    title: "Menerima Reward 1.000 Koin",
    description: "Reward 1.000 TMP dari 1.000.000 views video di TikTok (TV Sulut Sejahtera)",
    amount: 1_000,
    fee: 0,
    fromId: null,
    fromName: "Program Reward",
    toId: A,
    toName: name,
    art: "tiktok",
    createdAt: "2026-11-30T22:45:00",
  },
];

const voucherTemplates: Pick<OwnedVoucher, "kind" | "title" | "detail" | "art">[] = [
  { kind: "voucher", title: "Voucher Dufan", detail: "Tiket masuk reguler", art: "dufan" },
  { kind: "voucher", title: "Voucher Ancol", detail: "Tiket masuk kawasan", art: "ancol" },
  { kind: "voucher", title: "Diskon Kafe Rakyat", detail: "Potongan 20% sekali pakai", art: "cafe" },
  { kind: "ticket", title: "Tiket Konser Sheila On Seven", detail: "Festival Reguler · 29 Jan 2027", art: "concert" },
];

/** 12 voucher untuk User A, sesuai angka "12 Voucher" di desain. */
const vouchers: OwnedVoucher[] = Array.from({ length: 12 }, (_, i) => {
  const t = voucherTemplates[i % voucherTemplates.length];
  return {
    ...t,
    id: `VCR-SEED-${String(i + 1).padStart(2, "0")}`,
    ownerId: A,
    code: `TMP-${t.art.slice(0, 3).toUpperCase()}-${String(4821 + i * 137)}`,
    txId: null,
    acquiredAt: `2026-11-${String(10 + i).padStart(2, "0")}T10:00:00`,
  };
});

const notifications: AppNotification[] = [
  {
    id: "NTF-SEED-1",
    userId: A,
    title: "Reward masuk",
    body: "Kamu menerima 1.000 TMP dari program 1.000.000 views.",
    href: "/activities/TMP-20261130-RW0027",
    read: false,
    createdAt: "2026-11-30T22:45:00",
  },
  {
    id: "NTF-SEED-2",
    userId: A,
    title: "TV Sulut Sejahtera sedang live",
    body: "Tonton siaran langsung Jaringan TV Rakyat sekarang.",
    href: "/services/tv",
    read: false,
    createdAt: "2026-12-06T08:00:00",
  },
];

/** Kondisi awal demo. Selalu mengembalikan objek baru supaya reset tidak berbagi referensi. */
export function createSeed(): LedgerState {
  return structuredClone({ accounts, transactions, vouchers, notifications, claims: {} });
}
