"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LedgerState } from "@/types";
import { STORAGE_VERSION } from "@/lib/constants";
import { createSeed } from "@/lib/seed";
import * as engine from "@/lib/engine";

type Input<F> = F extends (state: LedgerState, input: infer I) => engine.EngineResult ? I : never;

interface LedgerActions {
  transfer: (input: Input<typeof engine.transferTMP>) => engine.EngineResult;
  purchaseProduct: (input: Input<typeof engine.purchaseProduct>) => engine.EngineResult;
  purchaseTicket: (input: Input<typeof engine.purchaseTicket>) => engine.EngineResult;
  redeemVoucher: (input: Input<typeof engine.redeemVoucher>) => engine.EngineResult;
  receiveReward: (input: Input<typeof engine.receiveReward>) => engine.EngineResult;
  markNotificationsRead: (userId: string) => void;
  reset: () => void;
}

const pick = (s: LedgerState): LedgerState => ({
  accounts: s.accounts,
  transactions: s.transactions,
  vouchers: s.vouchers,
  notifications: s.notifications,
  claims: s.claims,
});

/**
 * Saldo, riwayat, voucher, poin, dan notifikasi sengaja disimpan di satu store.
 * Dengan begitu satu transaksi = satu `set`, dan tidak pernah ada kondisi
 * saldo sudah berkurang tapi riwayatnya belum tercatat.
 */
export const useLedger = create<LedgerState & LedgerActions>()(
  persist<LedgerState & LedgerActions, [], [], LedgerState>(
    (set, get) => {
      const run =
        <I,>(fn: (state: LedgerState, input: I) => engine.EngineResult) =>
        (input: I) => {
          const result = fn(pick(get()), input);
          if (result.ok) set(result.state);
          return result;
        };

      return {
        ...createSeed(),
        transfer: run(engine.transferTMP),
        purchaseProduct: run(engine.purchaseProduct),
        purchaseTicket: run(engine.purchaseTicket),
        redeemVoucher: run(engine.redeemVoucher),
        receiveReward: run(engine.receiveReward),
        markNotificationsRead: (userId) =>
          set((s) => ({
            notifications: s.notifications.map((n) => (n.userId === userId && !n.read ? { ...n, read: true } : n)),
          })),
        reset: () => set(createSeed()),
      };
    },
    {
      name: "tmp-wallet:ledger",
      version: STORAGE_VERSION,
      skipHydration: true,
      partialize: pick,
      // Bentuk data lama tidak dicoba diperbaiki: demo cukup kembali ke kondisi awal.
      migrate: () => createSeed(),
    },
  ),
);
