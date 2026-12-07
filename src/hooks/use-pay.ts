"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { newRequestId, type EngineResult } from "@/lib/engine";

/**
 * Menjalankan satu aksi engine dari UI dengan aman:
 * - kunci supaya klik ganda tidak menjalankan aksi dua kali,
 * - satu requestId per percobaan, yang juga dicek ulang oleh engine,
 * - toast sukses/gagal, lalu pindah ke detail transaksi.
 */
export function usePay() {
  const router = useRouter();
  const lock = useRef(false);
  const requestId = useRef(newRequestId());
  const [busy, setBusy] = useState(false);

  const pay = useCallback(
    (
      run: (requestId: string) => EngineResult,
      options: { success: string; redirect?: boolean; onDone?: (result: EngineResult) => void } = { success: "Berhasil." },
    ) => {
      if (lock.current) return;
      lock.current = true;
      setBusy(true);

      // Jeda singkat supaya terasa seperti proses sungguhan saat dipresentasikan.
      window.setTimeout(() => {
        const result = run(requestId.current);
        if (result.ok) {
          toast.success(options.success, { description: `ID ${result.tx.id} · simulasi` });
          requestId.current = newRequestId();
          if (options.redirect !== false) router.push(`/activities/${result.tx.id}`);
        } else {
          toast.error("Transaksi gagal", { description: result.error });
        }
        options.onDone?.(result);
        lock.current = false;
        setBusy(false);
      }, 450);
    },
    [router],
  );

  return { pay, busy };
}
