"use client";

import { toast } from "sonner";
import { Check, UserRound } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatTMP } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useLedger } from "@/stores/ledger-store";
import { useSession } from "@/stores/session-store";

/** Pindah akun demo tanpa login. Dipakai presenter untuk memperlihatkan sisi penerima. */
export function AccountSwitcher({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const accounts = useLedger((s) => s.accounts);
  const currentId = useSession((s) => s.currentUserId);
  const switchUser = useSession((s) => s.switchUser);

  const choose = (id: string, name: string) => {
    onOpenChange(false);
    if (id === currentId) return;
    switchUser(id);
    toast.success(`Sekarang sebagai ${name}`, { description: id });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-3xl sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">Ganti Akun Demo</DialogTitle>
          <DialogDescription>Semua akun berbagi data di browser ini, jadi transfer langsung terlihat di kedua sisi.</DialogDescription>
        </DialogHeader>
        <ul className="space-y-2">
          {accounts.map((a) => {
            const active = a.id === currentId;
            return (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => choose(a.id, a.name)}
                  aria-pressed={active}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-brand-2",
                    active ? "border-brand-2 bg-brand-pink" : "border-border bg-white",
                  )}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-2">
                    <UserRound className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-ink">{a.name}</span>
                    <span className="block text-sm text-ink-2">
                      {a.id} · {formatTMP(a.balance)}
                    </span>
                  </span>
                  {active && <Check className="size-5 shrink-0 text-brand-2" />}
                </button>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
