# Plan 04 — Implementasi halaman

> **Arsip Desember 2026.** Dokumen ini merekam rencana dan hasil saat itu. Untuk pekerjaan baru, lihat [arah produk](../../PRODUCT.md) dan [status terkini](../STATUS.md).

[PRD dan urutan kerja](PRD.md)

- [x] Bangun layout bersama dengan bahasa id, tautan lewati navigasi, penanda halaman aktif, footer dan kontak bersyarat. (Bukti: `src/app/layout.tsx`, `src/components/layout/site-header.tsx`, `src/components/layout/site-nav.tsx`, `src/components/layout/site-footer.tsx`, `src/components/layout/copy-email-button.tsx`)
- [x] Beranda menampilkan biografi singkat, kepakaran dan pilihan yang merujuk ID karya dari sumber data yang sama. (Bukti: `src/app/page.tsx` terhubung ke `src/data/portfolio.json` via `getFeaturedWorks`)
- [x] Profil memuat jabatan akademik, enam jenjang pendidikan, karier dan pelatihan. Periode jabatan terbuka memakai tahun mulai dengan status menurut riwayat 2026. (Bukti: `src/app/profil/page.tsx`, `src/data/portfolio.json`, dan [Plan 05](PLAN-05-quality.md))
- [x] Sediakan /karya#penelitian, /karya#buku dan /karya#hak-cipta. Urutkan tiap kategori dari terbaru, letakkan tahun belum diketahui di akhir. Tampilkan semua entri tanpa pagination. (Bukti: `src/app/karya/page.tsx` dan `sortByNewest` di `src/lib/academic-works.ts`)
- [x] Buat metadata unik, tampilan responsif dan CSS cetak yang menyembunyikan kontrol serta menjaga keutuhan entri. (Bukti: metadata unik + `alternates.canonical` per halaman, `src/app/sitemap.ts`, JSON-LD `Person` di `/`, `print:hidden` dan `@media print` di `src/app/globals.css`)
- [x] Ekstrak logika bersama ke src/lib, data ke src/data dan komponen shadcn ke src/components/ui. Ikuti AGENTS.md untuk komentar dan persetujuan. (Bukti: `src/lib/academic-works.ts`, `src/types/portfolio.ts`, `src/data/portfolio.json`, `src/components/ui/button.tsx`)

## Kriteria selesai
Ketiga URL dapat dibuka langsung, disegarkan dan dicetak. Perubahan satu entri di JSON tercermin di semua halaman terkait.

## Urutan implementasi dan hasil per bagian

| Tahap | Perilaku yang harus bisa didemonstrasikan |
|---|---|
| 1 · Layout · F01 | Pindah antartiga URL, gunakan tombol kembali, lewati menu dengan keyboard dan identifikasi halaman aktif. |
| 2 · Beranda · F02 | Tampilkan nama dan peran sebelum narasi. Telusuri karya menuju arsip, Lihat profil menuju profil. Judul pilihan menuju entri yang tepat. |
| 3 · Profil · F03 | Kelompokkan pendidikan, karier dan pelatihan secara terpisah. Masa jabatan tumpang tindih tetap tampil sebagai baris mandiri. |
| 4 · Arsip · F04–F05 | Setiap kategori punya judul dan ID tetap. Browser dapat menemukan judul dengan pencarian halaman. Tampilkan metadata sumber tepat di bawah judul. |
| 5 · Kontak · F06 | Email profesional berbentuk teks yang dapat disalin dengan tautan mailto. Jangan membuat tautan atau gambar dari nilai kosong. |
| 6 · Cetak · F07 | Pastikan semua kategori ikut tercetak tanpa interaksi. Sembunyikan menu dan kendali yang tidak berfungsi pada kertas. |
| 7 · Data dan SEO · F08–F09 | Uji pembaruan satu judul pada dua halaman, metadata unik dan kesesuaian data terstruktur dengan profil terlihat. |

## Pengolahan data saat build

1. Ambil salinan publik hasil Plan 01. Validasi ID unik, judul wajib dan referensi pilihan. Jika entri wajib rusak, laporkan kelompok dan ID kepada pengelola sebelum rilis.
2. Urutkan salinan daftar berdasarkan tahun atau tanggal menurun. Untuk waktu sama, pertahankan urutan sumber. Jangan menebak tahun dari judul.
3. Tampilkan pilihan sesuai urutan editorial melalui ID stabil. Hindari membuat slug dari posisi array yang dapat berubah. Jika pilihan kosong, tetap sediakan tautan arsip.
4. Pisahkan nilai tidak diketahui dari data yang disengketakan. Informasi yang ditahan tidak boleh masuk hasil build. Jangan tampilkan null, undefined atau tautan kosong.
5. Untuk tautan eksternal gunakan alamat terverifikasi dengan protokol web yang aman. Jangan render HTML mentah dari data CV.

## Konvensi Next.js App Router

Rujuk panduan dalam `node_modules/next/dist/docs/app/` yang sesuai dengan versi proyek. Audit ini menggunakan Next.js 16.5.1.

| Kebutuhan | Pola di proyek |
|---|---|
| Perpindahan halaman | Gunakan `Link` dari `next/link`. Tulis `/profil/` dan `/karya/` sesuai `trailingSlash: true` dan struktur direktori hasil ekspor. `SiteNav` memakai `usePathname` untuk menandai tujuan aktif dengan `aria-current="page"`. [Link](https://nextjs.org/docs/app/api-reference/components/link) · [trailingSlash](https://nextjs.org/docs/app/api-reference/config/next-config-js/trailingSlash) |
| Lompat di halaman | Gunakan `<a href="#id">` untuk lewati navigasi, daftar isi, tautan entri, dan kembali ke atas. Beri elemen tujuan ID stabil dan `tabIndex={-1}` bila perlu menerima fokus. |
| Lompat ke karya pilihan dari Beranda | Gunakan `<a href="/karya/#id">` sebagai pengecualian. Pada uji Next.js 16.5.1, `Link` menggulir ke ID, sementara fokus tetap di `body` dan CSS `:target` tidak aktif. Navigasi fragmen bawaan memfokuskan entri dan mengaktifkan sorotan. Uji ulang keduanya sebelum mengganti pola ini. [Link ke ID](https://nextjs.org/docs/app/api-reference/components/link#scrolling-to-an-id) |
| Tautan eksternal dan email | Gunakan `<a>` untuk URL penerbit, profil luar situs, dan `mailto:`. Tautan web dari data harus lolos `getSafeExternalUrl`. Tautan yang membuka tab baru memakai `rel="noopener noreferrer"`. |
| Markup dan metadata | Gunakan HTML semantik untuk isi halaman. Letakkan `<html lang="id">` dan `<body>` pada root layout, serta judul, deskripsi, dan canonical pada Metadata API. Halaman dan layout memakai Server Components secara default. Batasi `"use client"` pada bagian yang membutuhkan interaksi atau API browser. [Root layout](https://nextjs.org/docs/app/api-reference/file-conventions/layout#root-layout) · [Server dan Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) |
| Foto | Gunakan `Image` dari `next/image` dengan dimensi dan teks alternatif yang sesuai. Potret WebP disiapkan sebelum build dan dilayani langsung oleh ekspor statis melalui `images.unoptimized`. [Image](https://nextjs.org/docs/app/api-reference/components/image#unoptimized) |
| Data terstruktur | Render `<script type="application/ld+json">` di halaman. Setelah `JSON.stringify`, ubah karakter `<` menjadi escape `\u003c` sebelum menyisipkan nilai ke HTML. [JSON-LD](https://nextjs.org/docs/app/guides/json-ld) |

## Review kode sebelum QA

- [x] DRY — satu sumber identitas, satu referensi karya dan satu fungsi bersama untuk logika yang benar-benar berulang.
- [x] KISS — gunakan HTML semantik untuk daftar, judul, navigasi dan tautan. Jangan menambah state hanya untuk perpindahan kategori.
- [x] YAGNI — tidak ada CMS, halaman artikel kosong, tema tambahan atau library yang belum dipakai.
- [x] Komentar bahasa Inggris menjelaskan keputusan inti seperti perbedaan tahun kegiatan dan tahun terbit. Nama kode mengikuti AGENTS.md.
- [x] Serahkan versi build dan daftar keputusan ke [Plan 05](PLAN-05-quality.md). Build 8 Desember 2026 menghasilkan `out/` dengan ketiga halaman dan sitemap. Bukti pengujian awal tersedia di Plan 05.
