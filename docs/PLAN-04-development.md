# Plan 04 — Implementasi halaman

[PRD dan urutan kerja](PRD.md)

- [x] Bangun layout bersama dengan bahasa id, tautan lewati navigasi, penanda halaman aktif, footer dan kontak bersyarat. (Bukti: `src/app/layout.tsx`, `src/components/layout/site-header.tsx`, `src/components/layout/site-nav.tsx`, `src/components/layout/site-footer.tsx`, `src/components/layout/copy-email-button.tsx`)
- [x] Beranda menampilkan biografi singkat, kepakaran dan pilihan yang merujuk ID karya dari sumber data yang sama. (Bukti: `src/app/page.tsx` terhubung ke `src/data/portfolio.json` via `getFeaturedWorks`)
- [x] Profil memuat pendidikan, karier dan pelatihan dari terbaru. Jelaskan jabatan tanpa mengasumsikan status aktif. (Bukti: `src/app/profil/page.tsx` dan `formatYearRange` yang menulis `Mulai <tahun>` bila `endYear` kosong dan `isCurrent` belum dikonfirmasi)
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

## Review kode sebelum QA

- [x] DRY — satu sumber identitas, satu referensi karya dan satu fungsi bersama untuk logika yang benar-benar berulang.
- [x] KISS — gunakan HTML semantik untuk daftar, judul, navigasi dan tautan. Jangan menambah state hanya untuk perpindahan kategori.
- [x] YAGNI — tidak ada CMS, halaman artikel kosong, tema tambahan atau library yang belum dipakai.
- [x] Komentar bahasa Inggris menjelaskan keputusan inti seperti perbedaan tahun kegiatan dan tahun terbit. Nama kode mengikuti AGENTS.md.
- [x] Serahkan versi build dan daftar keputusan ke [Plan 05](PLAN-05-quality.md). Build 8 Desember 2026 menghasilkan `out/` dengan ketiga halaman dan sitemap. Bukti pengujian awal tersedia di Plan 05.
