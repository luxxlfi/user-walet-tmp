import { TMP_PRICE_IDR } from "./constants";

const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export const formatNumber = (value: number) => number.format(Math.round(value));
export const formatTMP = (value: number) => `${formatNumber(value)} TMP`;
export const formatRupiah = (value: number) => `Rp ${formatNumber(value)}`;
export const tmpToRupiah = (tmp: number) => tmp * TMP_PRICE_IDR;

/** 1.875.000.000 -> "Rp 1,88 M" */
export function formatRupiahShort(value: number) {
  const units: [number, string][] = [
    [1e12, "T"],
    [1e9, "M"],
    [1e6, "jt"],
    [1e3, "rb"],
  ];
  for (const [size, label] of units) {
    if (value >= size) {
      return `Rp ${(value / size).toLocaleString("id-ID", { maximumFractionDigits: 2 })} ${label}`;
    }
  }
  return formatRupiah(value);
}

export function formatPercent(value: number) {
  const sign = value >= 0 ? "+" : "−";
  return `${sign}${Math.abs(value).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

/** "5 Des 2026, 19:32" */
export function formatDateTime(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Ambil angka bulat dari input pengguna: "1.500" -> 1500. NaN kalau bukan angka. */
export function parseAmount(input: string) {
  const cleaned = input.replace(/[.\s]/g, "");
  return /^\d+$/.test(cleaned) ? Number(cleaned) : NaN;
}

export const normalizeTmpId = (input: string) => input.trim().toUpperCase();

export const shortAddress = (address: string) => `${address.slice(0, 8)}…${address.slice(-6)}`;
