"use client";

import Link from "next/link";
import {
  ChevronRight,
  Coffee,
  Gamepad2,
  GraduationCap,
  HeartHandshake,
  Music2,
  ShoppingBag,
  Ticket,
  Tv,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Art } from "@/components/brand/art";
import { SuperAppMark } from "@/components/brand/logo";
import { FlagWave } from "@/components/layout/flag-wave";
import { DemoNotice, SectionTitle } from "@/components/shared/ui-bits";

const tileClass = "group flex flex-col items-center gap-1 rounded-2xl text-center focus-visible:outline-2 focus-visible:outline-brand-2";

const services: { href: string; label: string; note: string; Icon: LucideIcon }[] = [
  { href: "/wallet", label: "TMP Wallet", note: "Aset & Reward", Icon: Wallet },
  { href: "/services/tv", label: "TV Rakyat", note: "Jaringan TV Daerah", Icon: Tv },
  { href: "/services/cafe", label: "Kafe Rakyat", note: "F&B & UMKM", Icon: Coffee },
  { href: "/services/events", label: "Event & Konser", note: "Hiburan Nasional", Icon: Music2 },
  { href: "/services/vouchers", label: "Voucher", note: "Dufan & Ancol", Icon: Ticket },
  { href: "/services/merchant", label: "Belanja", note: "Official Store", Icon: ShoppingBag },
  { href: "/services/rewards", label: "Game & Poin", note: "Main & Dapatkan TMP", Icon: Gamepad2 },
];

const upcoming: { label: string; note: string; Icon: LucideIcon }[] = [
  { label: "Pelatihan & Kelas", note: "Segera hadir", Icon: GraduationCap },
  { label: "Program Sosial", note: "Segera hadir", Icon: HeartHandshake },
];

function Tile({ Icon, label, note }: { Icon: LucideIcon; label: string; note: string }) {
  return (
    <>
      <span className="grid size-14 place-items-center rounded-2xl border border-brand-soft bg-gradient-to-b from-white to-brand-pink text-brand-2 shadow-soft transition group-active:scale-95">
        <Icon className="size-7" strokeWidth={1.9} />
      </span>
      <span className="text-xs leading-tight font-bold text-ink">{label}</span>
      <span className="text-[10px] leading-tight text-ink-2">{note}</span>
    </>
  );
}

export function ServicesScreen() {
  return (
    <>
      <header className="relative bg-brand-gradient px-5 pt-5 pb-20 lg:px-8">
        <div data-animate="down" className="relative z-10 flex items-center gap-3 text-white lg:mx-auto lg:max-w-6xl">
          <SuperAppMark className="size-14" />
          <div>
            <h1 className="text-2xl font-extrabold">SuperApp</h1>
            <p className="text-sm text-white/90">Ekosistem Digital Rakyat</p>
          </div>
        </div>
        <FlagWave />
      </header>

      <div className="-mt-12 space-y-5 px-4 lg:mx-auto lg:max-w-6xl lg:px-8">
        <div
          data-animate
          className="relative z-10 overflow-hidden rounded-2xl bg-brand-gradient p-5 text-white shadow-soft ring-4 ring-white/70 lg:p-10"
        >
          <Art name="superapp" className="absolute inset-y-0 right-0 w-2/5 opacity-40" showLabel={false} />
          <p className="relative max-w-[60%] text-2xl leading-tight font-extrabold">Satu Akun, Banyak Manfaat untuk Rakyat</p>
        </div>

        <section className="space-y-3">
          <SectionTitle>Layanan Terintegrasi</SectionTitle>
          <div className="grid grid-cols-4 gap-x-2 gap-y-4 lg:grid-cols-9">
            {services.map((s) => (
              <Link key={s.href} href={s.href} data-animate className={tileClass}>
                <Tile {...s} />
              </Link>
            ))}
            {upcoming.map((s) => (
              <button key={s.label} type="button" data-animate onClick={() => toast.info(`${s.label} segera hadir`)} className={tileClass}>
                <Tile {...s} />
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <SectionTitle>Program Unggulan</SectionTitle>
          <Link
            href="/services/events"
            data-animate
            className="flex items-center gap-3 rounded-2xl border border-neutral-100 bg-white p-2.5 shadow-soft focus-visible:outline-2 focus-visible:outline-brand-2"
          >
            <Art name="concert" className="h-20 w-28 shrink-0 rounded-xl" />
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-ink">Konser Sheila On Seven</span>
              <span className="block text-sm text-ink-2">Dapatkan tiket dengan TMP atau tukar poin Anda!</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-brand-2" />
          </Link>
        </section>
        <DemoNotice />
      </div>
    </>
  );
}
