# Paket 06 · Hubungkan situs publik ke Payload

Amal melaporkan build berhasil dan beberapa pemeriksaan gagal. Jumlah, jenis dan hubungan kegagalan tersebut dengan 11 kegagalan sebelumnya belum diketahui. Amal memilih melanjutkan implementasi paket 06. Keberhasilan impor dan kesetaraan data masih perlu dibuktikan pada salinan uji sebelum peralihan data nyata.

## Prompt siap salin

```text
Kerjakan paket 06 MVP saja di branch dev pada direktori kerja yang sama. Tujuannya agar perubahan Profil dan Karya yang disimpan Ibu terlihat oleh pengunjung pada permintaan berikutnya tanpa build ulang.

Baca AGENTS.md, docs/STATUS.md, jalankan git status --short --branch dan periksa perubahan lokal. Paket 01–04 ada di commit e32b31c. Paket 05 masih berupa perubahan lokal, termasuk berkas baru yang belum dilacak Git. Pertahankan semuanya. Pastikan src/lib/portfolio.ts berisi readPortfolio dan src/lib/portfolio-import.ts berisi importPortfolio. Jika prasyarat ini tidak tersedia, laporkan checkout yang kurang lengkap kepada Amal.

Baca PRODUCT.md, DESIGN.md, docs/superpowers/specs/2026-12-26-mvp-profil-karya-design.md dan bagian 06 serta ketentuan umum docs/superpowers/plans/2026-12-26-mvp-profil-karya.md. Gunakan superpowers:executing-plans untuk paket ini saja. Ikuti panduan Next.js terpasang di node_modules/next/dist/docs/app/, terutama api-reference/functions/connection.md, api-reference/functions/generate-metadata.md dan guides/json-ld.md.

1. Tulis tes terlebih dahulu di src/lib/portfolio.test.ts dan tests/public.spec.ts. Siapkan pengujian yang bisa membedakan hasil CMS dari JSON. Gunakan identitas, karya, kontak dan penghargaan pilihan khusus uji. Pertahankan tes penutupan Tulisan, termasuk artikel arsip, REST, GraphQL, sitemap dan 404.

2. Sesuaikan scripts/e2e-server.ts. Pertahankan SQLite sementara, rahasia acak dan pembersihan otomatis. Sebelum memuat konfigurasi Payload, tetapkan PAYLOAD_MEDIA_DIR di bawah direktori sementara dan aktifkan PORTFOLIO_IMPORT_TRANSACTIONS=1 untuk proses impor uji. Panggil importPortfolio dari paket 05 pada DB uji baru setelah skema siap dan sebelum payload.destroy(). Pastikan impor pertama berhasil. Tambahkan data pembeda melalui Payload. Teruskan database dan direktori media yang sama ke server Next, tanpa mengaktifkan transaksi khusus impor pada server. Jangan mengabaikan kegagalan impor atau menggantinya dengan data statis. Jangan membuat endpoint publik untuk memodifikasi data uji.

3. Tambahkan getPortfolio(): Promise<PortfolioData> di src/lib/portfolio.ts. Gunakan readPortfolio(payload) dengan aturan akses publik dari paket 05. Batasi pengambilan data ke server saat permintaan masuk, termasuk saat menghasilkan metadata. Hindari pembacaan DB saat build dan cache lintas permintaan yang membuat data lama tetap tampil. Pembacaan berulang dalam satu permintaan boleh disatukan. Bedakan CMS kosong dari galat baca. Jangan mengimpor otomatis saat pengguna membuka halaman atau saat aplikasi mulai.

4. Ganti pemanggilan getValidatedPortfolio() di src/app/(site)/layout.tsx, page.tsx, profil/page.tsx dan karya/page.tsx. Periksa src/components/layout/site-header.tsx, site-footer.tsx, site-nav.tsx serta src/lib/academic-works.ts. Gunakan data CMS untuk isi halaman, nama, foto dan alt, header, footer, judul dan deskripsi metadata, serta Person JSON-LD. Pertahankan URL kanonis dan pengamanan serialisasi JSON-LD. JSON tetap tersedia untuk impor dan tes. Jangan gunakan JSON sebagai cadangan tampilan, termasuk ketika CMS kosong atau gagal dibaca.

5. Pertahankan desain, rute, aksesibilitas, navigasi ponsel, dukungan tanpa JavaScript dan tampilan cetak. Gunakan komponen yang ada. Sembunyikan bagian, tautan, judul kelompok dan daftar isi yang kosong. Gunakan nama situs bila nama kosong dan inisial bila foto dilepas. Tampilkan Kontak di Beranda dan tautan menu Kontak hanya ketika ada email atau tautan akademik yang valid. Pertahankan kontak di footer bila tersedia. Jangan menampilkan data lama setelah penghapusan.

6. Pertahankan urutan karya pilihan dan ID publik. Tampilkan publikasi mandiri dengan label jelas dalam kelompok penelitian. Tampilkan penghargaan di Profil jika ada. Pertahankan tautan HTML langsung dari Beranda ke /karya/#… dan gunakan /profil/#… untuk penghargaan. Pastikan kedua sasaran dapat menerima fokus dan sorotan :target. Pertahankan rincian bibliografi, tahun kegiatan dan tahun terbit, serta tautan eksternal yang aman.

7. Siapkan bukti melalui tes bahwa setelah perubahan tersimpan, sesi pengunjung terpisah melihat pembaruan setelah muat ulang tanpa build atau restart. Cakup perubahan dan pengosongan profil, foto, kontak dan karya, penghapusan karya pilihan, metadata dan JSON-LD, kedua fragmen, tampilan cetak, serta proyek chromium dan mobile-no-js. Isolasi perubahan data agar tes tidak bergantung pada urutan. Dokumentasikan di README cara Amal menyiapkan skema dan impor pada target sementara sebelum membuka situs lokal. Jelaskan bahwa database dengan skema kosong tidak otomatis memuat kembali JSON.

Amal mengizinkan pengembangan setelah build berhasil meski beberapa tes gagal. Jangan menebak penyebab kegagalan, melemahkan tes, atau memperbaiki kegagalan lama di luar cakupan. Jika ada kendala dari paket 05, laporkan bukti dan dampaknya, lalu selesaikan bagian paket 06 yang independen. Jangan mengubah kontrak atau mekanisme impor untuk meloloskan tes.

Jangan menyentuh database, unggahan atau kredensial nyata. Jangan mengubah portfolio.json, public/novelti.webp, stack, dependensi, login, atau mengerjakan paket 07. Jangan menjalankan generator, lint, typecheck, tes, build, simulasi, impor atau server. Amal melakukan verifikasi sendiri. Jangan membuat branch atau worktree, memanggil agen lain, commit, push atau deploy.

Perbarui docs/STATUS.md secara singkat dan laporkan sesuai docs/superpowers/plans/serah-terima-mvp.md. Pisahkan perubahan paket 06 dari perubahan lokal paket 05. Sertakan perintah verifikasi untuk Amal, prasyarat, hasil yang diharapkan, cara memeriksa melalui dua sesi dan risiko tersisa. Tandai semua yang belum diuji. Berhenti untuk review.
```
