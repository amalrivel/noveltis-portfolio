# Serah terima proyek · 8 Desember 2026

**Posisi saat ini** — Beranda, Profil, dan Penelitian & Karya sudah dipoles mengikuti [DESIGN.md](../DESIGN.md). Build produksi menghasilkan `out/` dengan tiga halaman dan sitemap. Pengujian awal tercatat di [Plan 05](PLAN-05-quality.md).

## Selesai dan diperiksa

- Beranda menonjolkan identitas, kepakaran, dan karya pilihan. Profil dan arsip berbagi pola judul, tahun, dan pemisah. Arsip menyorot kategori atau entri tujuan setelah navigasi fragmen.
- Ekspor lokal lulus lint sumber, TypeScript, asersi data dan tautan, serta pemindaian Impeccable. Ketiga halaman diuji pada viewport 320–1440 px di Brave, termasuk menu aktif, fokus keyboard, jangkar kategori, dan sorotan karya setelah muat ulang.
- Cache Components dan Partial Prefetching dilepas agar sitemap dapat ikut terekspor. Server statis lokal mengembalikan 404 untuk beberapa permintaan prefetch segmen Next.js. Navigasi yang diuji dan tautan langsung tetap berhasil.

## Masih terbuka

- Pengelola dan pemilik konten perlu melengkapi data serta persetujuan editorial sesuai [Plan 01](PLAN-01-content.md). Konten saat ini masih menggunakan data draf yang ada di repositori.
- Pengelola perlu melanjutkan [Plan 05](PLAN-05-quality.md), termasuk pemeriksaan prefetch di hosting, cetak A4, pembaca layar, Lighthouse, dan audit privasi. `bun test` belum menemukan suite. Pemanggilan otomatis hook Codex masih belum terverifikasi.

**Langkah berikutnya** — Lengkapi data publik yang disetujui, bangun ulang ekspor, lalu lanjutkan QA [Plan 05](PLAN-05-quality.md) pada versi yang akan ditinjau pemilik konten.
