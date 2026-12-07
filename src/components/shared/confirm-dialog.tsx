"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DemoBadge, PrimaryButton, SoftButton } from "./ui-bits";

/** Dialog konfirmasi sebelum aksi yang mengubah saldo. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  busy = false,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel: string;
  onConfirm: () => void;
  busy?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-3xl sm:max-w-sm">
        <DialogHeader>
          <DemoBadge className="self-center sm:self-start" />
          <DialogTitle className="text-xl font-extrabold">{title}</DialogTitle>
          <DialogDescription>{description ?? "Periksa lagi sebelum melanjutkan."}</DialogDescription>
        </DialogHeader>
        {children}
        <div className="grid gap-2">
          <PrimaryButton onClick={onConfirm} disabled={busy}>
            {busy ? "Memproses…" : confirmLabel}
          </PrimaryButton>
          <SoftButton onClick={() => onOpenChange(false)} disabled={busy}>
            Batal
          </SoftButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Dialog informasi sederhana: satu judul, isi bebas, satu tombol tutup. */
export function InfoDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] max-w-[calc(100%-2rem)] overflow-y-auto rounded-3xl sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{title}</DialogTitle>
          <DialogDescription>{description ?? "Informasi"}</DialogDescription>
        </DialogHeader>
        {children}
        <SoftButton onClick={() => onOpenChange(false)}>Tutup</SoftButton>
      </DialogContent>
    </Dialog>
  );
}
