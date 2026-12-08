# Serah terima proyek · 9 Desember 2026

**Posisi saat ini** — P1 metadata sitasi selesai. Lima temuan P2 antarmuka (F2–F6) ditangani di Beranda, daftar isi Karya, tautan entri, dan jalur kembali ke header. Arsip tetap menjadi prioritas di [PRODUCT.md](../PRODUCT.md).

## Selesai dan diperiksa

- Alur karya pilihan, pemulihan dari kategori kosong, tautan entri, fokus jangkar, dan Kembali ke atas diperiksa pada lebar 390 dan 1440 px. Lint dan build lulus. Bukti tercatat di [Plan 05](PLAN-05-quality.md).
- Data bibliografi buku pilihan dicocokkan dengan katalog Deepublish dan Perpustakaan UIN Walisongo. Alur Beranda ke entri buku diuji pada 390 dan 1440 px. Bukti dicatat di [Plan 05](PLAN-05-quality.md).
- Kritik mencakup Beranda, Profil, dan Penelitian & Karya pada 390 × 844 dan 1440 × 900. Pemindaian delapan file TSX selesai. Pemindaian browser otomatis terhambat saat Chromium dimulai. Temuan tersedia di [laporan lokal Impeccable](../.impeccable/critique/2026-12-08T21-41-33Z__localhost.md).
- Konfigurasi Impeccable Live menunjuk ke layout App Router. Respons localhost diperiksa saat setup. Sesi Live belum dijalankan karena engine lokal belum tersedia.
- Navigasi lipat lulus pengujian tombol Menu, alur Tab, Escape, fokus, tautan aktif, dan peralihan ponsel–desktop. Menu dan tautan Karya juga bekerja pada hasil ekspor dengan JavaScript diblokir.
- Potret WebP 640 × 800 px berukuran 86.024 byte dan diuji pada lebar 320, 390, 768 dan 1440 px. JPEG asli disimpan secara lokal di luar `public/` dan diabaikan oleh Git.
- Beranda menonjolkan identitas, kepakaran, dan karya pilihan. Profil dan arsip berbagi pola judul, tahun, dan pemisah. Arsip menyorot kategori atau entri tujuan setelah navigasi fragmen.
- Tata letak mobile (`320 px`, `390 px`), tablet (`768 px`), dan desktop (`1440 px`) sudah dipoles dan diverifikasi ulang di peramban pada ketiga halaman tanpa overflow horizontal.
- Ekspor lokal lulus lint sumber, TypeScript, asersi data dan tautan, serta pemindaian Impeccable. Ketiga halaman diuji pada viewport 320–1440 px, termasuk menu aktif, fokus keyboard, jangkar kategori, dan sorotan karya setelah muat ulang.
- Cache Components dan Partial Prefetching dilepas agar sitemap dapat ikut terekspor. Server statis lokal mengembalikan 404 untuk beberapa permintaan prefetch segmen Next.js. Navigasi yang diuji dan tautan langsung tetap berhasil.

## Masih terbuka

- F8 menunggu konfirmasi periode pendidikan dan jabatan penjabat rektor. Temuan P3 masih tercatat dalam laporan kritik.
- Pengelola dan pemilik konten perlu melengkapi data serta persetujuan editorial sesuai [Plan 01](PLAN-01-content.md). Konten saat ini masih menggunakan data draf yang ada di repositori.
- Pengelola perlu melanjutkan [Plan 05](PLAN-05-quality.md), termasuk pemeriksaan prefetch di hosting, cetak A4, pembaca layar, Lighthouse, dan audit privasi. `bun test` belum menemukan suite. Pemanggilan otomatis hook Codex masih belum terverifikasi.

**Langkah berikutnya** — Lengkapi data publik yang disetujui, bangun ulang ekspor, lalu lanjutkan QA [Plan 05](PLAN-05-quality.md) pada versi yang akan ditinjau pemilik konten.
