"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  CalendarCheck,
  ChevronRight,
  CircleCheck,
  Coffee,
  Gamepad2,
  Music2,
  Palmtree,
  Ticket,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { Art } from "@/components/brand/art";
import { PageHeader } from "@/components/layout/headers";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Card, DemoNotice, InfoRow, SectionTitle } from "@/components/shared/ui-bits";
import { achievements, pointsCatalog, rewardPrograms, type PointsItem } from "@/data/catalog";
import { usePay } from "@/hooks/use-pay";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useLedger } from "@/stores/ledger-store";
import { useCurrentAccount } from "@/stores/session-store";

const pointIcons: Record<string, LucideIcon> = {
  "p-dufan": Ticket,
  "p-ancol": Palmtree,
  "p-konser": Music2,
  "p-kafe": Coffee,
};

const DAILY_REWARD = 10;

const claimButton =
  "h-9 shrink-0 rounded-lg bg-brand-gradient px-4 text-sm font-bold text-white transition active:scale-95 disabled:bg-none disabled:bg-neutral-200 disabled:text-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2";

export function RewardsScreen() {
  const account = useCurrentAccount();
  const claims = useLedger((s) => s.claims);
  const transactions = useLedger((s) => s.transactions);
  const receiveReward = useLedger((s) => s.receiveReward);
  const redeem = useLedger((s) => s.redeemVoucher);
  const { pay, busy } = usePay();
  const [selected, setSelected] = useState<PointsItem | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const claimed = (key: string) => Boolean(claims[`${account.id}:${key}`]);
  const txCount = useMemo(
    () => transactions.filter((t) => t.fromId === account.id || t.toId === account.id).length,
    [transactions, account.id],
  );

  const claimDaily = () =>
    pay(
      (requestId) =>
        receiveReward({
          requestId,
          userId: account.id,
          title: "Reward Harian",
          description: `Check-in harian ${today}`,
          amount: DAILY_REWARD,
          claimKey: `daily:${today}`,
        }),
      { success: `+${DAILY_REWARD} TMP dari check-in harian`, redirect: false },
    );

  const claimProgram = (program: (typeof rewardPrograms)[number]) =>
    pay(
      (requestId) =>
        receiveReward({
          requestId,
          userId: account.id,
          title: program.txTitle,
          description: program.txDescription,
          amount: program.amount,
          points: program.points || undefined,
          art: program.art,
          claimKey: `program:${program.id}`,
        }),
      {
        success: program.amount ? `+${formatNumber(program.amount)} TMP masuk ke dompet` : `+${formatNumber(program.points)} poin`,
        redirect: false,
      },
    );

  const confirmRedeem = () => {
    if (!selected) return;
    pay(
      (requestId) =>
        redeem({
          requestId,
          userId: account.id,
          title: selected.title,
          detail: selected.detail,
          art: selected.art,
          points: selected.points,
        }),
      { success: "Poin berhasil ditukar", redirect: false, onDone: () => setSelected(null) },
    );
  };

  return (
    <>
      <PageHeader title="Reward & Poin" />
      <div className="space-y-5 px-4 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-2 lg:items-start lg:gap-8 lg:space-y-0 lg:px-8">
        <div className="space-y-5">
          <Link
            href="/services/vouchers?tab=saya"
            data-animate
            className="flex items-center gap-4 rounded-2xl bg-brand-soft p-4 focus-visible:outline-2 focus-visible:outline-brand-2"
          >
            <span className="grid size-14 place-items-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-white shadow">
              <Award className="size-8" />
            </span>
            <span className="flex-1">
              <span className="block text-sm text-ink">Poin Saya</span>
              <span className="block text-2xl font-extrabold text-ink">{formatNumber(account.points)} Poin</span>
            </span>
            <ChevronRight className="size-5 text-brand-2" />
          </Link>

          <Card data-animate className="flex items-center gap-3 p-4">
            <CalendarCheck className="size-9 shrink-0 text-brand-2" strokeWidth={1.8} />
            <div className="min-w-0 flex-1">
              <p className="font-bold text-ink">Check-in Harian</p>
              <p className="text-sm text-ink-2">Dapatkan {DAILY_REWARD} TMP setiap hari.</p>
            </div>
            <button type="button" className={claimButton} onClick={claimDaily} disabled={busy || claimed(`daily:${today}`)}>
              {claimed(`daily:${today}`) ? "Sudah" : "Klaim"}
            </button>
          </Card>

          <section id="tukar-poin" className="scroll-mt-4 space-y-3">
            <SectionTitle>Tukar Poin Menjadi</SectionTitle>
            <div className="grid grid-cols-4 gap-2">
              {pointsCatalog.map((item) => {
                const Icon = pointIcons[item.id] ?? Ticket;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-animate
                    onClick={() => setSelected(item)}
                    className="flex flex-col items-center gap-1 rounded-2xl border border-brand-soft bg-gradient-to-b from-white to-brand-pink px-1 py-3 text-center shadow-soft transition active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-2"
                  >
                    <Icon className="size-8 text-brand-2" strokeWidth={1.8} />
                    <span className="text-xs leading-tight font-bold text-ink">{item.title}</span>
                    <span className="text-[11px] text-ink-2">{formatNumber(item.points)} poin</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
        <div className="space-y-5">
          <section className="space-y-3">
            <SectionTitle Icon={Gamepad2}>Program Reward</SectionTitle>
            <Card className="divide-y divide-neutral-100 px-3">
              {rewardPrograms.map((program) => {
                const done = claimed(`program:${program.id}`);
                return (
                  <div key={program.id} className="flex items-center gap-3 py-3">
                    <Art name={program.art} className="size-11 shrink-0 rounded-xl" showLabel={false} />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-ink">{program.title}</p>
                      <p className="text-sm leading-snug text-ink-2">{program.body}</p>
                    </div>
                    <button type="button" className={claimButton} onClick={() => claimProgram(program)} disabled={busy || done}>
                      {done ? "Selesai" : program.cta}
                    </button>
                  </div>
                );
              })}
            </Card>
          </section>

          <section className="space-y-3">
            <SectionTitle Icon={Trophy}>Pencapaian</SectionTitle>
            <ul className="space-y-2.5">
              {achievements.map((a) => {
                const progress = Math.min(txCount, a.target);
                const done = progress >= a.target;
                return (
                  <li key={a.id}>
                    <Card className="p-3">
                      <div className="flex items-center gap-3">
                        <CircleCheck className={cn("size-7 shrink-0", done ? "text-success" : "text-neutral-300")} />
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-ink">{a.title}</p>
                          <p className="text-sm text-ink-2">{a.body}</p>
                        </div>
                        <span className="text-sm font-bold text-ink">
                          {progress}/{a.target}
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={a.title}
                        aria-valuemin={0}
                        aria-valuemax={a.target}
                        aria-valuenow={progress}
                        className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-100"
                      >
                        <div
                          className="h-full rounded-full bg-brand-gradient transition-all"
                          style={{ width: `${(progress / a.target) * 100}%` }}
                        />
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
        <DemoNotice className="lg:col-span-2" />
      </div>

      <ConfirmDialog
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
        title="Tukar poin?"
        description={`Poin kamu ${formatNumber(account.points)}.`}
        confirmLabel="Tukar Poin"
        onConfirm={confirmRedeem}
        busy={busy}
      >
        {selected && (
          <div className="px-2">
            <InfoRow label="Hadiah" value={selected.title} />
            <InfoRow label="Isi" value={selected.detail} />
            <InfoRow label="Ditukar dengan" value={`${formatNumber(selected.points)} Poin`} strong />
          </div>
        )}
      </ConfirmDialog>
    </>
  );
}
