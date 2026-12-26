# Status proyek · 26 Desember 2026

**CMS lokal** — Next.js menggunakan Payload dan SQLite. Dashboard memiliki login Google melalui Firebase Auth Emulator. Akses diberikan melalui UID dan peran Administrator atau Penulis. Petunjuk menyiapkan akun ada di [README](../README.md).

**Tulisan** — Administrator dan Penulis dapat membuat draf dan menerbitkan tulisan. Halaman Tulisan dan Beranda membaca versi terbit melalui Payload Local API.

**Verifikasi CMS sebelumnya** — Salinan database lama berhasil diperbarui tanpa mengubah database proyek. Uji integrasi CMS mencakup penerbitan, penyembunyian draf, dan pembatasan izin Penulis. Build, lint, dan pemeriksaan tipe lulus. Playwright memverifikasi penolakan akun tanpa izin, login dan logout kedua peran, serta tulisan yang muncul di halaman detail, daftar Tulisan, dan Beranda setelah terbit. Pengujian memakai akun simulasi serta salinan SQLite.

## Fase 01 · Fondasi pengembangan

SQLite dan unggahan tetap lokal. [Alur pemeriksaan](../README.md#pemeriksaan-dan-kriteria-selesai) memakai Bun 1.4.5, satu lockfile, pembuatan tipe rute, tes integrasi CMS dan build produksi. Playwright menguji empat halaman publik serta fokus tautan karya pada SQLite sementara. CI dikonfigurasi untuk push dan pull request.

**Batasan** — [Audit](AUDIT.md) menemukan HTTP 500 di Beranda dan Tulisan jika SQLite belum memiliki tabel tulisan. Untuk pengembangan, buka Beranda melalui server dev agar Payload membuat tabel. Migrasi produksi masuk Fase 02.

**Prioritas MVP · 26 Desember 2026** — Amal menyetujui [rancangan](superpowers/specs/2026-12-26-mvp-profil-karya-design.md). Ibu mengelola profil dan karya melalui Payload dengan login Google terbatas. Perubahan langsung terbit. Pertahankan desain publik dan sembunyikan Tulisan hingga setelah MVP. Login masih terbatas pada emulator lokal.

**Alur kerja MVP** — Setelah paket 06, Amal akan [mencoba dashboard sebagai Pemilik](UJI-MANUAL-MVP.md) di `dev` dengan SQLite dan media latihan sebelum paket 07. Amal mendelegasikan dan memverifikasi secara manual. Impor nyata dan deployment tetap di luar penugasan.

**Implementasi paket 01–04** — Tulisan disembunyikan selama MVP. Peran Pemilik, global Profil, koleksi Karya dan pilihan Beranda sudah tersedia di Payload. Situs publik kemudian dialihkan ke CMS pada paket 06.

**Verifikasi 01–04** — Menurut hasil Amal, `bun run build` dan `bun run test:e2e` lulus, sedangkan `bun run check` masih mencatat 11 kegagalan. Penyebabnya belum diperiksa. Jangan menyamakannya dengan 11 diagnostik dari [revisi TypeScript](superpowers/plans/revisi-typecheck-mvp-01-04.md). Hasil uji manual dashboard belum dilaporkan.

**Implementasi paket 05** — Paket ini mencakup impor sekali-jalan dengan transaksi dan penanda persisten, pembaca CMS `readPortfolio`, skrip simulasi dan penulisan dengan target database eksplisit, serta tes integrasi mandiri. Rincian penggunaan ada di [README](../README.md#impor-data-awal-ke-cms).

**Verifikasi 05** — Setelah [revisi ketiga](superpowers/plans/revisi-3-mvp-05.md), Amal melaporkan build berhasil dan beberapa pemeriksaan gagal. Jumlah, penyebab dan kaitannya dengan 11 kegagalan terdahulu belum diketahui. Sebelum peralihan data nyata, periksa keberhasilan impor dan kesetaraan isi pada salinan uji.

**Tinjauan paket 06** — [Revisi pertama](superpowers/plans/revisi-mvp-06.md) memperbaiki navigasi Kontak ponsel, urutan Profil, fokus hak cipta dan isolasi direktori uji. [Revisi kedua](superpowers/plans/revisi-2-mvp-06.md) menstabilkan tautan karya dan penghargaan serta memeriksa identitas Playwright sebelum membuka direktori uji.

**Verifikasi 06** — Setelah [revisi ketiga](superpowers/plans/revisi-3-mvp-06.md) untuk tautan Kontak, `bun run check` Amal melewati lint dan pemeriksaan tipe. Dari 57 tes, 44 lulus dan 13 gagal. Sebelas tes CMS gagal saat membuat akun karena tabel `users` belum ada di SQLite uji. Satu tes CLI melewati batas 5 detik dan asersi dari proses yang dihentikan muncul di bawah tes berikutnya.

**Tinjauan stabilisasi 01–06** — [Perubahan tes](superpowers/plans/stabilisasi-tes-mvp-01-06.md) siap diverifikasi Amal. Enam berkas memakai helper skema bersama, tes regresi memeriksa dua database berurutan dan tujuh kasus CLI sudah terpisah. Hasil terbaru `bun run check` dan build belum dilaporkan.

**Playwright 06** — Setelah [revisi keempat](superpowers/plans/revisi-4-mvp-06.md) memisahkan pengujian navigasi Kontak dari Profil dan Karya, Amal melaporkan seluruh tes lulus. Uji manual peran Pemilik dan persistensi setelah restart masih menunggu hasil Amal.

**Verifikasi lokal Fase 01** — Pada salinan bersih tanpa database proyek, instalasi terkunci dari cache, lint, tipe, 4 tes dan build lulus. Sebanyak 10 tes Chromium lulus setelah penyiapan skema sementara. Tanpa skema, pemeriksaan HTTP mendeteksi kegagalan Beranda dan Tulisan.

**Verifikasi GitHub Fase 01** — [GitHub Actions pada 8501ba9](https://github.com/amalrivel/noveltis-portfolio/actions/runs/50731015701) lulus di branch `dev`, termasuk instalasi terkunci, lint, tipe, 4 tes Bun, build produksi dan 10 tes Chromium. Peringatan runtime Node.js 20 pada langkah checkout dan setup-node ditindaklanjuti dengan pembaruan kedua action ke v6. Aplikasi tetap diuji pada Node.js 26.

## Fase 02.2 · PostgreSQL lokal

[Docker Compose](../compose.yaml) untuk PostgreSQL 17 lulus `docker compose config --quiet`. Konfigurasi memakai `.env.postgres` lokal, port `127.0.0.1:5432`, volume `postgres_data` dan pemeriksaan kesiapan `pg_isready`. Container belum dijalankan dan persistensi belum diuji. Payload tetap memakai SQLite.
