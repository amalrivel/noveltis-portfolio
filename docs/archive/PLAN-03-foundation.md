# Plan 03 — Fondasi teknis

> **Arsip Desember 2026.** Dokumen ini merekam rencana dan hasil saat itu. Untuk pekerjaan baru, lihat [arah produk](../../PRODUCT.md) dan [status terkini](../STATUS.md).

[PRD dan urutan kerja](PRD.md)

- [x] Baca AGENTS.md dan panduan lokal Next.js tentang App Router, metadata serta static export. (Bukti: `node_modules/next/dist/docs/app/guides/static-exports.md` dan `partialPrefetching.md`)
- [x] Periksa Bun, Next.js 16, React 19, TypeScript dan Tailwind 4. Inisialisasi shadcn/ui dan periksa perubahan pada konfigurasi serta lockfile. (Bukti: Bun 1.4.5, Next.js 16.5.1, React 19.3.1, Tailwind CSS 4.3.3, `components.json` `base-rhea`)
- [x] Pasang hanya komponen yang diperlukan, font lokal Source Serif 4 dan Source Sans 3 serta ikon Lucide sesuai kebutuhan. Petakan token CSS ke Tailwind. (Bukti: `@fontsource-variable/source-serif-4@5.3.2` dan `@fontsource-variable/source-sans-3@5.3.2` dimuat via `next/font/local` di `src/app/layout.tsx`; token `DESIGN.md` dipetakan ke `src/app/globals.css`)
- [x] Gunakan Server Components sebagai bawaan. Aktifkan output statis dan siapkan gambar teroptimasi tanpa server gambar. (Bukti: `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }` di `next.config.ts`; rute Server Component awal di `/`, `/profil`, `/karya`)
- [x] Jalankan lint, pemeriksaan TypeScript dan build. Pada 8 Desember 2026, `bun run lint src`, `bunx tsc --noEmit` dan `bun run build` lulus. Build berjalan dengan izin loopback lokal dan cache kompilasi bersih. Ekspor memuat tiga halaman dan `sitemap.xml`.

## Kriteria selesai
Build menghasilkan direktori out yang bisa dilayani server statis, tanpa layanan backend.

## Pemeriksaan awal dan pilihan arsitektur

Proyek awal memakai Bun, Next.js 16 App Router, React 19, TypeScript dan Tailwind CSS 4. Periksa versi aktual di manifest dan lockfile saat mulai. Jangan menganggap dependensi di cache lokal sudah dikonfigurasi di proyek.

| Area | Keputusan implementasi | Verifikasi |
|---|---|---|
| Ekspor | Gunakan `output: "export"` dan trailing slash konsisten. Cache Components dan Partial Prefetching tidak diaktifkan karena Next.js 16.5.1 menolak konfigurasi sitemap statis saat keduanya aktif. | Ketiga rute dibuka langsung dari server statis lokal. |
| Gambar | Siapkan aset terkompresi dengan dimensi eksplisit. Gunakan aset statis atau loader yang kompatibel. | Tidak ada permintaan ke endpoint optimasi bawaan yang memerlukan server. |
| Font | Sajikan Source Serif 4 dan Source Sans 3 secara lokal beserta fallback. | Periksa pergantian font, glyph Indonesia, angka dan layout saat jaringan lambat. |
| Komponen | Inisialisasi shadcn sesuai Tailwind 4. Periksa alias, CSS global, utilitas dan perubahan otomatis dari CLI. | Tidak ada tema ganda atau dependency yang tidak digunakan. |
| Rendering | Komponen server sebagai bawaan. Batasi kode klien pada interaksi yang benar-benar memerlukannya. | Isi utama, anchor dan navigasi tersedia di HTML akhir. |

Rujukan pelaksanaan adalah panduan versi terpasang dan [Static Exports Next.js](https://nextjs.org/docs/app/guides/static-exports) serta [dokumentasi shadcn/ui](https://ui.shadcn.com/docs).

## Struktur yang dituju

~~~text
src/
  app/
    layout.tsx            bahasa, metadata dasar dan kerangka bersama
    page.tsx              beranda
    profil/page.tsx       profil
    karya/page.tsx        arsip
    globals.css           token, dasar tipografi dan cetak
  components/
    ui/                   komponen registry yang dipakai
    layout/               komposisi berulang bila diperlukan
  data/portfolio.json     data publik
  lib/academic-works.ts   urutan dan pemilihan lintas halaman
  types/portfolio.ts      hanya bila tipe lintas berkas dibutuhkan
public/novelti.webp       potret untuk pratinjau lokal
~~~

Jangan membuat direktori kosong. Cek perubahan dari instalasi sebelum melanjutkan. Pisahkan masalah jaringan atau izin lingkungan dari kesalahan aplikasi. Catat versi Bun, hasil perintah, folder keluaran dan bukti akses langsung dalam laporan fondasi. Lanjutkan ke [Plan 04](PLAN-04-development.md) setelah pemeriksaan berhasil.
