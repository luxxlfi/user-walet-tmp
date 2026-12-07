"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Clock, Coffee, Heart, MapPin, Tag } from "lucide-react";
import { Art } from "@/components/brand/art";
import { PageHeader, headerIconButton } from "@/components/layout/headers";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Reveal } from "@/components/shared/motion";
import { Card, InfoRow, PillTabs, PrimaryButton, StickyBar } from "@/components/shared/ui-bits";
import { cafe } from "@/data/catalog";
import { usePay } from "@/hooks/use-pay";
import { formatTMP } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useLedger } from "@/stores/ledger-store";
import { useCurrentAccount } from "@/stores/session-store";
import { CheckoutSummary, PaymentNote, ProductCard, TotalRow, useCart } from "./checkout";

type Tab = "menu" | "promo" | "lokasi" | "tentang";

const tabs = [
  { value: "menu", label: "Menu" },
  { value: "promo", label: "Promo" },
  { value: "lokasi", label: "Info Lokasi" },
  { value: "tentang", label: "Tentang" },
] as const satisfies readonly { value: Tab; label: string }[];

export function CafeScreen() {
  const account = useCurrentAccount();
  const purchase = useLedger((s) => s.purchaseProduct);
  const cart = useCart(cafe.products);
  const { pay, busy } = usePay();
  const [tab, setTab] = useState<Tab>("menu");
  const [liked, setLiked] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const toggleLike = () => {
    setLiked((v) => !v);
    toast.success(liked ? "Dihapus dari favorit" : "Kafe Rakyat masuk favorit");
  };

  const confirm = () =>
    pay((requestId) => purchase({ requestId, userId: account.id, merchant: cafe.name, lines: cart.lines, art: "cafe" }), {
      success: "Pembayaran berhasil",
      onDone: (r) => {
        setConfirming(false);
        if (r.ok) cart.clear();
      },
    });

  return (
    <>
      <PageHeader
        title={cafe.name}
        sheet={false}
        right={
          <button type="button" onClick={toggleLike} className={headerIconButton} aria-label="Favorit" aria-pressed={liked}>
            <Heart className={cn("size-6", liked && "fill-white")} />
          </button>
        }
      />
      <div className="relative h-56 lg:h-72">
        <Art name="cafe" className="absolute inset-0" showLabel={false} iconClassName="opacity-30" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <div className="absolute bottom-9 left-5 text-white lg:left-[max(2rem,calc(50%-34rem))]">
          <p className="text-4xl leading-none font-extrabold italic">
            Kafe
            <br />
            Rakyat
          </p>
          <p className="mt-2 max-w-40 text-base leading-snug">{cafe.tagline}</p>
        </div>
      </div>

      <div className="relative -mt-6 space-y-5 rounded-t-[1.75rem] bg-white px-4 pt-5 lg:mx-auto lg:max-w-6xl lg:px-8 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-8 lg:space-y-0 lg:pt-8">
        <div className="space-y-5">
          <PillTabs tabs={tabs} value={tab} onChange={setTab} label="Bagian Kafe Rakyat" />

          <Reveal watch={tab} role="tabpanel">
            {tab === "menu" && (
              <>
                <div className="grid grid-cols-4 gap-2">
                  {cafe.products.map((p) => (
                    <ProductCard key={p.id} product={p} qty={cart.quantities[p.id] ?? 0} onAdd={() => cart.change(p.id, 1)} />
                  ))}
                </div>
              </>
            )}

            {tab === "promo" && (
              <ul className="space-y-3">
                {cafe.promos.map((promo) => (
                  <li key={promo.title}>
                    <Card className="flex items-start gap-3 p-4">
                      <Tag className="mt-0.5 size-6 shrink-0 text-brand-2" />
                      <div>
                        <p className="font-bold text-ink">{promo.title}</p>
                        <p className="text-sm text-ink-2">{promo.body}</p>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}

            {tab === "lokasi" && (
              <Card className="space-y-3 p-4">
                <p className="flex items-start gap-3 text-ink">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-brand-2" />
                  {cafe.address}
                </p>
                <p className="flex items-start gap-3 text-ink">
                  <Clock className="mt-0.5 size-5 shrink-0 text-brand-2" />
                  {cafe.hours}
                </p>
              </Card>
            )}

            {tab === "tentang" && (
              <Card className="p-4">
                <p className="leading-relaxed text-ink">{cafe.about}</p>
              </Card>
            )}
          </Reveal>
        </div>
        {/* Keranjang selalu terlihat, apa pun tab yang sedang dibuka. */}
        <div className="space-y-5 lg:sticky lg:top-6">
          <CheckoutSummary lines={cart.lines} total={cart.total} onChange={cart.change} emptyBody="Ketuk menu untuk menambahkannya." />
          <PaymentNote />

          <StickyBar>
            <PrimaryButton disabled={cart.count === 0} onClick={() => setConfirming(true)}>
              <Coffee className="size-6" />
              {cart.count === 0 ? "Bayar dengan TMP" : `Bayar ${formatTMP(cart.total)}`}
            </PrimaryButton>
          </StickyBar>
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Bayar pesanan?"
        description={`Saldo kamu ${formatTMP(account.balance)}.`}
        confirmLabel="Bayar dengan TMP"
        onConfirm={confirm}
        busy={busy}
      >
        <div className="px-2">
          <InfoRow label="Merchant" value={cafe.name} />
          <InfoRow label="Jumlah item" value={cart.count} />
          <TotalRow total={cart.total} />
        </div>
      </ConfirmDialog>
    </>
  );
}
