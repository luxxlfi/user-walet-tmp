"use client";

import { useEffect, useState } from "react";
import { useLedger } from "./ledger-store";
import { useSession } from "./session-store";
import { useSettings } from "./settings-store";

/**
 * LocalStorage baru dibaca setelah komponen terpasang di browser. Server dan
 * render pertama di client sama-sama menampilkan skeleton, jadi tidak ada
 * hydration mismatch.
 */
export function useStoresReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([
      useLedger.persist.rehydrate(),
      useSession.persist.rehydrate(),
      useSettings.persist.rehydrate(),
    ]).then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  return ready;
}

export function resetDemoData() {
  useLedger.getState().reset();
  useSession.getState().reset();
  useSettings.getState().reset();
}
