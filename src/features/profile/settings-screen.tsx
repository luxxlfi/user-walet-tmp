"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/layout/headers";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Card, DemoBadge, DemoNotice, InfoRow, SoftButton } from "@/components/shared/ui-bits";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useCurrentAccount } from "@/stores/session-store";
import { useSettings } from "@/stores/settings-store";
import { resetDemoData } from "@/stores/use-stores-ready";

function ToggleRow({ title, body, checked, onChange }: { title: string; body: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-center gap-4 py-3.5">
      <label htmlFor={id} className="min-w-0 flex-1">
        <span className="block font-bold text-ink">{title}</span>
        <span className="block text-sm text-ink-2">{body}</span>
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} className="scale-125 data-[state=checked]:bg-brand-2" />
    </div>
  );
}

export function SettingsScreen() {
  const account = useCurrentAccount();
  const settings = useSettings();
  const [resetting, setResetting] = useState(false);

  const reset = () => {
    resetDemoData();
    setResetting(false);
    toast.success("Data demo dikembalikan ke kondisi awal");
  };

  return (
    <>
      <PageHeader title="Pengaturan" backHref="/profile" />
      <div className="space-y-5 px-4 lg:mx-auto lg:max-w-xl">
        <section className="space-y-2">
          <h2 className="px-1 text-sm font-bold tracking-wide text-ink-2 uppercase">Preferensi</h2>
          <Card data-animate className="divide-y divide-neutral-100 px-4">
            <ToggleRow
              title="Notifikasi"
              body="Tampilkan tanda di lonceng saat ada kabar baru"
              checked={settings.notifications}
              onChange={(v) => settings.update({ notifications: v })}
            />
            <ToggleRow
              title="Sembunyikan saldo"
              body="Saldo dan nilai aset ditutup di semua kartu"
              checked={settings.hideBalance}
              onChange={(v) => settings.update({ hideBalance: v })}
            />
            <ToggleRow
              title="Animasi"
              body="Transisi halaman dan angka yang berhitung"
              checked={settings.animations}
              onChange={(v) => settings.update({ animations: v })}
            />
            <div className="flex items-center gap-4 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="font-bold text-ink">Bahasa</p>
                <p className="text-sm text-ink-2">Prototype ini hanya tersedia dalam Bahasa Indonesia</p>
              </div>
              <div role="radiogroup" aria-label="Bahasa" className="flex rounded-full bg-neutral-100 p-1">
                {(["id", "en"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    role="radio"
                    aria-checked={settings.language === lang}
                    onClick={() => {
                      if (lang === "en") {
                        toast.info("Bahasa Inggris belum tersedia di prototype");
                        return;
                      }
                      settings.update({ language: lang });
                    }}
                    className={cn(
                      "rounded-full px-3 py-1 text-sm font-bold uppercase focus-visible:outline-2 focus-visible:outline-brand-2",
                      settings.language === lang ? "bg-white text-brand-2 shadow" : "text-ink-2",
                    )}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </section>

        <section id="akun" className="scroll-mt-4 space-y-2">
          <h2 className="px-1 text-sm font-bold tracking-wide text-ink-2 uppercase">Akun & Keamanan</h2>
          <Card data-animate className="divide-y divide-neutral-100 px-4 py-1">
            <InfoRow label="Nama" value={account.name} />
            <InfoRow label="Email" value={account.email} />
            <InfoRow label="TMP ID" value={account.id} />
            <InfoRow label="Keanggotaan" value={account.membership} />
            <InfoRow label="Login" value="Belum tersedia di versi ini" />
            <InfoRow label="Jenis akun" value={<DemoBadge />} />
          </Card>
        </section>

        <section className="space-y-2">
          <h2 className="px-1 text-sm font-bold tracking-wide text-ink-2 uppercase">Data demo</h2>
          <SoftButton data-animate onClick={() => setResetting(true)}>
            <RotateCcw className="size-5" />
            Reset Data Demo
          </SoftButton>
        </section>
        <DemoNotice />
      </div>

      <ConfirmDialog
        open={resetting}
        onOpenChange={setResetting}
        title="Reset data demo?"
        description="Saldo, riwayat, voucher, dan pengaturan semua akun kembali ke kondisi awal."
        confirmLabel="Ya, Reset"
        onConfirm={reset}
      />
    </>
  );
}
