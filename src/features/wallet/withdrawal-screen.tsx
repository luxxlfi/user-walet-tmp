"use client";

import { useState } from "react";
import { CalendarDays, Coins, Info, Lock } from "lucide-react";
import { PageHeader } from "@/components/layout/headers";
import { InfoDialog } from "@/components/shared/confirm-dialog";
import { Card, DemoNotice, InfoRow, PrimaryButton } from "@/components/shared/ui-bits";
import { TMP_PRICE_IDR, WITHDRAWAL_DATE_LABEL } from "@/lib/constants";
import { formatRupiah, formatTMP, tmpToRupiah } from "@/lib/format";
import { useCurrentAccount } from "@/stores/session-store";

export function WithdrawalScreen() {
  const account = useCurrentAccount();
  const [open, setOpen] = useState(false);

  return (
    <>
      <PageHeader title="Pencairan Token" />
      <div className="space-y-5 px-4 lg:mx-auto lg:max-w-xl">
        <div data-animate className="flex items-center gap-4 rounded-2xl bg-brand-soft p-4">
          <CalendarDays className="size-11 text-brand-2" strokeWidth={1.8} />
          <div>
            <p className="text-sm text-ink">Jadwal Pencairan</p>
            <p className="text-2xl font-extrabold text-ink">{WITHDRAWAL_DATE_LABEL}</p>
          </div>
        </div>

        <Card data-animate className="px-4 py-2">
          <h2 className="py-2 text-lg font-extrabold text-ink">Detail Pencairan</h2>
          <div className="divide-y divide-neutral-100">
            <InfoRow label="Jumlah Token" value={formatTMP(account.balance)} strong />
            <InfoRow label="Estimasi Nilai" value={formatRupiah(tmpToRupiah(account.balance))} strong />
            <InfoRow label="Harga Referensi" value={`${formatRupiah(TMP_PRICE_IDR)} / TMP`} strong />
            <InfoRow label="Jadwal Pencairan" value={WITHDRAWAL_DATE_LABEL} strong />
            <InfoRow
              label="Status"
              value={
                <span className="inline-flex items-center gap-1.5 text-brand-2">
                  <Lock className="size-4" />
                  Terkunci (Lock)
                </span>
              }
              strong
            />
          </div>
        </Card>

        <PrimaryButton data-animate onClick={() => setOpen(true)}>
          <Coins className="size-5" />
          Cairkan
        </PrimaryButton>

        <div data-animate className="rounded-2xl bg-neutral-100 p-4 text-sm text-ink-2">
          <p className="mb-1.5 flex items-center gap-2 font-bold text-ink">
            <Info className="size-4 text-brand-2" />
            Catatan:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Pencairan dapat dilakukan mulai {WITHDRAWAL_DATE_LABEL}.</li>
            <li>Nilai pencairan mengikuti harga TMP saat pencairan.</li>
            <li>Detail mekanisme akan diumumkan di SuperApp.</li>
          </ul>
        </div>
        <DemoNotice />
      </div>

      <InfoDialog
        open={open}
        onOpenChange={setOpen}
        title="Token masih terkunci"
        description={`Pencairan baru dibuka ${WITHDRAWAL_DATE_LABEL}.`}
      >
        <p className="text-sm leading-relaxed text-ink-2">
          Ini hanya simulasi. Tidak ada token atau uang sungguhan yang dicairkan, dan saldo kamu tidak berubah.
        </p>
      </InfoDialog>
    </>
  );
}
