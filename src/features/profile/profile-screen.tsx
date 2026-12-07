"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  BadgeCheck,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  Clock,
  Crown,
  Info,
  Link2,
  LogOut,
  Play,
  RotateCcw,
  Settings,
  ShieldCheck,
  Star,
  Tv,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { SmartImage } from "@/components/brand/art";
import { SuperAppMark } from "@/components/brand/logo";
import { HomeHeader } from "@/components/layout/headers";
import { ConfirmDialog, InfoDialog } from "@/components/shared/confirm-dialog";
import { DemoNotice, SoftButton } from "@/components/shared/ui-bits";
import { AccountSwitcher } from "@/features/wallet/account-switcher";
import { WalletCard, WithdrawalCard } from "@/features/wallet/wallet-card";
import { DEFAULT_USER_ID, DISCLOSURE } from "@/lib/constants";
import { useCurrentAccount } from "@/stores/session-store";
import { resetDemoData } from "@/stores/use-stores-ready";

type Dialog = "help" | "about" | "switch" | "reset" | null;

const faqs = [
  ["Apakah saldo ini asli?", "Tidak. Semua saldo dan transaksi hanya simulasi yang tersimpan di browser ini."],
  ["Bagaimana cara mencoba transfer?", "Buka Dompet, pilih Kirim, lalu masukkan TMP ID akun demo lain, misalnya TMP10002."],
  ["Bagaimana melihat sisi penerima?", "Pakai Ganti Akun Demo di halaman Profil, atau tombol di detail transaksi."],
  ["Bagaimana mengulang demo dari awal?", "Pakai Reset Data Demo di halaman Profil atau Pengaturan."],
];

function MenuRow({
  Icon,
  title,
  body,
  href,
  onClick,
  badge,
}: {
  Icon: LucideIcon;
  title: string;
  body: string;
  href?: string;
  onClick?: () => void;
  badge?: React.ReactNode;
}) {
  const className =
    "flex w-full items-center gap-4 py-3.5 text-left transition active:opacity-70 focus-visible:outline-2 focus-visible:outline-brand-2";
  const content = (
    <>
      <Icon className="size-7 shrink-0 text-ink" strokeWidth={1.7} />
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-ink">{title}</span>
        <span className="block text-sm text-ink-2">{body}</span>
      </span>
      {badge}
      <ChevronRight className="size-5 shrink-0 text-ink" />
    </>
  );
  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
}

export function ProfileScreen() {
  const account = useCurrentAccount();
  const [dialog, setDialog] = useState<Dialog>(null);
  const close = (open: boolean) => !open && setDialog(null);

  const reset = () => {
    resetDemoData();
    setDialog(null);
    toast.success("Data demo dikembalikan ke kondisi awal");
  };

  return (
    <>
      <HomeHeader title="Profil Saya" subtitle="Akun, aset, dan pengaturan TMP Anda" />
      <div className="-mt-20 space-y-5 px-4 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-2 lg:items-start lg:gap-8 lg:space-y-0 lg:px-8">
        <div className="relative z-10 space-y-5">
          <section data-animate aria-label="Akun" className="relative z-10 rounded-3xl bg-white p-3 shadow-soft ring-1 ring-brand-soft">
            <div className="flex items-center gap-4">
              <SmartImage
                src={account.id === DEFAULT_USER_ID ? "/images/avatar.jpg" : `/images/avatar-${account.id.toLowerCase()}.jpg`}
                alt=""
                className="size-24 shrink-0 rounded-2xl"
                fallback={
                  <span className="absolute inset-0 grid place-items-center bg-brand-soft text-brand-2">
                    <UserRound className="size-12" strokeWidth={1.5} />
                  </span>
                }
              />
              <div className="min-w-0 flex-1">
                <p className="text-xl leading-tight font-extrabold text-ink">
                  {account.name} <BadgeCheck className="inline size-5 fill-brand-2 text-white" aria-label="Terverifikasi" />
                </p>
                <p className="mt-0.5 text-ink-2">ID TMP: {account.id}</p>
                <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-amber-200 to-amber-300 px-3 py-1 text-sm font-bold text-amber-900">
                  <Crown className="size-4 fill-amber-600 text-amber-600" />
                  {account.membership}
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-neutral-50 p-2.5">
              <SuperAppMark className="size-12" />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-ink">
                  TV Sulut Sejahtera <BadgeCheck className="inline size-4 fill-brand-2 text-white" aria-hidden />
                </p>
                <p className="text-sm text-ink-2">Jaringan TV Rakyat</p>
              </div>
              <Link
                href="/services/tv"
                className="flex items-center gap-1.5 rounded-full border border-brand-soft bg-white px-3 py-1.5 text-sm font-bold text-brand-2 focus-visible:outline-2 focus-visible:outline-brand-2"
              >
                <Play className="size-3.5 fill-current" />
                Lihat Kanal
              </Link>
            </div>
          </section>

          <div data-animate className="space-y-3">
            <WalletCard />
            <WithdrawalCard />
          </div>
        </div>
        <nav
          data-animate
          aria-label="Menu profil"
          className="relative z-10 lg:row-span-2 divide-y divide-neutral-100 rounded-3xl bg-white px-4 py-1 shadow-soft ring-1 ring-neutral-100"
        >
          <MenuRow Icon={ShieldCheck} title="Akun & Keamanan" body="Kata sandi, verifikasi, dan keamanan akun" href="/settings#akun" />
          <MenuRow
            Icon={Link2}
            title="Terhubung ke SuperApp"
            body="Integrasi akun TMP dengan SuperApp Rakyat"
            href="/services"
            badge={
              <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
                <CircleCheck className="size-4 fill-emerald-600 text-white" />
                Terhubung
              </span>
            }
          />
          <MenuRow Icon={Tv} title="TV Sulut Sejahtera" body="Kelola kanal, konten, dan reward tayangan" href="/services/tv" />
          <MenuRow Icon={Star} title="Reward & Poin" body="Lihat dan kelola poin Anda" href="/services/rewards" />
          <MenuRow Icon={Clock} title="Riwayat Aktivitas" body="Transaksi, reward, dan penggunaan TMP" href="/activities" />
          <MenuRow Icon={Settings} title="Pengaturan Aplikasi" body="Notifikasi, bahasa, dan preferensi lainnya" href="/settings" />
          <MenuRow Icon={CircleHelp} title="Pusat Bantuan" body="FAQ, panduan, dan layanan dukungan" onClick={() => setDialog("help")} />
          <MenuRow Icon={Info} title="Tentang TMP" body="Versi aplikasi dan keterangan prototype" onClick={() => setDialog("about")} />
        </nav>

        <div className="space-y-5">
          <section
            data-animate
            aria-label="Alat demo"
            className="space-y-2 rounded-3xl border border-dashed border-amber-300 bg-amber-50 p-3"
          >
            <p className="px-1 text-sm font-bold text-amber-900">Alat presentasi</p>
            <SoftButton className="bg-white" onClick={() => setDialog("switch")}>
              <Users className="size-5" />
              Ganti Akun Demo
            </SoftButton>
            <SoftButton className="bg-white" onClick={() => setDialog("reset")}>
              <RotateCcw className="size-5" />
              Reset Data Demo
            </SoftButton>
          </section>

          <SoftButton data-animate onClick={() => setDialog("switch")}>
            <LogOut className="size-5" />
            Keluar
          </SoftButton>
        </div>
        <DemoNotice className="lg:col-span-2" />
      </div>

      <AccountSwitcher open={dialog === "switch"} onOpenChange={close} />

      <ConfirmDialog
        open={dialog === "reset"}
        onOpenChange={close}
        title="Reset data demo?"
        description="Saldo, riwayat, voucher, dan pengaturan semua akun kembali ke kondisi awal."
        confirmLabel="Ya, Reset"
        onConfirm={reset}
      />

      <InfoDialog
        open={dialog === "help"}
        onOpenChange={close}
        title="Pusat Bantuan"
        description="Pertanyaan yang sering muncul saat demo."
      >
        <dl className="space-y-3 text-sm">
          {faqs.map(([q, a]) => (
            <div key={q}>
              <dt className="font-bold text-ink">{q}</dt>
              <dd className="text-ink-2">{a}</dd>
            </div>
          ))}
        </dl>
      </InfoDialog>

      <InfoDialog open={dialog === "about"} onOpenChange={close} title="Tentang TMP" description="TMP Wallet Prototype v1.0">
        <p className="text-sm leading-relaxed text-ink-2">
          Dompet digital untuk ekosistem Token Merah Putih, dibuat sebagai prototype untuk demonstrasi.
        </p>
        <p className="rounded-xl bg-neutral-100 p-3 text-xs leading-relaxed text-ink-2">{DISCLOSURE}</p>
      </InfoDialog>
    </>
  );
}
