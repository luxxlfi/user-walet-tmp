"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarDays, ChevronRight, Coins, Info, Layers, Star, Ticket, TrendingUp, type LucideIcon } from "lucide-react";
import { TmpCoin } from "@/components/brand/logo";
import { HomeHeader } from "@/components/layout/headers";
import { Wipe } from "@/components/shared/motion";
import { Card, DemoNotice, PillTabs, SectionTitle } from "@/components/shared/ui-bits";
import { CountUp, WithdrawalCard } from "@/features/wallet/wallet-card";
import { priceSeries, type Period } from "@/data/price-history";
import { TMP_PRICE_IDR, WITHDRAWAL_DATE_LABEL } from "@/lib/constants";
import { formatNumber, formatPercent, formatRupiah, formatRupiahShort, formatTMP, tmpToRupiah } from "@/lib/format";
import { useLedger } from "@/stores/ledger-store";
import { useCurrentAccount } from "@/stores/session-store";

const periodTabs = (Object.keys(priceSeries) as Period[]).map((value) => ({ value, label: priceSeries[value].label }));

function PriceChart({ period }: { period: Period }) {
  const series = priceSeries[period];
  const prices = series.points.map((p) => p.price);
  const high = Math.max(...prices);
  const low = Math.min(...prices);
  const pad = (high - low) * 0.15;

  return (
    <>
      <Wipe
        watch={period}
        className="h-44 lg:h-72"
        role="img"
        aria-label={`Grafik harga TMP ${series.label}, dari ${formatRupiah(low)} sampai ${formatRupiah(high)}. Data simulasi.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series.points} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
            <defs>
              <linearGradient id="price-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#16A34A" stopOpacity={0.45} />
                <stop offset="1" stopColor="#16A34A" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <XAxis dataKey="label" hide />
            <YAxis hide domain={[low - pad, high + pad]} />
            <Tooltip
              cursor={{ stroke: "#16A34A", strokeDasharray: "4 4" }}
              formatter={(value) => [formatRupiah(Number(value)), "Harga"]}
              contentStyle={{ borderRadius: 12, border: "1px solid #E5E7EB", fontSize: 13 }}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke="#16A34A"
              strokeWidth={2.5}
              fill="url(#price-fill)"
              isAnimationActive={false}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Wipe>
      <dl className="grid grid-cols-3 gap-2 text-sm">
        {[
          ["Tertinggi", formatRupiah(high)],
          ["Terendah", formatRupiah(low)],
          [`Volume (${series.label})`, `${formatNumber(series.volume)} TMP`],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-ink-2">{label}</dt>
            <dd className="font-extrabold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

const composition = [
  { name: "TMP (Token Merah Putih)", value: 85.4, color: "#D71920" },
  { name: "Poin Reward", value: 10.2, color: "#F98A93" },
  { name: "Voucher & Benefit", value: 4.4, color: "#FBC5CA" },
];

function Composition({ total }: { total: number }) {
  return (
    <Card data-animate className="p-4">
      <SectionTitle Icon={Layers}>Komposisi Aset Digital Saya</SectionTitle>
      <div className="mt-2 flex items-center gap-4">
        <div
          className="relative size-32 shrink-0"
          role="img"
          aria-label="Diagram donat komposisi aset. Rinciannya ada di daftar di sebelahnya."
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={composition}
                dataKey="value"
                innerRadius="68%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                stroke="#fff"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {composition.map((c) => (
                  <Cell key={c.name} fill={c.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs text-ink-2">Total Aset</span>
            <span className="text-sm font-extrabold text-ink">{formatRupiahShort(total)}</span>
          </div>
        </div>
        <ul className="min-w-0 flex-1 divide-y divide-neutral-100 text-sm">
          {composition.map((c) => (
            <li key={c.name} className="flex items-center gap-2 py-2">
              <span className="size-3.5 shrink-0 rounded" style={{ background: c.color }} />
              <span className="min-w-0 flex-1 leading-tight text-ink">{c.name}</span>
              <span className="font-bold text-ink">{c.value.toLocaleString("id-ID")}%</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

function StatTile({ href, Icon, label, value }: { href: string; Icon: LucideIcon; label: string; value: string }) {
  return (
    <Link
      href={href}
      data-animate
      className="flex flex-col gap-1 rounded-2xl border border-brand-soft bg-white p-3 shadow-soft transition active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-2"
    >
      <span className="flex items-center justify-between text-brand-2">
        <Icon className="size-6" />
        <ChevronRight className="size-4" />
      </span>
      <span className="text-xs text-ink-2">{label}</span>
      <span className="text-sm leading-tight font-extrabold text-ink">{value}</span>
    </Link>
  );
}

export function AssetsScreen() {
  const account = useCurrentAccount();
  const [period, setPeriod] = useState<Period>("24h");
  const vouchers = useLedger((s) => s.vouchers);
  const voucherCount = useMemo(() => vouchers.filter((v) => v.ownerId === account.id).length, [vouchers, account.id]);
  const series = priceSeries[period];
  const value = tmpToRupiah(account.balance);

  return (
    <>
      <HomeHeader title="Aset Saya" tall={false} />
      {/* HP: satu kolom, urutan diatur lewat order-*. Laptop: dua kolom mandiri supaya tidak ada celah kosong. */}
      <div className="-mt-12 flex flex-col gap-5 px-4 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-2 lg:items-start lg:gap-6 lg:px-8">
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <Card data-animate className="relative z-10 order-1 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-ink-2">Total Aset TMP</p>
                <p className="text-[1.7rem] leading-tight font-extrabold text-ink">
                  <CountUp value={value} format={formatRupiah} />
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-sm font-bold text-success">
                  <TrendingUp className="size-4" />
                  {formatPercent(series.change)} <span className="font-medium text-ink-2">({series.changeLabel})</span>
                </p>
              </div>
              <TmpCoin className="size-14" />
            </div>
            <dl className="mt-3 grid grid-cols-2 divide-x divide-neutral-200 rounded-xl border border-neutral-200">
              <div className="px-3 py-2">
                <dt className="text-xs text-ink-2">Jumlah Token</dt>
                <dd className="font-extrabold text-ink">{formatTMP(account.balance)}</dd>
              </div>
              <div className="px-3 py-2">
                <dt className="text-xs text-ink-2">Harga 1 TMP</dt>
                <dd className="font-extrabold text-ink">{formatRupiah(TMP_PRICE_IDR)}</dd>
              </div>
            </dl>
          </Card>

          <div className="order-3">
            <Composition total={value} />
          </div>

          <div className="order-4 grid grid-cols-3 gap-2.5">
            <StatTile href="/wallet" Icon={Coins} label="Saldo TMP" value={formatTMP(account.balance)} />
            <StatTile href="/services/rewards" Icon={Star} label="Poin Saya" value={`${formatNumber(account.points)} Poin`} />
            <StatTile href="/services/vouchers?tab=saya" Icon={Ticket} label="Voucher Saya" value={`${voucherCount} Voucher`} />
          </div>
          <p className="order-6 flex items-center gap-2 px-1 text-sm text-ink-2">
            <CalendarDays className="size-4 text-brand-2" />
            Estimasi pencairan: {WITHDRAWAL_DATE_LABEL}
          </p>
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <Card data-animate className="relative z-10 order-2 space-y-3 p-4">
            <SectionTitle Icon={TrendingUp}>Perkembangan Nilai TMP</SectionTitle>
            <PillTabs tabs={periodTabs} value={period} onChange={setPeriod} label="Periode grafik" />
            <PriceChart period={period} />
            <p className="flex items-center gap-1.5 text-xs text-ink-2">
              <Info className="size-3.5" />
              Data historis simulasi, bukan harga pasar.
            </p>
          </Card>

          <div data-animate className="order-5">
            <WithdrawalCard />
          </div>
        </div>
        <DemoNotice className="order-7 lg:col-span-2" />
      </div>
    </>
  );
}
