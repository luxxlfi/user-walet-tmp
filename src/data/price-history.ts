import { TMP_PRICE_IDR } from "@/lib/constants";

export type Period = "24h" | "7d" | "30d" | "1y";

export interface PricePoint {
  label: string;
  price: number;
}

export interface PriceSeries {
  period: Period;
  label: string;
  changeLabel: string;
  change: number;
  volume: number;
  points: PricePoint[];
}

/** Generator acak dengan seed tetap, supaya grafik sama di setiap render. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function build(count: number, change: number, noise: number, seed: number, labelOf: (i: number) => string): PricePoint[] {
  const rand = seeded(seed);
  const start = TMP_PRICE_IDR / (1 + change / 100);
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const trend = start + (TMP_PRICE_IDR - start) * (t * t * 0.4 + t * 0.6);
    const wobble = i === count - 1 ? 0 : (rand() - 0.5) * 2 * noise * TMP_PRICE_IDR * (1 - t * 0.5);
    return { label: labelOf(i), price: Math.round((trend + wobble) / 50) * 50 };
  });
}

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** Data historis simulasi. Bukan harga pasar. */
export const priceSeries: Record<Period, PriceSeries> = {
  "24h": {
    period: "24h",
    label: "24 Jam",
    changeLabel: "24 Jam",
    change: 2.34,
    volume: 9_750_000,
    points: build(25, 2.34, 0.006, 11, (i) => `${String(i % 24).padStart(2, "0")}:00`),
  },
  "7d": {
    period: "7d",
    label: "7 Hari",
    changeLabel: "7 Hari",
    change: 5.12,
    volume: 61_200_000,
    points: build(7, 5.12, 0.012, 23, (i) => DAYS[i]),
  },
  "30d": {
    period: "30d",
    label: "30 Hari",
    changeLabel: "30 Hari",
    change: 11.8,
    volume: 248_500_000,
    points: build(30, 11.8, 0.018, 37, (i) => `${i + 1}`),
  },
  "1y": {
    period: "1y",
    label: "1 Tahun",
    changeLabel: "1 Tahun",
    change: 46.5,
    volume: 2_910_000_000,
    points: build(12, 46.5, 0.03, 53, (i) => MONTHS[i]),
  },
};
