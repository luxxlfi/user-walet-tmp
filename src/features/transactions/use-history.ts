"use client";

import { useMemo } from "react";
import { getTransactionHistory } from "@/lib/engine";
import { useLedger } from "@/stores/ledger-store";
import { useSession } from "@/stores/session-store";
import type { TxCategory } from "@/types";

/** Riwayat akun yang sedang aktif, terbaru di atas. */
export function useHistory(category?: TxCategory) {
  const userId = useSession((s) => s.currentUserId);
  const all = useLedger((s) => s.transactions);

  const transactions = useMemo(
    () =>
      getTransactionHistory({ transactions: all, accounts: [], vouchers: [], notifications: [], claims: {} }, userId, category).sort(
        (a, b) => b.createdAt.localeCompare(a.createdAt),
      ),
    [all, userId, category],
  );

  return { userId, transactions };
}
