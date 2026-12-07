"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarDays, Ticket } from "lucide-react";
import { Art } from "@/components/brand/art";
import { PageHeader } from "@/components/layout/headers";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Reveal } from "@/components/shared/motion";
import { Card, EmptyState, InfoRow, PillTabs } from "@/components/shared/ui-bits";
import { CopyButton } from "@/features/wallet/wallet-screen";
import { voucherCatalog, type VoucherItem } from "@/data/catalog";
import { usePay } from "@/hooks/use-pay";
import { formatDateTime, formatTMP } from "@/lib/format";
import { useLedger } from "@/stores/ledger-store";
import { useCurrentAccount } from "@/stores/session-store";
import { TotalRow } from "./checkout";

type Tab = "katalog" | "saya";

const tabs = [
  { value: "katalog", label: "Katalog" },
  { value: "saya", label: "Voucher Saya" },
] as const satisfies readonly { value: Tab; label: string }[];

export function VouchersScreen() {
  const params = useSearchParams();
  const account = useCurrentAccount();
  const redeem = useLedger((s) => s.redeemVoucher);
  const allVouchers = useLedger((s) => s.vouchers);
  const mine = useMemo(() => allVouchers.filter((v) => v.ownerId === account.id), [allVouchers, account.id]);
  const { pay, busy } = usePay();
  const [tab, setTab] = useState<Tab>(params.get("tab") === "saya" ? "saya" : "katalog");
  const [selected, setSelected] = useState<VoucherItem | null>(null);

  const confirm = () => {
    if (!selected) return;
    pay(
      (requestId) =>
        redeem({ requestId, userId: account.id, title: selected.title, detail: selected.detail, art: selected.art, price: selected.price }),
      {
        success: "Voucher berhasil ditukar",
        redirect: false,
        onDone: (r) => {
          setSelected(null);
          if (r.ok) setTab("saya");
        },
      },
    );
  };

  return (
    <>
      <PageHeader title="Voucher Hiburan" subtitle={`Saldo ${formatTMP(account.balance)}`} />
      <div className="space-y-4 px-4 lg:mx-auto lg:max-w-6xl lg:px-8">
        <PillTabs tabs={tabs} value={tab} onChange={setTab} label="Bagian voucher" className="lg:max-w-md" />

        <Reveal watch={tab} selector="li" role="tabpanel">
          {tab === "katalog" && (
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {voucherCatalog.map((v) => (
                <li key={v.id} data-animate>
                  <Card className="flex h-full flex-col overflow-hidden">
                    <Art name={v.art} className="h-24 w-full" />
                    <div className="flex flex-1 flex-col gap-1 p-3">
                      <p className="font-bold text-ink">{v.title}</p>
                      <p className="text-sm leading-snug text-ink-2">{v.detail}</p>
                      <p className="mt-auto pt-1 text-lg font-extrabold text-brand-2">{formatTMP(v.price)}</p>
                      <button
                        type="button"
                        onClick={() => setSelected(v)}
                        className="mt-1 h-10 rounded-xl bg-brand-gradient font-bold text-white transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2"
                      >
                        Tukar
                      </button>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}

          {tab === "saya" &&
            (mine.length === 0 ? (
              <EmptyState
                Icon={Ticket}
                title="Belum ada voucher"
                body="Voucher dan tiket yang kamu tukar akan tersimpan di sini."
                action={
                  <button type="button" onClick={() => setTab("katalog")} className="mt-2 font-bold text-brand-2">
                    Lihat Katalog
                  </button>
                }
              />
            ) : (
              <ul className="space-y-2.5 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
                {mine.map((v) => (
                  <li key={v.id}>
                    <Card className="flex items-center gap-3 p-2.5">
                      <Art name={v.art} className="size-16 shrink-0 rounded-xl" showLabel={false} />
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2 font-bold text-ink">
                          <span className="truncate">{v.title}</span>
                          {v.kind === "ticket" && (
                            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] text-brand">Tiket</span>
                          )}
                        </p>
                        <p className="truncate text-sm text-ink-2">{v.detail}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-2">
                          <CalendarDays className="size-3.5" />
                          {formatDateTime(v.acquiredAt)}
                        </p>
                        <p className="mt-0.5 font-mono text-sm font-bold text-ink">
                          {v.code}
                          <CopyButton text={v.code} label="Kode voucher" />
                        </p>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            ))}
        </Reveal>
      </div>

      <ConfirmDialog
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
        title="Tukar voucher?"
        description={`Saldo kamu ${formatTMP(account.balance)}.`}
        confirmLabel="Tukar Sekarang"
        onConfirm={confirm}
        busy={busy}
      >
        {selected && (
          <div className="px-2">
            <InfoRow label="Voucher" value={selected.title} />
            <InfoRow label="Isi" value={selected.detail} />
            <TotalRow total={selected.price} label="Ditukar dengan" />
          </div>
        )}
      </ConfirmDialog>
    </>
  );
}
