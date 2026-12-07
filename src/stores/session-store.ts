"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_USER_ID, STORAGE_VERSION } from "@/lib/constants";
import { useLedger } from "./ledger-store";

interface SessionState {
  currentUserId: string;
  switchUser: (id: string) => void;
  reset: () => void;
}

/** Belum ada login: sesi cuma menyimpan akun demo mana yang sedang dipakai. */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      currentUserId: DEFAULT_USER_ID,
      switchUser: (id) => set({ currentUserId: id }),
      reset: () => set({ currentUserId: DEFAULT_USER_ID }),
    }),
    { name: "tmp-wallet:session", version: STORAGE_VERSION, skipHydration: true, migrate: () => ({ currentUserId: DEFAULT_USER_ID }) },
  ),
);

/** Akun yang sedang aktif. Kalau ID tersimpan sudah tidak ada, pakai akun pertama. */
export function useCurrentAccount() {
  const id = useSession((s) => s.currentUserId);
  return useLedger((s) => s.accounts.find((a) => a.id === id) ?? s.accounts[0]);
}
