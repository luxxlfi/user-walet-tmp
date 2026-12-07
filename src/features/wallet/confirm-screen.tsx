"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDown, ShieldCheck, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/headers";
import { Card, DemoBadge, DemoNotice, InfoRow, PrimaryButton, SoftButton, StickyBar } from "@/components/shared/ui-bits";
import { TRANSFER_FEE } from "@/lib/constants";
import { formatRupiah, formatTMP, tmpToRupiah } from "@/lib/format";
import { useDraft } from "@/stores/draft-store";
import { useLedger } from "@/stores/ledger-store";
import { useCurrentAccount } from "@/stores/session-store";

function Party({ role, name, id }: { role: string; name: string; id: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-2">
        <UserRound className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-ink-2">{role}</p>
        <p className="truncate font-bold text-ink">{name}</p>
        <p className="text-sm text-ink-2">{id}</p>
      </div>
    </div>
  );
}

export function ConfirmScreen() {
  const router = useRouter();
  const sender = useCurrentAccount();
  const draft = useDraft((s) => s.transfer);
  const setDraft = useDraft((s) => s.setTransfer);
  const receiver = useLedger((s) => s.accounts.find((a) => a.id === draft?.toId));
  const transfer = useLedger((s) => s.transfer);
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);

  // Halaman ini tidak bisa dibuka langsung: harus lewat form kirim.
  useEffect(() => {
    if (!draft && !lock.current) router.replace("/wallet/send");
  }, [draft, router]);

  if (!draft || !receiver) return null;

  const total = draft.amount + TRANSFER_FEE;

  const confirm = () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);

    window.setTimeout(() => {
      const result = transfer({
        requestId: draft.requestId,
        fromId: sender.id,
        toId: draft.toId,
        amount: draft.amount,
        note: draft.note,
      });
      if (result.ok) {
        toast.success("Transfer berhasil", {
          description: `${formatTMP(draft.amount)} terkirim ke ${receiver.name}.`,
        });
        router.replace(`/activities/${result.tx.id}`);
        setDraft(null);
      } else {
        toast.error("Transfer gagal", { description: result.error });
        lock.current = false;
        setBusy(false);
      }
    }, 500);
  };

  return (
    <>
      <PageHeader title="Konfirmasi Transfer" backHref="/wallet/send" />
      <div className="space-y-5 px-4 lg:mx-auto lg:max-w-xl">
        <Card data-animate className="space-y-3 p-4">
          <Party role="Pengirim" name={sender.name} id={sender.id} />
          <div className="flex items-center gap-3 pl-3 text-brand-2">
            <ArrowDown className="size-6" />
            <span className="h-px flex-1 bg-brand-soft" />
          </div>
          <Party role="Penerima" name={receiver.name} id={receiver.id} />
        </Card>

        <Card data-animate className="px-4 py-2">
          <div className="flex items-center justify-between py-2">
            <h2 className="text-lg font-extrabold text-ink">Rincian</h2>
            <DemoBadge />
          </div>
          <div className="divide-y divide-neutral-100">
            <InfoRow label="Jumlah transfer" value={formatTMP(draft.amount)} />
            <InfoRow label="Biaya transaksi" value={formatTMP(TRANSFER_FEE)} />
            {draft.note && <InfoRow label="Catatan" value={draft.note} />}
            <InfoRow label="Saldo setelah transfer" value={formatTMP(sender.balance - total)} />
          </div>
          <div className="mt-1 flex items-center justify-between rounded-xl bg-brand-pink px-3 py-3">
            <span className="font-bold text-ink">Total Pembayaran</span>
            <span className="text-right">
              <span className="block text-2xl font-extrabold text-brand-2">{formatTMP(total)}</span>
              <span className="block text-sm text-ink-2">≈ {formatRupiah(tmpToRupiah(total))}</span>
            </span>
          </div>
        </Card>

        <p data-animate className="flex items-start gap-2 px-1 text-sm text-ink-2">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
          Transfer yang sudah berhasil tidak bisa diubah atau dibatalkan.
        </p>
        <DemoNotice />

        <StickyBar>
          <div className="grid grid-cols-[1fr_2fr] gap-2">
            <SoftButton className="h-14" onClick={() => router.back()} disabled={busy}>
              Ubah
            </SoftButton>
            <PrimaryButton onClick={confirm} disabled={busy} aria-busy={busy}>
              {busy ? "Memproses…" : "Konfirmasi & Kirim"}
            </PrimaryButton>
          </div>
        </StickyBar>
      </div>
    </>
  );
}
