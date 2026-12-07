"use client";

import { create } from "zustand";

export interface TransferDraft {
  /** Dibuat sekali saat form dikirim, dipakai engine untuk menolak transaksi ganda. */
  requestId: string;
  toId: string;
  amount: number;
  note: string;
}

interface DraftState {
  transfer: TransferDraft | null;
  setTransfer: (draft: TransferDraft | null) => void;
}

/** Draft transfer antara halaman kirim dan konfirmasi. Sengaja tidak disimpan ke LocalStorage. */
export const useDraft = create<DraftState>()((set) => ({
  transfer: null,
  setTransfer: (transfer) => set({ transfer }),
}));
