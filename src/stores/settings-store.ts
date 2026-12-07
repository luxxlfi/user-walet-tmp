"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_VERSION } from "@/lib/constants";

interface Settings {
  hideBalance: boolean;
  notifications: boolean;
  animations: boolean;
  language: "id" | "en";
}

interface SettingsState extends Settings {
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
}

const defaults: Settings = { hideBalance: false, notifications: true, animations: true, language: "id" };

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      update: (patch) => set(patch),
      reset: () => set(defaults),
    }),
    { name: "tmp-wallet:settings", version: STORAGE_VERSION, skipHydration: true, migrate: () => defaults },
  ),
);
