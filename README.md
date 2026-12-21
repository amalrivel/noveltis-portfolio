# Portofolio Dr. Novelti, M.Hum.

Next.js menyajikan situs publik dan dashboard headless Payload dalam satu aplikasi. Firebase Auth menangani login Google di emulator lokal. SQLite menyimpan akun dan peran CMS, tulisan, serta metadata media.

## Mulai di komputer lokal

Gunakan Node.js 26 dan Bun 1.4.5. Dari direktori proyek, pasang dependensi sesuai `bun.lock`. Jika belum memiliki `.env`, jalankan juga perintah kedua untuk membuatnya dari [.env.example](.env.example) dengan rahasia Payload acak. Opsi `wx` mencegah penimpaan berkas.

```sh
bun install --frozen-lockfile
node -e 'const fs = require("node:fs"); fs.writeFileSync(".env", fs.readFileSync(".env.example", "utf8").replace("PAYLOAD_SECRET=", "PAYLOAD_SECRET=" + require("node:crypto").randomBytes(32).toString("hex")), {flag:"wx", mode:0o600})'
```

- `PAYLOAD_SECRET` harus tetap privat dan konsisten antarproses. `DATABASE_URL` menunjuk ke berkas SQLite lokal.
- `FIREBASE_AUTH_EMULATOR_HOST` digunakan server. Samakan port `NEXT_PUBLIC_FIREBASE_AUTH_PORT` di peramban dengan port emulator.
- `NEXT_PUBLIC_SITE_URL` menentukan alamat dasar metadata dan peta situs. Sesuaikan sebelum build. Nilai berawalan `NEXT_PUBLIC_` dapat terlihat oleh pengunjung.

Untuk database baru, jalankan `bun run dev --hostname 127.0.0.1` dan buka [Beranda](http://127.0.0.1:3000/) agar Payload membuat tabel. Cadangkan database yang sudah berisi data sebelum menjalankan server pengembangan. Menjalankan `bun run start` langsung pada SQLite kosong dapat menghasilkan HTTP 500 di Beranda dan Tulisan.

## Login dashboard lokal

1. Jalankan `bun run firebase:init` saat data emulator belum ada. Untuk menjalankan ulang dengan data tersimpan, gunakan `bun run firebase:auth`. Hentikan emulator dengan Ctrl+C agar data diekspor ke `.firebase-data`.
2. Dengan server pengembangan tetap berjalan di terminal lain, buka [dashboard](http://127.0.0.1:3000/admin/). Sesuaikan port dengan keluaran terminal.
3. Klik **Masuk dengan Google**, lalu tambah akun Google simulasi di popup emulator. Percobaan pertama akan menampilkan bahwa akun belum diberi akses. Salin UID akun dari bagian Authentication di [UI emulator](http://127.0.0.1:4000/).
4. Jalankan `bun run cms:grant <uid-amal> admin`, lalu masuk kembali. Ulangi alur untuk akun Ibu dengan `bun run cms:grant <uid-ibu> author`. Administrator juga bisa mengubah peran melalui koleksi Users.

Gunakan akun simulasi selama pengembangan. Login dashboard ini tersedia pada server pengembangan lokal. Sesi berakhir mengikuti masa berlaku token Firebase, lalu pengguna masuk kembali. Emulasi OAuth dan penyimpanan lokal memerlukan konfigurasi tersendiri sebelum peluncuran.

## Mengelola isi

- **Tulisan** dapat disimpan sebagai draf atau diterbitkan oleh Administrator dan Penulis di Payload. Pengunjung dapat membaca tulisan terbit di [/tulisan/](http://127.0.0.1:3000/tulisan/). Beranda menampilkan hingga tiga tulisan terbaru.
- **Media** dapat diunggah dan disunting oleh Administrator dan Penulis. URL media dapat dibuka publik sejak berkas diunggah.
- **Akun dan penghapusan** dikelola Administrator. Akses CMS ditentukan oleh UID Firebase dan peran di koleksi Users.
- **Data akademik dan kontak** disunting di [portfolio.json](src/data/portfolio.json). Pertahankan ID karya dan gunakan `featuredWorkIds` untuk memilih karya di Beranda.

Cadangkan SQLite saat aplikasi berhenti, folder media, data emulator, dan rahasia lokal secara privat.

## Pemeriksaan dan kriteria selesai

Jalankan urutan berikut setelah instalasi. Hentikan server pengembangan agar build dapat memakai direktori `.next`. Di Linux, gunakan `--with-deps` saat memasang Chromium jika pustaka sistem belum tersedia.

```sh
bun run check
bun run playwright install chromium
bun run build
bun run test:e2e
```

Perubahan siap ditinjau jika instalasi terkunci berhasil dari salinan bersih dan semua pemeriksaan berikut lulus.

- `check` menjalankan lint, membuat tipe rute dengan `next typegen` sebelum pemeriksaan TypeScript, lalu menjalankan tes termasuk integrasi CMS.
- Build produksi berhasil. Di Chromium desktop dan simulasi ponsel tanpa JavaScript, Beranda, Profil, Penelitian & Karya dan Tulisan harus mengembalikan HTTP 200 serta menampilkan judul yang sesuai.
- Tautan karya pilihan dari Beranda memindahkan fokus ke entri yang cocok dengan `:target`.

Playwright memerlukan port 3210 yang kosong. Skrip tes membuat skema SQLite sementara dan rahasia acak untuk server tersendiri. Tes halaman publik dapat berjalan tanpa database pribadi atau emulator Firebase.

[CI](.github/workflows/playwright.yml) menjalankan pemeriksaan ini pada setiap push dan pull request dengan pengaturan build sementara. Proyek memakai satu lockfile Bun karena skrip dan tes sudah menggunakan Bun. Migrasi produksi dijadwalkan pada Fase 02. Lihat [keputusan fondasi](docs/superpowers/specs/2026-12-21-foundation-design.md).

Setelah mengubah [konfigurasi CMS](src/payload.config.ts), buat ulang tipe dan import map.

```sh
bun node_modules/payload/bin.js generate:types --disable-transpile
bun node_modules/payload/bin.js generate:importmap --disable-transpile
```

[Arah produk](PRODUCT.md) · [Desain](DESIGN.md) · [Status](docs/STATUS.md)
