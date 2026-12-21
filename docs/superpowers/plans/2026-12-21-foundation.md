# Fase 01 · Fondasi pengembangan

> Gunakan Superpowers Executing Plans atau Subagent Driven Development sesuai pilihan Amal.

**Tujuan** — Membuktikan instalasi bersih dan empat halaman publik dapat diuji tanpa data lokal.

**Arsitektur** — Bun 1.4.5 memasang dependensi dan menjalankan skrip. Next.js menyajikan build produksi. Payload membentuk skema SQLite khusus tes, Playwright membuka situs lokal.

[Rancangan](../specs/2026-12-21-foundation-design.md)

## Batasan dan fokus tinjauan

Pertahankan perubahan dev. Periksa salinan data, pengabaian file privat, tipe rute tanpa cache, isolasi server dan kegagalan HTTP. Migrasi produksi masuk Fase 02.

## 1. Repositori

- [x] Cadangkan portfolio.db dan package-lock.json secara privat, bandingkan dengan cmp.
- [x] Ubah .gitignore, lepas kedua file dari indeks dan pertahankan database lokal. Periksa git ls-files dan git check-ignore untuk SQLite, media, .env dan .env.example.
- [x] Pastikan bun install --frozen-lockfile berhasil tanpa package-lock.json.

## 2. Pemeriksaan lokal

- [x] Reproduksi kegagalan LayoutProps dari instalasi bersih. Tambahkan next typegen sebelum tsc --noEmit di package.json.
- [x] Ganti tests/example.spec.ts dengan tes empat halaman dan fokus karya. Pastikan tes mendeteksi HTTP 500 tanpa skema.
- [x] Konfigurasi playwright.config.ts dan skrip di scripts/ untuk server khusus dengan SQLite sementara dan rahasia acak. Tolak penggunaan ulang server. Pastikan tes lulus dan database proyek tidak berubah.

## 3. CI dan dokumentasi

- [x] Ganti contoh .github/workflows/playwright.yml dengan instalasi terkunci, lint, tipe, tes, build dan tes browser. Periksa sintaks dan jalankan urutan lokal dari salinan bersih.
- [x] Dokumentasikan environment di .env.example dan README.md, kriteria selesai dan keputusan. Perbarui docs/STATUS.md, tinjau git diff --check dan pisahkan perubahan lama saat menyiapkan commit.
