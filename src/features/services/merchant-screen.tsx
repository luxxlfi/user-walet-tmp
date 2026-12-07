"use client";

import { useState } from "react";
import { ShoppingBag, Store } from "lucide-react";
import { PageHeader } from "@/components/layout/headers";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { InfoRow, PrimaryButton, StickyBar } from "@/components/shared/ui-bits";
import { merchants, type Merchant } from "@/data/catalog";
import { usePay } from "@/hooks/use-pay";
import { formatTMP } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useLedger } from "@/stores/ledger-store";
import { useCurrentAccount } from "@/stores/session-store";
import { CheckoutSummary, PaymentNote, ProductCard, TotalRow, useCart } from "./checkout";

/** Katalog + keranjang satu merchant. `key` di pemanggil mengosongkan keranjang saat merchant berganti. */
function MerchantShop({ merchant }: { merchant: Merchant }) {
  const account = useCurrentAccount();
  const purchase = useLedger((s) => s.purchaseProduct);
  const cart = useCart(merchant.products);
  const { pay, busy } = usePay();
  const [confirming, setConfirming] = useState(false);

  const confirm = () =>
    pay((requestId) => purchase({ requestId, userId: account.id, merchant: merchant.name, lines: cart.lines, art: "merchant" }), {
      success: "Pembayaran berhasil",
      onDone: (r) => {
        setConfirming(false);
        if (r.ok) cart.clear();
      },
    });

  return (
    <div className="space-y-5 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {merchant.products.map((p) => (
          <ProductCard key={p.id} product={p} qty={cart.quantities[p.id] ?? 0} onAdd={() => cart.change(p.id, 1)} />
        ))}
      </div>
      <div className="space-y-5 lg:sticky lg:top-6">
        <CheckoutSummary
          lines={cart.lines}
          total={cart.total}
          onChange={cart.change}
          emptyBody="Ketuk produk untuk menambahkannya ke keranjang."
        />
        <PaymentNote />

        <StickyBar>
          <PrimaryButton disabled={cart.count === 0} onClick={() => setConfirming(true)}>
            <ShoppingBag className="size-6" />
            {cart.count === 0 ? "Bayar dengan TMP" : `Bayar ${formatTMP(cart.total)}`}
          </PrimaryButton>
        </StickyBar>
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Bayar belanjaan?"
        description={`Saldo kamu ${formatTMP(account.balance)}.`}
        confirmLabel="Bayar dengan TMP"
        onConfirm={confirm}
        busy={busy}
      >
        <div className="px-2">
          <InfoRow label="Merchant" value={merchant.name} />
          <InfoRow label="Jumlah item" value={cart.count} />
          <TotalRow total={cart.total} />
        </div>
      </ConfirmDialog>
    </div>
  );
}

export function MerchantScreen() {
  const [merchantId, setMerchantId] = useState(merchants[0].id);
  const merchant = merchants.find((m) => m.id === merchantId) ?? merchants[0];

  return (
    <>
      <PageHeader title="Belanja & Merchant" />
      <div className="space-y-5 px-4 lg:mx-auto lg:max-w-6xl lg:px-8">
        <div role="tablist" aria-label="Pilih merchant" className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
          {merchants.map((m) => {
            const active = m.id === merchantId;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMerchantId(m.id)}
                className={cn(
                  "flex w-40 shrink-0 flex-col gap-1 rounded-2xl border-2 p-3 text-left shadow-soft transition focus-visible:outline-2 focus-visible:outline-brand-2",
                  active ? "border-brand-2 bg-brand-pink" : "border-neutral-100 bg-white",
                )}
              >
                <Store className={cn("size-7", active ? "text-brand-2" : "text-ink-2")} />
                <span className="leading-tight font-bold text-ink">{m.name}</span>
                <span className="text-xs text-ink-2">{m.category}</span>
              </button>
            );
          })}
        </div>
        <MerchantShop key={merchant.id} merchant={merchant} />
      </div>
    </>
  );
}
