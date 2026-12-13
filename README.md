# Portofolio Dr. Novelti, M.Hum.

Next.js menyajikan [situs](src/app/%28site%29) dan [dashboard Payload](src/app/%28payload%29) dalam satu aplikasi. Halaman publik membaca konten melalui Local API dengan hak akses pengunjung.

## Mulai di komputer lokal

Gunakan Node.js dan Bun. Versi yang diuji adalah Node 26.13.1 dan Bun 1.4.5. Jalankan `bun install`. Jika belum ada `PAYLOAD_SECRET` di `.env`, buat berkas baru dengan perintah berikut. Opsi `wx` mencegah penimpaan.

```sh
node -e "require('fs').writeFileSync('.env','PAYLOAD_SECRET='+require('crypto').randomBytes(32).toString('hex')+'\n',{flag:'wx'})"
```

Jalankan `bun run dev` untuk menyiapkan SQLite. Buka [situs](http://127.0.0.1:3000/) dan [dashboard](http://127.0.0.1:3000/admin/) sesuai port terminal. Buat akun pertama sebagai administrator sebelum membuka akses ke jaringan.

## Mengelola isi

- **Pengguna** — Amal membuat akun Ibu dengan peran Penulis. Penulis dapat menyunting dan menerbitkan tulisan serta mengunggah gambar. Hanya administrator dapat menghapus entri dan mengatur pengguna atau kontak.
- **Kontak** — Simpan email profesional dan URL profil yang disetujui. Kanal kosong disembunyikan.
- **Tulisan** — Simpan draf atau publikasikan agar tulisan muncul di situs. Gambar Media dapat diakses publik sejak diunggah, termasuk sampul draf.
- **Data akademik** — Sunting [portfolio.json](src/data/portfolio.json). Pertahankan ID dan atur pilihan Beranda lewat `featuredWorkIds`.

Cadangkan `portfolio.db` saat aplikasi berhenti, folder `media/` dan rahasia lokal secara privat. Hosting memerlukan penyimpanan persisten. Pengiriman email pemulihan akun belum dikonfigurasi.

## Pemeriksaan

`bun run lint src` · `bunx tsc --noEmit` · `bun test` · `bun run test:cms` (SQLite sementara) · `bun run build`

Setelah mengubah [konfigurasi CMS](src/payload.config.ts), jalankan `bun run payload generate:types` dan `bun run payload generate:importmap`.

[Arah produk](PRODUCT.md) · [Desain](DESIGN.md) · [Status](docs/STATUS.md) · [Panduan agent](AGENTS.md) · [Arsip](docs/archive/) · [Sumber bibliografi](docs/archive/PLAN-01-content.md#bukti-bibliografi)
