"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/headers";
import { Card, DemoBadge, PrimaryButton, StickyBar } from "@/components/shared/ui-bits";
import { newRequestId } from "@/lib/engine";
import { formatNumber, formatRupiah, formatTMP, normalizeTmpId, parseAmount, tmpToRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDraft } from "@/stores/draft-store";
import { useLedger } from "@/stores/ledger-store";
import { useCurrentAccount } from "@/stores/session-store";

interface FormValues {
  recipient: string;
  amount: string;
  note: string;
}

/** Aturan form. Aturan yang sama dicek ulang oleh engine saat transfer dijalankan. */
function buildSchema(ctx: { selfId: string; balance: number; exists: (id: string) => boolean }) {
  return z.object({
    recipient: z
      .string()
      .min(1, "Isi TMP ID penerima.")
      .refine((v) => normalizeTmpId(v) !== ctx.selfId, "Tidak bisa mengirim ke akun sendiri.")
      .refine((v) => normalizeTmpId(v) === ctx.selfId || ctx.exists(normalizeTmpId(v)), "TMP ID tidak ditemukan."),
    amount: z
      .string()
      .min(1, "Isi jumlah TMP.")
      .refine((v) => !Number.isNaN(parseAmount(v)), "Jumlah harus angka bulat, tanpa koma.")
      .refine((v) => Number.isNaN(parseAmount(v)) || parseAmount(v) > 0, "Jumlah harus lebih dari nol.")
      .refine(
        (v) => Number.isNaN(parseAmount(v)) || parseAmount(v) <= ctx.balance,
        `Saldo tidak cukup. Saldo kamu ${formatNumber(ctx.balance)} TMP.`,
      ),
    note: z.string().max(60, "Catatan maksimal 60 karakter."),
  });
}

const inputClass =
  "h-14 w-full rounded-2xl border border-border bg-white px-4 text-lg font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-neutral-400 focus:border-brand-2 focus:ring-4 focus:ring-brand-soft aria-invalid:border-red-500";

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-bold text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm font-semibold text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="text-sm text-ink-2">{hint}</p>
      )}
    </div>
  );
}

export function SendScreen() {
  const router = useRouter();
  const account = useCurrentAccount();
  const accounts = useLedger((s) => s.accounts);
  const draft = useDraft((s) => s.transfer);
  const setDraft = useDraft((s) => s.setTransfer);
  const others = useMemo(() => accounts.filter((a) => a.id !== account.id), [accounts, account.id]);

  const schema = useMemo(
    () => buildSchema({ selfId: account.id, balance: account.balance, exists: (id) => accounts.some((a) => a.id === id) }),
    [account.id, account.balance, accounts],
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      recipient: draft?.toId ?? "",
      amount: draft ? String(draft.amount) : "",
      note: draft?.note ?? "",
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library -- watch() hanya dipakai untuk pratinjau di layar ini
  const values = watch();
  const amount = parseAmount(values.amount);
  const recipient = accounts.find((a) => a.id === normalizeTmpId(values.recipient) && a.id !== account.id);

  const onSubmit = (data: FormValues) => {
    setDraft({
      requestId: newRequestId(),
      toId: normalizeTmpId(data.recipient),
      amount: parseAmount(data.amount),
      note: data.note.trim(),
    });
    router.push("/wallet/confirm");
  };

  return (
    <>
      <PageHeader title="Kirim TMP" backHref="/wallet" />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 px-4 lg:mx-auto lg:max-w-xl">
        <Card data-animate className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm text-ink-2">Saldo tersedia</p>
            <p className="text-xl font-extrabold text-ink">{formatTMP(account.balance)}</p>
          </div>
          <DemoBadge />
        </Card>

        <div data-animate>
          <Field id="recipient" label="TMP ID penerima" error={errors.recipient?.message} hint="Contoh: TMP10002">
            <input
              id="recipient"
              autoComplete="off"
              autoCapitalize="characters"
              placeholder="TMP10002"
              aria-invalid={!!errors.recipient}
              aria-describedby={errors.recipient ? "recipient-error" : undefined}
              className={cn(inputClass, "uppercase placeholder:normal-case")}
              {...register("recipient")}
            />
          </Field>
          <div className="mt-2.5 flex flex-wrap gap-2" aria-label="Pilih cepat penerima">
            {others.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setValue("recipient", a.id, { shouldValidate: true, shouldTouch: true })}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-2",
                  recipient?.id === a.id ? "border-brand-2 bg-brand-soft text-brand" : "border-border bg-white text-ink",
                )}
              >
                <UserRound className="size-4" />
                {a.name.split(" ")[0]} · {a.id}
              </button>
            ))}
          </div>
          {recipient && (
            <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">Penerima: {recipient.name}</p>
          )}
        </div>

        <div data-animate>
          <Field
            id="amount"
            label="Jumlah TMP"
            error={errors.amount?.message}
            hint={amount > 0 ? `≈ ${formatRupiah(tmpToRupiah(amount))} (simulasi)` : "Angka bulat, minimal 1 TMP."}
          >
            <div className="relative">
              <input
                id="amount"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                aria-invalid={!!errors.amount}
                aria-describedby={errors.amount ? "amount-error" : undefined}
                className={cn(inputClass, "pr-16 text-2xl font-extrabold")}
                {...register("amount")}
              />
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 font-bold text-ink-2">TMP</span>
            </div>
          </Field>
          <div className="mt-2.5 flex gap-2">
            {[100, 500, 1000].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setValue("amount", String(n), { shouldValidate: true, shouldTouch: true })}
                className="flex-1 rounded-full bg-neutral-100 py-2 text-sm font-bold text-ink transition active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-2"
              >
                {formatNumber(n)}
              </button>
            ))}
          </div>
        </div>

        <div data-animate>
          <Field id="note" label="Catatan (opsional)" error={errors.note?.message}>
            <input
              id="note"
              autoComplete="off"
              placeholder="Misal: patungan kopi"
              aria-invalid={!!errors.note}
              className={inputClass}
              {...register("note")}
            />
          </Field>
        </div>

        <StickyBar>
          <PrimaryButton type="submit" disabled={isSubmitting}>
            Lanjut
            <ArrowRight className="size-5" />
          </PrimaryButton>
        </StickyBar>
      </form>
    </>
  );
}
