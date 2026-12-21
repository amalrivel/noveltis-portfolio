# Fondasi pengembangan

Amal menyetujui satu alur lokal dan CI untuk aplikasi saat ini. Pertahankan pekerjaan CMS di dev. Simpan salinan privat SQLite dan lockfile npm sebelum melepas keduanya dari indeks. Database dan unggahan lokal tetap tersedia.

## Pendekatan

Bun 1.4.5 dengan bun.lock mengikuti package.json, README, dan tes saat ini. Memilih npm akan memerlukan penyesuaian skrip Bun. Dua lockfile memerlukan sinkronisasi tambahan.

Gunakan SQLite sementara dengan skema Payload untuk tes browser atas build produksi. Menyalin database pribadi ke CI mengaitkan pengujian dengan data pengembang. Migrasi produksi tetap masuk Fase 02.

## Hasil

Instalasi terkunci, lint, pemeriksaan tipe dari instalasi baru, tes integrasi, build dan navigasi empat halaman dapat diulang. Dokumentasikan variabel lingkungan, alasan keputusan dan kriteria selesai. Tidak ada perubahan fitur, publikasi atau deployment.
