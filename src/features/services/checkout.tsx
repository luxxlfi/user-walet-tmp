"use client";

import { useCallback, useMemo, useState } from "react";
import { Check, Info, Minus, Plus, ShoppingCart } from "lucide-react";
import { Art } from "@/components/brand/art";
import { Card, DemoBadge, EmptyState } from "@/components/shared/ui-bits";
import type { Product } from "@/data/catalog";
import { formatRupiah, formatTMP, tmpToRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CartLine } from "@/types";

/** Keranjang sederhana: jumlah per produk. Dipakai Kafe Rakyat dan Merchant. */
export function useCart(products: Product[]) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const change = useCallback((id: string, delta: number) => {
    setQuantities((q) => {
      const next = Math.min(99, Math.max(0, (q[id] ?? 0) + delta));
      const { [id]: _removed, ...rest } = q;
      void _removed;
      return next === 0 ? rest : { ...rest, [id]: next };
    });
  }, []);

  const clear = useCallback(() => setQuantities({}), []);

  const lines: CartLine[] = useMemo(
    () => products.filter((p) => quantities[p.id]).map((p) => ({ id: p.id, name: p.name, price: p.price, qty: quantities[p.id] })),
    [products, quantities],
  );
  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const count = lines.reduce((sum, l) => sum + l.qty, 0);

  return { quantities, lines, total, count, change, clear };
}

export function ProductCard({ product, qty, onAdd }: { product: Product; qty: number; onAdd: () => void }) {
  const selected = qty > 0;
  return (
    <button
      type="button"
      onClick={onAdd}
      aria-label={`Tambah ${product.name}, ${formatTMP(product.price)}${selected ? `. Di keranjang: ${qty}` : ""}`}
      className={cn(
        "relative flex flex-col items-center rounded-2xl border bg-white p-1.5 pb-2 text-center shadow-soft transition active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-2",
        selected ? "border-2 border-brand-2" : "border-neutral-100",
      )}
    >
      {selected && (
        <span className="absolute top-1 right-1 z-10 grid h-5 min-w-5 place-items-center rounded-full bg-brand-2 px-1 text-[11px] font-bold text-white">
          {qty > 1 ? qty : <Check className="size-3" strokeWidth={3.5} />}
        </span>
      )}
      <Art name={product.art} className="aspect-square w-full rounded-xl" />
      <span className="mt-1.5 text-xs leading-tight font-bold text-ink">{product.name}</span>
      {product.note && <span className="text-[10px] leading-tight text-ink-2">{product.note}</span>}
      <span className="mt-auto pt-1 text-sm font-extrabold text-brand-2">{formatTMP(product.price)}</span>
    </button>
  );
}

export function Stepper({ qty, onChange, label }: { qty: number; onChange: (delta: number) => void; label: string }) {
  const button =
    "grid size-8 place-items-center rounded-full bg-brand-soft text-brand transition active:scale-90 focus-visible:outline-2 focus-visible:outline-brand-2";
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" className={button} onClick={() => onChange(-1)} aria-label={`Kurangi ${label}`}>
        <Minus className="size-4" />
      </button>
      <span className="w-6 text-center font-extrabold text-ink" aria-live="polite">
        {qty}
      </span>
      <button type="button" className={button} onClick={() => onChange(1)} aria-label={`Tambah ${label}`}>
        <Plus className="size-4" />
      </button>
    </span>
  );
}

/** Rincian pesanan + total. Sama untuk semua layanan yang punya keranjang. */
export function CheckoutSummary({
  lines,
  total,
  onChange,
  emptyBody,
}: {
  lines: CartLine[];
  total: number;
  onChange: (id: string, delta: number) => void;
  emptyBody: string;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-ink">Detail Transaksi</h2>
        <DemoBadge />
      </div>
      {lines.length === 0 ? (
        <EmptyState Icon={ShoppingCart} title="Keranjang kosong" body={emptyBody} />
      ) : (
        <Card className="px-4 py-1">
          <ul className="divide-y divide-neutral-100">
            {lines.map((line) => (
              <li key={line.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink">{line.name}</p>
                  <p className="text-sm text-ink-2">
                    {formatTMP(line.price)} × {line.qty}
                  </p>
                </div>
                <Stepper qty={line.qty} onChange={(d) => onChange(line.id, d)} label={line.name} />
                <span className="w-20 text-right font-extrabold text-ink">{formatTMP(line.price * line.qty)}</span>
              </li>
            ))}
          </ul>
          <TotalRow total={total} />
        </Card>
      )}
    </section>
  );
}

export function TotalRow({ total, label = "Total Pembayaran" }: { total: number; label?: string }) {
  return (
    <div className="-mx-2 mb-2 flex items-center justify-between rounded-xl bg-brand-pink px-3 py-3">
      <span className="font-bold text-ink">{label}</span>
      <span className="text-right">
        <span className="block text-2xl font-extrabold text-brand-2">{formatTMP(total)}</span>
        <span className="block text-sm text-ink-2">≈ {formatRupiah(tmpToRupiah(total))}</span>
      </span>
    </div>
  );
}

export function PaymentNote() {
  return (
    <p className="flex items-center gap-3 rounded-2xl bg-neutral-100 px-4 py-3 text-sm text-ink">
      <Info className="size-5 shrink-0" />
      Pembayaran menggunakan Token Merah Putih (TMP) melalui SuperApp. Simulasi, tanpa nilai uang sungguhan.
    </p>
  );
}
