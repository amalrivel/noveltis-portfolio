# Stabilisasi tes MVP sebelum paket 07

Pada `dev`, Amal melaporkan 44 tes lulus dan 13 gagal dalam `bun run check`. Lint dan pemeriksaan tipe sudah melewati tahap sebelumnya. Kerjakan dua perbaikan di sarana uji dalam satu penugasan. Baca AGENTS.md, docs/STATUS.md dan periksa git status --short --branch. Pertahankan seluruh perubahan lokal paket 05 dan 06.

## 1. Siapkan skema setiap database SQLite uji

Sebelas tes gagal saat memasukkan akun awal karena SQLite melaporkan `no such table: users`. Works mengalami 3 kegagalan, Users 1, Posts 1 dan Profile 6. Setiap setup membuat database `:memory:` baru. Baca node_modules/@payloadcms/drizzle/dist/utilities/pushDevSchema.js baris 3–28. Cache proses membandingkan tabel dan lokal, sehingga skema yang sama dapat dilewati meski database berganti. Users dan Posts juga memakai susunan koleksi yang sama.

- Awali dengan tes regresi dua inisialisasi SQLite `:memory:` berurutan memakai setup yang sama. Buat akun di database pertama, tutup dan bersihkan, lalu pastikan database kedua dapat membaca tabel users dalam kondisi kosong dan membuat akun dengan identitas yang sama. Pastikan setiap setup yang berhasil selalu dibersihkan.
- Satukan helper withForcedSchemaPush yang sudah ada di src/lib/portfolio-import.test.ts dan src/lib/import-portfolio-cli.test.ts dalam satu modul khusus tes. Pakai juga di setupPayload pada src/collections/Works.test.ts, src/collections/Users.test.ts, src/collections/Posts.test.ts dan src/globals/Profile.test.ts.
- Setel PAYLOAD_FORCE_DRIZZLE_PUSH=true hanya selama inisialisasi database uji baru yang memerlukan tabel. Pulihkan nilai persis seperti semula dalam finally, termasuk menghapus variabel jika semula tidak ada. Pertahankan push: false saat membuka ulang database. Jangan mengaktifkannya secara global atau mengubah konfigurasi aplikasi. Jalankan inisialisasi yang mengubah environment secara berurutan.
- Pertahankan database terpisah per tes, isolasi unggahan, pembersihan, konfigurasi akses dan seluruh asersi lama.

## 2. Pisahkan kasus simulasi CLI

Di src/lib/import-portfolio-cli.test.ts baris 210–283, satu tes menjalankan tujuh proses CLI berurutan. Bun menghentikan proses setelah 5 detik saat kasus education-object. Asersi kode keluar null di baris 263 berasal dari kasus itu meski dilaporkan di bawah tes direktori media yang baru dimulai di baris 285.

- Daftarkan enam kasus sumber tidak valid sebagai enam tes mandiri dengan nama kasus yang jelas. Jadikan jalur media berupa berkas biasa tes mandiri ketujuh. Gunakan satu workspace sementara dan satu proses CLI per kasus, tunggu proses selesai dan bersihkan workspace dalam finally. Pertahankan pemeriksaan kode keluar, pesan validasi, ketiadaan status siap, serta kesamaan isi database, media dan berkas pengganti.
- Pertahankan tes direktori media yang belum ada, termasuk pemeriksaan ENOENT. Verifikasi terpisah akan menunjukkan apakah ada masalah lain. Pertahankan tes impor sekali dan skipped pada target yang sama. Jangan menaikkan timeout global, menerima kode keluar null, menonaktifkan tes atau melemahkan asersi.

## Batas dan serah terima

Batasi perubahan pada berkas tes, helper tes dan catatan singkat di docs/STATUS.md. Jangan mengubah implementasi CMS, CLI, akses, migrasi, halaman publik, dependensi atau skrip proyek. Jika ada dugaan masalah aplikasi, laporkan terpisah dengan bukti. Jangan menjalankan generator, lint, typecheck, tes, build, server, simulasi atau impor. Jangan menyentuh database atau unggahan nyata, commit, push, deploy, mendelegasikan atau memulai paket 07. Laporkan perubahan dan risiko yang belum diuji lalu berhenti untuk review.

## Verifikasi oleh Amal setelah review

Jalankan empat berkas CMS bersama agar kondisi lintas berkas teruji. Jalankan kedua berkas impor bersama. Setelah itu jalankan pemeriksaan penuh dengan pengaturan standar.

```sh
bun test src/collections/Works.test.ts src/collections/Users.test.ts src/collections/Posts.test.ts src/globals/Profile.test.ts
bun test src/lib/import-portfolio-cli.test.ts src/lib/portfolio-import.test.ts
bun run check
```

Periksa apakah tes sudah mencapai asersi fitur dan apakah ada kegagalan baru. Jumlah tes bertambah setelah pemisahan. Untuk melanjutkan verifikasi situs paket 06, gunakan build baru sebelum Playwright.
