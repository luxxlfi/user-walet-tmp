# TMP Wallet (Prototype)

Prototype web interaktif dompet **Token Merah Putih (TMP)** untuk demo dan presentasi internal. Dirancang untuk dibuka di HP, dan menyesuaikan diri di tablet dan laptop (lihat [Tampilan per ukuran layar](#tampilan-per-ukuran-layar)).

> **Ini simulasi.** Semua saldo, harga, dan transaksi cuma data dummy di browser. Tidak ada blockchain, tidak ada token sungguhan, tidak ada uang yang bisa dicairkan.

## Daftar isi

- [Menjalankan](#menjalankan)
- [Alur demo untuk presentasi](#alur-demo-untuk-presentasi)
- [Akun demo](#akun-demo)
- [Halaman](#halaman)
- [Mengganti logo dan foto](#mengganti-logo-dan-foto)
- [Tech stack](#tech-stack)
- [Struktur folder](#struktur-folder)
- [Cara kerja data](#cara-kerja-data)
- [Yang beda dari PRD](#yang-beda-dari-prd)
- [Yang belum ada](#yang-belum-ada)
- [Deploy](#deploy)

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Tidak perlu file `.env`.

Untuk dibuka dari HP di jaringan Wi-Fi yang sama, jalankan `npm run dev -- -H 0.0.0.0` lalu buka `http://<IP-laptop>:3000` di HP.

Cek sebelum deploy:

```bash
npm run build
npm run lint
```

## Alur demo untuk presentasi

Aplikasi langsung masuk sebagai User A, tanpa login.

1. **Beranda.** Tunjukkan saldo 12.500 TMP, tombol mata untuk menyembunyikan saldo, dan menu layanan.
2. **Kirim TMP.** Ketuk tombol TMP bulat di tengah bawah, pilih **Kirim**, ketuk chip `Siti · TMP10002`, isi `500`, lalu **Lanjut** dan **Konfirmasi & Kirim**. Saldo jadi 12.000.
3. **Lihat sisi penerima.** Di halaman detail transaksi, ketuk **Lihat dari akun penerima** dan pilih Siti Rahmawati. Saldonya jadi 5.500 dan ada notifikasi masuk di lonceng.
4. **Belanja.** Kembali ke User A lewat Profil → **Ganti Akun Demo**. Buka Kafe Rakyat, ketuk menu, lalu **Bayar**.
5. **Tiket dan voucher.** Konser & Event → pilih kategori → **Tukar Tiket Sekarang**. Tiketnya muncul di Voucher Hiburan → Voucher Saya.
6. **Aset.** Tab Aset: grafik harga per periode dan komposisi aset.
7. **Ulang dari awal.** Profil → **Reset Data Demo**.

Semua perubahan tersimpan di browser, jadi tetap ada setelah halaman di-refresh.

## Akun demo

| User | Nama | TMP ID | Saldo awal |
|---|---|---|---|
| A | Muhammad Faris Ahlul Firdaus | `TMP10001` | 12.500 TMP |
| B | Siti Rahmawati | `TMP10002` | 5.000 TMP |
| C | Budi Santoso | `TMP10003` | 2.500 TMP |

Ketiga akun berbagi data di browser yang sama. Pindah akun lewat Profil → **Ganti Akun Demo**. Nama dan saldo awal diubah di [src/lib/seed.ts](src/lib/seed.ts).

## Halaman

| Route | Halaman |
|---|---|
| `/` | Beranda |
| `/wallet` | Dompet: saldo, TMP ID, alamat dummy, transfer terakhir |
| `/wallet/send` | Kirim TMP |
| `/wallet/confirm` | Konfirmasi transfer |
| `/wallet/receive` | Terima TMP (QR) |
| `/withdrawal` | Pencairan Token (informasi, status terkunci) |
| `/assets` | Aset: grafik harga dan komposisi |
| `/activities` | Riwayat, dengan filter Semua / Transaksi / Reward / Event |
| `/activities/[id]` | Detail transaksi |
| `/services` | SuperApp: semua layanan |
| `/services/cafe` | Kafe Rakyat |
| `/services/events` | Konser & Event |
| `/services/vouchers` | Voucher Hiburan dan Voucher Saya |
| `/services/tv` | TV Sulut Sejahtera |
| `/services/merchant` | Belanja & Merchant |
| `/services/rewards` | Reward & Poin, Tukar Poin, pencapaian |
| `/profile` | Profil, ganti akun demo, reset |
| `/settings` | Pengaturan |
| `/notifications` | Notifikasi |

## Tampilan per ukuran layar

| Lebar layar | Tampilan |
|---|---|
| HP, di bawah 768px | Satu kolom, navigasi di bawah, tombol bayar menempel di bawah layar |
| Tablet, 768–1023px | Sama seperti HP, kolomnya lebih lebar (640px) di tengah layar |
| Laptop, 1024px ke atas | Sidebar di kiri (menu, saldo akun aktif, ganti akun demo), navigasi bawah hilang, isi halaman jadi dua kolom |

Di laptop, halaman belanja (kafe, konser, merchant) menaruh daftar pilihan di kiri dan ringkasan pembayaran beserta tombol bayarnya di kanan. Halaman form (kirim, konfirmasi, terima, pengaturan) tetap satu kolom sempit di tengah.

Kerangkanya ada di [src/components/layout/app-shell.tsx](src/components/layout/app-shell.tsx) dan [src/components/layout/sidebar.tsx](src/components/layout/sidebar.tsx). Layout laptop di tiap halaman memakai awalan `lg:` Tailwind.

## Mengganti logo dan foto

Koin TMP (`logo-coin.png`) dan latar kain merah putih (`bg-flag.jpg`) sudah memakai gambar asli. Gambar lainnya masih placeholder (SVG atau gradien dengan ikon). Untuk menggantinya, taruh file dengan **nama persis** seperti di bawah ke [public/images/](public/images/). Tidak perlu ubah kode: kalau file-nya ada, otomatis dipakai.

| File | Dipakai untuk |
|---|---|
| `logo-mark.png` | Logo bendera di header (latar transparan) |
| `logo-coin.png` | Koin TMP bulat di kartu dompet dan navigasi bawah (sudah ada) |
| `logo-superapp.png` | Logo "S" TV Sulut / SuperApp |
| `bg-flag.jpg` | Latar kain merah putih di header (Beranda, Aset, Profil, Layanan) dan di belakang kolom aplikasi pada tablet (sudah ada). Pakai gambar mendatar 16:9 dengan kain putih di bagian bawah; posisinya diatur di [flag-wave.tsx](src/components/layout/flag-wave.tsx) |
| `avatar.jpg` | Foto profil User A |
| `avatar-tmp10002.jpg`, `avatar-tmp10003.jpg` | Foto profil User B dan C |
| `cafe.jpg` | Kafe Rakyat (banner dan thumbnail) |
| `concert.jpg` | Konser (banner dan thumbnail) |
| `dufan.jpg`, `ancol.jpg` | Voucher Dufan dan Ancol |
| `tiktok.png` | Thumbnail reward views |
| `tv-sulut.jpg` | Banner TV Sulut dan pemutar video |
| `kopi.png`, `teh.png`, `roti.png`, `paket.png` | Menu Kafe Rakyat |
| `merchant.jpg`, `voucher.jpg`, `reward.jpg`, `transfer.jpg`, `superapp.jpg` | Thumbnail lain |
| `program-ekonomi.jpg`, `program-umkm.jpg`, `program-bunaken.jpg` | Program TV |

Daftar lengkapnya ada di [src/components/brand/art.tsx](src/components/brand/art.tsx). Referensi desain ada di [docs/design/](docs/design/).

## Tech stack

| Teknologi | Dipakai untuk |
|---|---|
| Next.js 16 (App Router) + TypeScript | Framework dan routing |
| Tailwind CSS 4 + shadcn/ui | Styling, dialog, switch, toast, skeleton |
| Zustand + persist | State dan penyimpanan ke LocalStorage |
| React Hook Form + Zod | Form kirim TMP dan validasinya |
| Recharts | Grafik harga dan donat komposisi aset |
| GSAP + ScrollTrigger | Semua animasi gerak (lihat [Animasi](#animasi)) |
| Lucide React | Ikon |
| qrcode.react | QR di halaman terima |

Tidak ada database, backend, atau blockchain.

## Struktur folder

```
src/
  app/(main)/          satu page.tsx tipis per route, isinya di features/
  components/
    brand/             logo dan gambar (dengan placeholder otomatis)
    layout/            kerangka aplikasi, header, navigasi bawah (HP), sidebar (laptop)
    shared/            kartu, tombol, dialog konfirmasi, empty state
    ui/                komponen shadcn/ui
  features/
    dashboard/  wallet/  transactions/  assets/  services/  profile/
  stores/              ledger, session, settings, draft
  lib/
    engine.ts          transaction engine (semua aturan saldo, tanpa UI)
    seed.ts            data awal demo
    format.ts          format TMP, Rupiah, tanggal
    motion.ts          setelan GSAP bersama (kurva gerak, hook useGsap)
    constants.ts       harga simulasi, tanggal pencairan, teks disclosure
  data/                katalog produk, tiket, voucher, program TV, harga historis
  hooks/use-pay.ts     menjalankan transaksi dari UI (anti klik ganda, toast)
```

## Cara kerja data

**Transaction engine** ([src/lib/engine.ts](src/lib/engine.ts)) adalah satu-satunya tempat saldo berubah. Fungsinya murni: terima data lama, kembalikan data baru atau pesan error.

`transferTMP()` · `purchaseProduct()` · `purchaseTicket()` · `redeemVoucher()` · `receiveReward()` · `getTransactionHistory()` · `getTransactionDetail()`

Aturan yang dijaga engine:

- Saldo dan poin tidak boleh negatif.
- Tidak bisa transfer ke akun sendiri, ke penerima yang tidak ada, atau dengan jumlah nol.
- Setiap percobaan punya `requestId`. Kalau tombol diklik berkali-kali, hanya satu transaksi yang tercatat.
- Saldo pengirim, saldo penerima, riwayat, voucher, dan notifikasi berubah dalam satu update.
- Reward dengan `claimKey` hanya bisa diklaim sekali.

**Penyimpanan.** Tiga store disimpan ke LocalStorage dengan kunci `tmp-wallet:ledger`, `tmp-wallet:session`, dan `tmp-wallet:settings`. Masing-masing bernomor versi ([STORAGE_VERSION](src/lib/constants.ts)); kalau bentuk data berubah, naikkan angkanya dan data lama di browser otomatis diganti data awal. LocalStorage baru dibaca setelah halaman terpasang di browser, dan selama itu tampil skeleton.

**Angka simulasi** (harga Rp150.000 per TMP, kenaikan 2,34%, tanggal pencairan) ada di [src/lib/constants.ts](src/lib/constants.ts).

## Animasi

Semua gerak memakai GSAP, dengan kurva dan durasi yang sama di seluruh aplikasi ([src/lib/motion.ts](src/lib/motion.ts)).

| Animasi | Di mana |
|---|---|
| Halaman memudar masuk, isinya naik bergantian | Semua halaman ([template.tsx](src/app/(main)/template.tsx)) |
| Isi di bawah layar baru masuk saat digulir sampai ke sana | Semua halaman (ScrollTrigger) |
| Pil merah bergeser ke tab yang dipilih, isi tab masuk bergantian | Aktivitas, Voucher, Kafe, periode grafik |
| Grafik tersingkap dari kiri | Aset, setiap ganti periode |
| Angka berhitung, kilau menyapu kartu, koin mengambang | Kartu dompet |
| Kain merah putih bergeser pelan | Header |
| Ikon memantul | Navigasi bawah saat pindah tab, ikon status di detail transaksi |
| Batang terisi dari kiri | Pencapaian di Reward |

Untuk menganimasikan elemen baru saat halaman dibuka, cukup beri atribut `data-animate` (atau `data-animate="down"`, `"left"`, `"right"`, `"scale"`). Komponen siap pakai lainnya ada di [src/components/shared/motion.tsx](src/components/shared/motion.tsx).

Animasi mati otomatis kalau dimatikan di Pengaturan atau kalau perangkat meminta gerak dikurangi. Dialog dan toast masih memakai animasi bawaan komponennya.

## Yang beda dari PRD

| PRD | Di sini | Alasan |
|---|---|---|
| Login dan register | Tidak dibuat; langsung masuk sebagai User A | Diputuskan ditunda |
| Lima store terpisah | Saldo, riwayat, voucher, dan poin di satu store `ledger` | Supaya satu transaksi benar-benar satu update |
| — | Tambahan `/withdrawal` dan `/services` | Ada di desain, tidak ada di tabel route PRD |
| Harga beda-beda antar layar di desain | Satu harga, Rp150.000 per TMP | Supaya angka konsisten; akibatnya kopi 25 TMP tampil ≈ Rp3.750.000 |

## Yang belum ada

- Login, register, dan proteksi route.
- Logo dan foto asli (lihat [Mengganti logo dan foto](#mengganti-logo-dan-foto)).
- File PRD di repo. Simpan di `docs/PRD.md` kalau mau ikut tersimpan.
- Bahasa Inggris. Tombolnya ada di Pengaturan tapi hanya memberi tahu belum tersedia.
- Folder ini belum jadi git repository.

## Deploy

Target: Vercel, tanpa konfigurasi tambahan dan tanpa environment variable. `npm run build` sudah lolos tanpa error TypeScript.
