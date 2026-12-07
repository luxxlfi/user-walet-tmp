export type TxType = "TRANSFER" | "PURCHASE" | "TICKET" | "VOUCHER" | "REWARD";
export type TxCategory = "transaksi" | "reward" | "event";
export type TxStatus = "SUCCESS" | "PENDING" | "FAILED";

/** Kunci gambar. Lihat src/components/brand/art.tsx untuk daftar file-nya. */
export type ArtKey =
  | "cafe"
  | "concert"
  | "dufan"
  | "ancol"
  | "tiktok"
  | "tv"
  | "merchant"
  | "reward"
  | "transfer"
  | "voucher"
  | "kopi"
  | "teh"
  | "roti"
  | "paket"
  | "program1"
  | "program2"
  | "program3"
  | "superapp";

export interface Account {
  /** TMP ID, sekaligus primary key. */
  id: string;
  name: string;
  email: string;
  address: string;
  balance: number;
  points: number;
  membership: string;
}

export interface Transaction {
  id: string;
  /** Kunci idempotensi: satu layar konfirmasi = satu requestId. */
  requestId: string;
  type: TxType;
  category: TxCategory;
  status: TxStatus;
  title: string;
  description: string;
  amount: number;
  /** Perubahan poin yang menyertai transaksi (boleh negatif). */
  points?: number;
  fee: number;
  fromId: string | null;
  fromName: string;
  toId: string | null;
  toName: string;
  note?: string;
  art: ArtKey;
  createdAt: string;
}

export interface OwnedVoucher {
  id: string;
  ownerId: string;
  kind: "voucher" | "ticket";
  title: string;
  detail: string;
  code: string;
  art: ArtKey;
  txId: string | null;
  acquiredAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  href?: string;
  read: boolean;
  createdAt: string;
}

/** Seluruh data yang berubah karena transaksi. Selalu diperbarui sekaligus. */
export interface LedgerState {
  accounts: Account[];
  transactions: Transaction[];
  vouchers: OwnedVoucher[];
  notifications: AppNotification[];
  /** Reward yang sudah diklaim, kunci `${userId}:${claimKey}`. */
  claims: Record<string, true>;
}

export interface CartLine {
  id: string;
  name: string;
  price: number;
  qty: number;
}
