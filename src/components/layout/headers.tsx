"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, UserRound } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { useLedger } from "@/stores/ledger-store";
import { useSession } from "@/stores/session-store";
import { cn } from "@/lib/utils";
import { FlagWave } from "./flag-wave";

const iconButton =
  "relative grid size-10 place-items-center rounded-full text-white transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function HeaderActions() {
  const userId = useSession((s) => s.currentUserId);
  const unread = useLedger((s) => s.notifications.filter((n) => n.userId === userId && !n.read).length);

  return (
    <div className="flex items-center gap-1">
      <Link href="/notifications" className={iconButton} aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : "Notifikasi"}>
        <Bell className="size-6" />
        {unread > 0 && <span className="absolute top-2 right-2 size-2.5 rounded-full bg-red-400 ring-2 ring-brand" />}
      </Link>
      <Link href="/profile" className={iconButton} aria-label="Profil saya">
        <span className="grid size-9 place-items-center rounded-full bg-white text-brand">
          <UserRound className="size-5" strokeWidth={2.4} />
        </span>
      </Link>
    </div>
  );
}

/** Header halaman utama: logo, notifikasi, profil. `children` tampil di area merah. */
export function HomeHeader({
  title,
  subtitle,
  desktopTitle = "Beranda",
  tall = true,
  children,
}: {
  title?: string;
  subtitle?: string;
  /** Judul di desktop kalau `title` kosong. Di HP posisinya ditempati logo. */
  desktopTitle?: string;
  tall?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <header className={cn("relative bg-brand-gradient px-5 pt-4 lg:px-8 lg:pt-6", tall ? "pb-24" : "pb-16")}>
      <div data-animate="down" className="relative z-10 flex items-center justify-between lg:mx-auto lg:max-w-6xl">
        <div className="flex items-center gap-3">
          {/* Di desktop logo sudah ada di sidebar, jadi di sini cukup judul halaman. */}
          <BrandLogo className="lg:hidden" />
          {/* Judul dengan subjudul: di HP tampil di baris sendiri (di bawah); di desktop naik ke baris ini
              supaya tidak menimpa kain putih di foto latar. */}
          {title && (
            <span
              className={cn(
                "border-l border-white/40 pl-3 text-lg font-bold text-white lg:border-0 lg:pl-0 lg:text-2xl lg:font-extrabold",
                subtitle && "hidden lg:inline",
              )}
            >
              {title}
            </span>
          )}
          {!title && <span className="hidden text-2xl font-extrabold text-white lg:block">{desktopTitle}</span>}
        </div>
        <HeaderActions />
      </div>
      {title && subtitle && (
        <div data-animate="down" className="relative z-10 mt-3 text-white lg:hidden">
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="text-sm text-white/85">{subtitle}</p>
        </div>
      )}
      {children && <div className="relative z-10 lg:mx-auto lg:max-w-6xl">{children}</div>}
      <FlagWave />
    </header>
  );
}

/** Header halaman dalam: tombol kembali, judul di tengah, aksi opsional di kanan. */
export function PageHeader({
  title,
  subtitle,
  right,
  backHref = "/",
  sheet = true,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  /** Tujuan kalau tidak ada riwayat untuk kembali. */
  backHref?: string;
  /** Sudut membulat putih di bawah header, seperti lembar konten di desain. */
  sheet?: boolean;
}) {
  const router = useRouter();

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push(backHref);
  };

  return (
    <header className={cn("relative bg-brand-gradient px-3 pt-3", sheet ? "pb-9" : "pb-4")}>
      <div data-animate="down" className="relative z-10 grid grid-cols-[2.5rem_1fr_2.5rem] items-center">
        <button type="button" onClick={goBack} className={iconButton} aria-label="Kembali">
          <ArrowLeft className="size-6" />
        </button>
        <div className="text-center text-white">
          <h1 className="text-xl leading-tight font-extrabold">{title}</h1>
          {subtitle && <p className="text-xs text-white/85">{subtitle}</p>}
        </div>
        <div className="flex justify-end text-white">{right}</div>
      </div>
      {sheet && <div className="absolute inset-x-0 bottom-0 h-6 rounded-t-[1.75rem] bg-white" />}
    </header>
  );
}

export { iconButton as headerIconButton };
