# Status proyek · 13 Desember 2026

**Sudah tersedia** — [Payload dan SQLite lokal](../README.md) mengelola Kontak, Tulisan, Media dan Pengguna. Data akademik tetap di JSON. Situs perlu server Next.js. Ekspor statis lama tidak berlaku.

**Terverifikasi** — Lint sumber, TypeScript, tiga uji akademik, uji CMS dan build lulus. Build lokal memakai `NEXT_LOCAL_WORKERS=1` karena koneksi Turbopack diblokir. Chrome memeriksa draf, artikel, gambar, sitemap dan fokus Kontak pada 320/390/768/1440 px.

**Akun pertama** — Patch Bun untuk `@payloadcms/next@3.96.0` mencegah permintaan `form-state` mendahului cookie login. Uji Chrome di SQLite sementara lulus tanpa 401 meski respons ditunda. Konfirmasi sandi salah dan pendaftaran kedua ditolak. Uji ulang kebutuhan patch saat memperbarui Payload.

**Berikutnya** — Amal membuat administrator pertama, menambahkan Ibu sebagai Penulis, lalu mengisi kontak yang disetujui. Sebelum rilis, tinjau izin isi dan foto, pengiriman email, hosting gratis dengan penyimpanan persisten, uji pembaca, pembaca layar dan Lighthouse.
