# Status proyek · 21 Desember 2026

**CMS lokal** — Next.js menggunakan Payload dan SQLite. Dashboard memiliki login Google melalui Firebase Auth Emulator. Akses diberikan melalui UID dan peran Administrator atau Penulis. Petunjuk menyiapkan akun ada di [README](../README.md).

**Tulisan** — Administrator dan Penulis dapat membuat draf dan menerbitkan tulisan. Halaman Tulisan dan Beranda membaca versi terbit melalui Payload Local API.

**Verifikasi CMS sebelumnya** — Salinan database lama berhasil diperbarui tanpa mengubah database proyek. Uji integrasi CMS mencakup penerbitan, penyembunyian draf, dan pembatasan izin Penulis. Build, lint, dan pemeriksaan tipe lulus. Playwright memverifikasi penolakan akun tanpa izin, login dan logout kedua peran, serta tulisan yang muncul di halaman detail, daftar Tulisan, dan Beranda setelah terbit. Pengujian memakai akun simulasi serta salinan SQLite.

## Fase 01 · Fondasi pengembangan

SQLite dan unggahan tetap lokal. [Alur pemeriksaan](../README.md#pemeriksaan-dan-kriteria-selesai) memakai Bun 1.4.5, satu lockfile, pembuatan tipe rute, tes integrasi CMS dan build produksi. Playwright menguji empat halaman publik serta fokus tautan karya pada SQLite sementara. CI dikonfigurasi untuk push dan pull request.

**Batasan** — [Audit](AUDIT.md) menemukan HTTP 500 di Beranda dan Tulisan jika SQLite belum memiliki tabel tulisan. Untuk pengembangan, buka Beranda melalui server dev agar Payload membuat tabel. Migrasi produksi masuk Fase 02.

Tahap B memberi Ibu kendali atas tulisan, penelitian, publikasi, buku dan penghargaan. Tahap C mencakup hampir seluruh konten.

**Verifikasi lokal Fase 01** — Pada salinan bersih tanpa database proyek, instalasi terkunci dari cache, lint, tipe, 4 tes dan build lulus. Sebanyak 10 tes Chromium lulus setelah penyiapan skema sementara. Tanpa skema, pemeriksaan HTTP mendeteksi kegagalan Beranda dan Tulisan.

**Verifikasi GitHub Fase 01** — [GitHub Actions pada 8501ba9](https://github.com/amalrivel/noveltis-portfolio/actions/runs/50731015701) lulus di branch `dev`, termasuk instalasi terkunci, lint, tipe, 4 tes Bun, build produksi dan 10 tes Chromium. Peringatan runtime Node.js 20 pada langkah checkout dan setup-node ditindaklanjuti dengan pembaruan kedua action ke v6. Aplikasi tetap diuji pada Node.js 26.
