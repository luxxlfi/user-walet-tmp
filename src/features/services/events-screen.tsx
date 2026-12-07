"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarDays, Coins, Crown, Gift, MapPin, Share2, Star, Ticket, Users, type LucideIcon } from "lucide-react";
import { Art } from "@/components/brand/art";
import { PageHeader, headerIconButton } from "@/components/layout/headers";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Card, DemoBadge, InfoRow, PrimaryButton, SectionTitle, StickyBar } from "@/components/shared/ui-bits";
import { concert } from "@/data/catalog";
import { usePay } from "@/hooks/use-pay";
import { formatRupiah, formatTMP, tmpToRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useLedger } from "@/stores/ledger-store";
import { useCurrentAccount } from "@/stores/session-store";
import { copyText } from "@/features/wallet/wallet-screen";
import { TotalRow } from "./checkout";

const benefitIcons: LucideIcon[] = [Ticket, Gift, Star, Users];

export function EventsScreen() {
  const account = useCurrentAccount();
  const purchaseTicket = useLedger((s) => s.purchaseTicket);
  const { pay, busy } = usePay();
  const [ticketId, setTicketId] = useState(concert.tickets[0].id);
  const [confirming, setConfirming] = useState(false);
  const ticket = concert.tickets.find((t) => t.id === ticketId) ?? concert.tickets[0];

  const share = async () => {
    const text = `${concert.title} — ${concert.date}, ${concert.location}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: concert.title, text });
      } catch {
        // Pengguna menutup lembar bagikan: tidak perlu pesan apa pun.
      }
    } else {
      await copyText(text, "Info event");
    }
  };

  const confirm = () =>
    pay(
      (requestId) =>
        purchaseTicket({
          requestId,
          userId: account.id,
          event: concert.name,
          category: ticket.name,
          price: ticket.price,
          date: concert.shortDate,
        }),
      {
        success: "Tiket berhasil ditukar",
        onDone: (r) => {
          setConfirming(false);
          if (r.ok) toast.info("Tiket tersimpan di Voucher Saya");
        },
      },
    );

  return (
    <>
      <PageHeader
        title="Konser & Event"
        sheet={false}
        right={
          <button type="button" onClick={share} className={headerIconButton} aria-label="Bagikan event">
            <Share2 className="size-6" />
          </button>
        }
      />
      <div className="relative h-52 lg:h-72">
        <Art name="concert" className="absolute inset-0" showLabel={false} iconClassName="opacity-25" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        <div className="absolute top-4 left-5 text-white lg:top-8 lg:left-[max(2rem,calc(50%-34rem))]">
          <p className="text-4xl leading-[0.9] font-extrabold">
            Sheila
            <br />
            On7
          </p>
          <p className="mt-2 text-xs tracking-widest">KONSER</p>
          <p className="text-base font-extrabold tracking-wide">SHEILA ON SEVEN</p>
          <p className="text-xs">{concert.tour}</p>
        </div>
      </div>

      <div className="relative -mt-6 space-y-4 rounded-t-[1.75rem] bg-white px-4 pt-5 lg:mx-auto lg:max-w-6xl lg:px-8 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-8 lg:space-y-0 lg:pt-8">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-ink">{concert.title}</h2>
              <p className="text-sm text-ink-2">{concert.description}</p>
            </div>
            <span className="shrink-0 rounded-xl bg-brand-soft px-3 py-1.5 text-center text-sm leading-tight font-bold text-brand">
              {concert.badge}
            </span>
          </div>
          <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4" />
              {concert.date}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4" />
              {concert.location}
            </span>
          </p>

          <Card data-animate className="p-3">
            <SectionTitle Icon={Ticket} className="px-1 pb-2">
              Kategori Tiket
            </SectionTitle>
            <div role="radiogroup" aria-label="Kategori tiket" className="space-y-2">
              {concert.tickets.map((t) => {
                const active = t.id === ticketId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTicketId(t.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-brand-2",
                      active ? "border-brand-2 bg-brand-pink" : "border-neutral-100 bg-white",
                    )}
                  >
                    {t.id === "vip" ? (
                      <Crown className="size-6 shrink-0 text-ink" />
                    ) : (
                      <Ticket className={cn("size-6 shrink-0", active ? "text-brand-2" : "text-ink")} />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-ink">{t.name}</span>
                      <span className="block text-sm text-ink-2">{t.note}</span>
                    </span>
                    <span className={cn("font-extrabold", active ? "text-brand-2" : "text-ink")}>{formatTMP(t.price)}</span>
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-full border-2",
                        active ? "border-brand-2" : "border-neutral-300",
                      )}
                    >
                      {active && <span className="size-2.5 rounded-full bg-brand-2" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
        <div className="space-y-4 lg:sticky lg:top-6 lg:row-span-2">
          <Card data-animate className="px-4 py-3">
            <div className="flex items-center justify-between">
              <SectionTitle Icon={Coins}>Detail Pembayaran</SectionTitle>
              <DemoBadge />
            </div>
            <div className="divide-y divide-neutral-100">
              <InfoRow label="Kategori Tiket" value={ticket.name} />
              <InfoRow label="Biaya (dalam TMP)" value={formatTMP(ticket.price)} strong />
              <InfoRow label="Estimasi Nilai (Rupiah)" value={formatRupiah(tmpToRupiah(ticket.price))} strong />
            </div>
          </Card>

          <StickyBar>
            <PrimaryButton onClick={() => setConfirming(true)}>
              <Ticket className="size-6" />
              Tukar Tiket Sekarang
            </PrimaryButton>
          </StickyBar>
        </div>
        <Card data-animate className="px-3 py-3">
          <SectionTitle Icon={Star} className="px-1 pb-2">
            Keuntungan bagi Pemegang TMP
          </SectionTitle>
          <ul className="grid grid-cols-4 divide-x divide-neutral-100">
            {concert.benefits.map((benefit, i) => {
              const Icon = benefitIcons[i];
              return (
                <li key={benefit} className="flex flex-col items-center gap-1 px-1 text-center text-xs leading-tight text-ink">
                  <Icon className="size-7 text-brand-2" strokeWidth={1.8} />
                  {benefit}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Tukar tiket?"
        description={`Saldo kamu ${formatTMP(account.balance)}.`}
        confirmLabel="Tukar Tiket"
        onConfirm={confirm}
        busy={busy}
      >
        <div className="px-2">
          <InfoRow label="Event" value={concert.name} />
          <InfoRow label="Kategori" value={ticket.name} />
          <TotalRow total={ticket.price} />
        </div>
      </ConfirmDialog>
    </>
  );
}
