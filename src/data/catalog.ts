import type { ArtKey } from "@/types";

export interface Product {
  id: string;
  name: string;
  note?: string;
  price: number;
  art: ArtKey;
}

export const cafe = {
  name: "Kafe Rakyat",
  tagline: "Ngopi, Diskusi, Bangun Negeri",
  address: "Jl. Sam Ratulangi No. 45, Manado, Sulawesi Utara",
  hours: "Setiap hari, 08.00–23.00 WITA",
  about:
    "Kafe Rakyat adalah ruang temu komunitas Token Merah Putih. Tempat ngopi, diskusi, dan nonton bareng program Jaringan TV Rakyat.",
  promos: [
    { title: "Paket Diskusi hemat", body: "Kopi + snack untuk berdua cukup 50 TMP." },
    { title: "Nobar akhir pekan", body: "Gratis Teh Nusantara untuk pemegang tiket konser." },
  ],
  products: [
    { id: "kopi", name: "Kopi Rakyat", note: "Hot / Ice", price: 25, art: "kopi" },
    { id: "teh", name: "Teh Nusantara", price: 15, art: "teh" },
    { id: "roti", name: "Roti Merah Putih", price: 20, art: "roti" },
    { id: "paket", name: "Paket Diskusi", note: "(Kopi + Snack)", price: 50, art: "paket" },
  ] satisfies Product[],
};

export const concert = {
  name: "Konser Sheila On Seven",
  title: "Nonton Konser Sheila On Seven",
  tour: "Tur Indonesia 2027",
  description: "Rasakan pengalaman konser Sheila On 7 bersama komunitas TMP.",
  badge: "Konser Nasional",
  date: "Sabtu, 29 Januari 2027",
  shortDate: "29 Jan 2027",
  location: "GBK, Jakarta",
  tickets: [
    { id: "reguler", name: "Festival Reguler", note: "Akses area festival (standing)", price: 500 },
    { id: "plus", name: "Festival Plus", note: "Area lebih dekat ke panggung", price: 750 },
    { id: "vip", name: "VIP Experience", note: "Akses khusus, merchandise eksklusif", price: 1_500 },
  ],
  benefits: ["Akses Event Eksklusif", "Merchandise Resmi", "Dapatkan Poin TMP", "Bertemu Komunitas"],
};

export interface VoucherItem {
  id: string;
  title: string;
  detail: string;
  price: number;
  art: ArtKey;
}

export const voucherCatalog: VoucherItem[] = [
  { id: "dufan", title: "Voucher Dufan", detail: "Tiket masuk reguler untuk 4 orang", price: 2_000, art: "dufan" },
  { id: "ancol", title: "Voucher Ancol", detail: "Tiket masuk kawasan + parkir", price: 1_500, art: "ancol" },
  { id: "bioskop", title: "Voucher Bioskop", detail: "2 tiket film reguler", price: 300, art: "voucher" },
  { id: "karaoke", title: "Voucher Karaoke", detail: "Ruang kecil 2 jam", price: 200, art: "voucher" },
];

export interface PointsItem {
  id: string;
  title: string;
  detail: string;
  points: number;
  art: ArtKey;
}

export const pointsCatalog: PointsItem[] = [
  { id: "p-dufan", title: "Voucher Dufan", detail: "Tiket masuk reguler", points: 15_000, art: "dufan" },
  { id: "p-ancol", title: "Voucher Ancol", detail: "Tiket masuk kawasan", points: 10_000, art: "ancol" },
  { id: "p-konser", title: "Tiket Konser", detail: "Potongan tiket Festival", points: 20_000, art: "concert" },
  { id: "p-kafe", title: "Diskon Kafe Rakyat", detail: "Potongan 20% sekali pakai", points: 2_500, art: "cafe" },
];

export interface Merchant {
  id: string;
  name: string;
  category: string;
  products: Product[];
}

export const merchants: Merchant[] = [
  {
    id: "official",
    name: "Official Store TMP",
    category: "Merchandise resmi",
    products: [
      { id: "kaos", name: "Kaos Merah Putih", note: "Katun, S–XXL", price: 120, art: "merchant" },
      { id: "topi", name: "Topi TMP", note: "Bordir logo", price: 60, art: "merchant" },
      { id: "tumbler", name: "Tumbler Rakyat", note: "500 ml", price: 80, art: "merchant" },
      { id: "totebag", name: "Tote Bag Nusantara", note: "Kanvas", price: 45, art: "merchant" },
    ],
  },
  {
    id: "umkm",
    name: "UMKM Sulut",
    category: "Oleh-oleh Sulawesi Utara",
    products: [
      { id: "klappertaart", name: "Klappertaart", note: "Ukuran sedang", price: 35, art: "roti" },
      { id: "kopi-koya", name: "Kopi Kotamobagu", note: "200 gr", price: 40, art: "kopi" },
      { id: "sambal", name: "Sambal Roa", note: "Botol 150 gr", price: 30, art: "paket" },
      { id: "kacang", name: "Kacang Kawangkoan", note: "250 gr", price: 20, art: "paket" },
    ],
  },
  {
    id: "batik",
    name: "Batik Nusantara",
    category: "Fashion",
    products: [
      { id: "kemeja", name: "Kemeja Batik Bentenan", note: "Lengan pendek", price: 250, art: "merchant" },
      { id: "selendang", name: "Selendang Tenun", note: "Motif Minahasa", price: 150, art: "merchant" },
    ],
  },
];

export const tv = {
  name: "TV Sulut Sejahtera",
  network: "Jaringan TV Rakyat",
  viewers: "1,2 rb menonton",
  categories: ["Live TV", "Berita", "Program", "Jelajah Daerah"] as const,
  programs: [
    {
      id: "ekonomi",
      title: "Potensi Ekonomi Sulawesi Utara",
      episode: "Episode 12",
      duration: "24:16",
      category: "Program",
      art: "program1",
      summary: "Mengulas sektor perikanan, pariwisata, dan pertanian yang menggerakkan ekonomi Sulawesi Utara.",
    },
    {
      id: "umkm",
      title: "UMKM Naik Kelas Bersama Rakyat",
      episode: "Episode 11",
      duration: "18:09",
      category: "Program",
      art: "program2",
      summary: "Cerita pelaku UMKM lokal yang berkembang lewat ekosistem digital rakyat.",
    },
    {
      id: "berita-pagi",
      title: "Kabar Sulut Pagi",
      episode: "Edisi hari ini",
      duration: "30:00",
      category: "Berita",
      art: "tv",
      summary: "Rangkuman berita daerah, cuaca, dan harga bahan pokok setiap pagi.",
    },
    {
      id: "bunaken",
      title: "Jelajah Bunaken",
      episode: "Episode 4",
      duration: "21:40",
      category: "Jelajah Daerah",
      art: "program3",
      summary: "Menyelam di Taman Nasional Bunaken dan bertemu warga pesisir.",
    },
  ] satisfies {
    id: string;
    title: string;
    episode: string;
    duration: string;
    category: string;
    art: ArtKey;
    summary: string;
  }[],
};

export const rewardPrograms = [
  {
    id: "views-1jt",
    title: "1.000 TMP",
    body: "untuk 1.000.000 Views di TikTok (TV Rakyat)",
    cta: "Ikuti",
    amount: 1_000,
    points: 0,
    art: "tiktok" as ArtKey,
    txTitle: "Menerima Reward 1.000 Koin",
    txDescription: "Reward 1.000 TMP dari 1.000.000 views video di TikTok (TV Sulut Sejahtera)",
  },
  {
    id: "upload",
    title: "Upload Konten",
    body: "Dapatkan hingga 5.000 TMP",
    cta: "Mulai",
    amount: 250,
    points: 0,
    art: "tv" as ArtKey,
    txTitle: "Reward Upload Konten",
    txDescription: "Reward 250 TMP untuk konten pertama yang lolos kurasi",
  },
  {
    id: "referral",
    title: "Ajak Teman ke SuperApp",
    body: "Dapatkan 500 Poin / Orang",
    cta: "Ajak",
    amount: 0,
    points: 500,
    art: "reward" as ArtKey,
    txTitle: "Reward Ajak Teman",
    txDescription: "500 poin untuk satu teman yang bergabung",
  },
];

export const achievements = [
  { id: "first-tx", title: "Transaksi Pertama", body: "Selesaikan satu transaksi TMP", target: 1 },
  { id: "five-tx", title: "Warga Aktif", body: "Selesaikan lima transaksi TMP", target: 5 },
  { id: "ten-tx", title: "Penggerak", body: "Selesaikan sepuluh transaksi TMP", target: 10 },
];
