# Payload Admin untuk Ibu · Rencana implementasi 06.5A–D

> Untuk worker, gunakan superpowers:executing-plans jika tersedia. Ikuti daftar langkah hanya untuk paket yang dikirim Amal. Implementasi dikerjakan sendiri. Verifikasi dan keputusan penerimaan milik Amal.

**Tujuan** — Ibu dapat mengenali situsnya setelah login, menemukan tugas pertama, menyimpan perubahan dan melihat hasilnya tanpa pendampingan.

**Arsitektur** — Pertahankan Payload Admin di `/admin/`, formulir Payload, izin server dan login yang ada. Sesuaikan bahasa dan tema, ganti navigasi serta layar awal melalui konfigurasi admin, lalu perbaiki formulir dan pesan. Situs publik tetap terpisah.

**Stack** — Next.js 16.5.1 App Router, React 19, Payload 3.96.0, SQLite, Firebase Auth Emulator, Sass, Tailwind dan shadcn/ui yang tersedia, Bun dan Playwright.

**Rancangan** — [Persetujuan Amal](../specs/penyesuaian-payload-admin.md) · [Desain situs](../../../DESIGN.md) · [Prompt siap salin](serah-terima-mvp-06.5.md) · [Latihan lokal](../../UJI-MANUAL-MVP.md)

## Batas kerja dan urutan

- Mulai dari `dev` di repositori noveltis-portfolio. Acuan awal `9465f8b` beserta dokumen lokal 06.5. Periksa `git status --short --branch`, baca AGENTS.md, docs/STATUS.md, PRODUCT.md, DESIGN.md dan rancangan. Pertahankan pekerjaan lokal. Perubahan paket sebelumnya boleh belum di-commit.
- Kerjakan **A → B → C → D**. Setiap paket berakhir dengan laporan worker, tinjauan kode, verifikasi Amal, lalu keputusan Amal. Bila prasyarat dari paket sebelumnya belum tersedia, sebutkan berkas yang kurang. Jangan mengerjakan paket lain diam-diam.
- Sebelum mengedit, baca panduan relevan di `node_modules/next/dist/docs/app/`, terutama `getting-started/css.md`, `fonts.md`, `server-and-client-components.md` dan `api-reference/components/link.md`. Periksa tipe dan komponen Payload versi terpasang. Ikuti aturan komponen di AGENTS.md. Utamakan komposisi kontrol Payload dan komponen yang sudah ada. Hindari impor global Tailwind yang mengubah seluruh kontrol admin.
- Kode, komentar dan nama tes dalam bahasa Inggris. Teks untuk Ibu dalam bahasa Indonesia. Jangan ubah dependensi, skema tersimpan, izin, mekanisme autentikasi, rute publik, data, impor atau paket 07. Jangan ubah `node_modules`, layout dan halaman hasil generator, `importMap.js` atau `payload-types.ts` secara manual.
- Worker menulis tes atau skenario penerimaan dahulu. Catat hasil yang diharapkan dan yang belum diuji. Jangan menjalankan generator, lint, typecheck, tes, build, server, emulator, impor atau perintah database. Jangan commit, push, deploy, membuat branch/worktree atau memanggil agen lain.
- Perbarui `docs/STATUS.md` singkat per paket. Gunakan bagian format laporan [serah terima](serah-terima-mvp.md), abaikan prompt lama 01–04. Laporkan berkas, risiko, cakupan tes, perintah untuk Amal dan cara membatalkan perubahan paket. Keputusan commit tetap pada Amal.

## Fokus tinjauan

| Risiko | Bukti penerimaan |
| --- | --- |
| Terjemahan kembali ke Inggris atau gaya admin bocor ke publik | A1–A2, cek bahasa dan bandingkan halaman publik |
| Nama kosong, panjang, atau navigasi ganda | B1–B2, uji nama kosong dan panjang serta keyboard pada dua lebar |
| Akses Administrator hilang atau menu khusus terlihat oleh Pemilik | B3 dan D2, uji dua peran serta akun tak terdaftar |
| Judul berubah, tautan rusak atau media aktif terhapus | C1–C2, uji data tersimpan dan proteksi media |
| Formulir ditinggalkan atau gagal disimpan tanpa kejelasan | B2 dan D1, uji pembatalan, validasi, simpan dan hapus |

## 06.5A · Bahasa dan identitas visual

**Masukan** — `src/app/globals.css`, `src/app/(site)/layout.tsx`, bahasa `id` di `@payloadcms/translations/languages/id` dan `src/app/(payload)/layout.tsx` yang sudah memuat `custom.scss`.

**Berkas** — Ubah `src/payload.config.ts`, `src/app/(payload)/custom.scss` dan bagian A di `docs/UJI-MANUAL-MVP.md`. Tes di `src/lib/admin-language.test.ts`. Jika diperlukan, pisahkan konfigurasi bahasa ke `src/lib/admin-language.ts` agar dapat diuji tanpa inisialisasi Payload.

- [x] **A1.** Worker menulis tes `uses Indonesian for owner actions` terhadap konfigurasi bahasa yang benar-benar dipakai aplikasi. Periksa bahasa default, `Simpan`, `Batal`, `Hapus` dan `Keluar`. Tambahkan skenario melihat login, daftar dan formulir di browser berbahasa Inggris ke panduan manual.
- [x] Aktifkan bahasa Indonesia melalui `i18n.supportedLanguages` dan `fallbackLanguage`. Gunakan terjemahan bawaan, koreksi istilah yang masih asing pada alur Pemilik. Jangan mengubah bahasa konten tersimpan. Jika modul tidak dapat diimpor dari instalasi proyek, laporkan kepada Amal.
- [x] **A2.** Tetapkan tema terang admin. Gunakan warna gading `#FAF8F3`, teks `#252522`, permukaan `#F3EFE6`, aksen `#792E38` dan teks putih pada tombol utama. Muat Source Serif 4 untuk judul dan Source Sans 3 untuk isi dari aset lokal. Cakup formulir, fokus, tautan, tombol, dialog dan keadaan galat. Pastikan gaya berada dalam area admin.
- [x] **Amal** menjalankan generator dan pemeriksaan dasar di bawah. Jalankan `bun test src/lib/admin-language.test.ts`. Bandingkan login dan formulir dengan situs pada layar lebar dan sempit, termasuk preferensi sistem gelap. Bahasa dan tema konsisten, kontrol terbaca, situs publik tetap sama.

**Hasil untuk B** — Tema dan bahasa aktif di seluruh admin, tanpa perubahan navigasi atau alur autentikasi.

## 06.5B · Masuk, navigasi horizontal dan Dasbor

**Masukan** — A, `src/components/layout/site-header.tsx`, `site-nav.tsx`, `getSiteDisplayName` dalam `src/lib/academic-works.ts`, serta template `node_modules/@payloadcms/next/dist/templates/Default/index.js`.

**Berkas** — `src/payload.config.ts`, `src/app/(payload)/custom.scss`, `src/app/(payload)/admin/google-login.tsx` untuk presentasi saja. Tambahkan komposisi `admin-header.tsx` dan `admin-dashboard.tsx` di folder yang sama. Logika navigasi murni di `src/lib/admin-navigation.ts` dan `src/lib/admin-navigation.test.ts`. Catat skenario B di `docs/UJI-MANUAL-MVP.md`.

- [x] **B1.** Worker menulis tes untuk `activeAdminSection(pathname: string): "dashboard" | "profile" | "works" | null`. Cakup slash akhir opsional, `/admin/`, `/admin/globals/profile/`, daftar, buat dan edit di `/admin/collections/works/`. Rute lain dan nama mirip seperti `works-old` tidak mengaktifkan Karya. Uji kebijakan pintasan pada admin, owner dan peran tanpa akses.
- [x] Pertahankan tombol “Masuk dengan Google”, popup, status menunggu dan pesan kegagalan. Gunakan identitas situs pada layar login. Setelah masuk, baca nama Profil di server dengan izin pengguna, kedalaman nol dan data minimum. Gunakan nama situs bila kosong. Jangan meneruskan dokumen atau token ke komponen klien.
- [x] **B2.** Pasang header melalui `admin.components.header` dan ganti navigasi samping melalui `admin.components.Nav`. Periksa juga pemicu sidebar, ruang kosong dan AppHeader bawaan. Pertahankan tindakan dokumen, tombol Simpan, serta peringatan isian belum disimpan. Pastikan hanya ada satu navigasi utama yang dapat difokuskan.
- [x] Susun nama, Dasbor, Profil, Karya, Lihat situs dan Keluar sesuai rancangan. Gunakan rute internal Payload dan mekanisme transisi serta logout yang sudah ada. Nonaktifkan prefetch logout. Nama menuju Dasbor. Tandai bagian aktif dengan garis bawah, teks tebal dan penanda aksesibel. Lihat situs membuka `/` di tab baru dengan petunjuk bahwa hanya data tersimpan yang terlihat.
- [x] Pada layar sempit atau saat nama panjang, tampilkan Menu yang membuka daftar di bawah header, mendorong isi halaman, dan bisa ditutup dengan Escape sambil mengembalikan fokus. Cegah overflow horizontal. Uji pembatalan perpindahan saat formulir berubah.
- [x] **B3.** Gunakan `admin.components.views.dashboard` untuk mengganti isi beranda admin. Tampilkan “Selamat datang, Ibu.” untuk Pemilik, dua kelompok tugas sesuai tabel rancangan dan tombol Ubah profil, Tambah karya, Lihat daftar karya. Tautan tambah langsung ke `/admin/collections/works/create/`. Hilangkan pengulangan kartu koleksi. Tambahkan pintasan Akun dan Media khusus Administrator sesuai izin server. Tulisan tetap tersembunyi.
- [x] **Amal** menjalankan generator dan pemeriksaan dasar, lalu `bun test src/lib/admin-navigation.test.ts src/collections/Users.test.ts`. Uji login kedua peran, nama panjang dan kosong, seluruh tautan, tab baru, logout dan navigasi keyboard pada desktop serta ponsel. Periksa juga saat membuka formulir langsung lewat URL.

**Hasil untuk C** — Jalur dari Dasbor ke formulir bawaan berfungsi. Tidak ada sidebar ganda, akses yang hilang atau perluasan izin.

## 06.5C · Formulir Profil, Karya dan foto

**Masukan** — B, global `profile`, koleksi `works` dan `media` beserta validasi dan hook yang sudah ada.

**Berkas** — `src/globals/Profile.ts`, `src/collections/Works.ts`, `src/collections/Media.ts`, tes terkait `src/globals/Profile.test.ts` dan `src/collections/Works.test.ts`, serta `docs/UJI-MANUAL-MVP.md`. Gunakan `custom.scss` untuk penyesuaian terbatas.

- [ ] **C1.** Worker mendata tes yang sudah mencakup ID otomatis, lima jenis karya, urutan pilihan, foto dan media aktif. Tambahkan kasus yang belum tertutup. Tulis skenario Pemilik memilih jenis Buku, mengisi judul tanpa kolom opsional, mengubah judul, lalu menemukan buku lewat pencarian. ID dan fragmen publik tetap sama.
- [ ] Urutkan formulir baru mulai dari Jenis karya dan Judul. Sembunyikan ID publik dari Pemilik melalui presentasi admin tanpa menghapus nilainya dari dokumen, API atau impor. Pertahankan pembuatan otomatis, keunikan dan larangan perubahan ID. Batasi kolom sesuai jenis. Bedakan tahun kegiatan dari tahun terbit dan izinkan nilai opsional kosong. Pertahankan pencarian judul.
- [ ] **C2.** Pertahankan tab Identitas, Kontak, Pendidikan, Karier, Pelatihan dan Karya pilihan. Tampilkan petunjuk singkat untuk pengurutan, pengosongan dan batas tiga pilihan. Pastikan baris mudah dikenali dan daftar kosong dapat diisi kembali.
- [ ] Sediakan pengelolaan foto dari Profil menggunakan kontrol media Payload. Bedakan memilih, mengunggah, melepas dari Profil dan menghapus berkas. Pertahankan teks alternatif wajib, tujuan foto otomatis, batas Pemilik dan perlindungan media yang masih dirujuk.
- [ ] **Amal** menjalankan generator dan pemeriksaan dasar, lalu `bun test src/collections/Works.test.ts src/globals/Profile.test.ts`. Coba semua jenis karya, foto baru dan lama, pilihan keempat, urutan, penghapusan pilihan dan pengosongan kontak. Periksa hasil di jendela privat setelah memuat ulang.

**Hasil untuk D** — Seluruh perubahan tetap tersimpan melalui Payload dengan struktur data dan perilaku publik lama.

## 06.5D · Umpan balik, aksesibilitas dan penerimaan

**Masukan** — A–C, komponen formulir dan dialog Payload, `getFeaturedWorkHref` di `src/lib/academic-works.ts` serta panduan uji manual.

**Berkas** — Sesuaikan pesan dan gaya di berkas A–C yang diperlukan. Jika perlu, tambahkan komposisi `src/app/(payload)/admin/save-feedback.tsx`. Lengkapi `docs/UJI-MANUAL-MVP.md`, `README.md` dan tes terkait. Pertahankan `tests/public.spec.ts` sebagai regresi situs publik.

- [ ] **D1.** Worker mendokumentasikan skenario judul kosong, tahun tidak valid, URL tidak aman, foto tanpa teks alternatif dan galat simpan. Isian lain tetap ada, kesalahan menunjuk kolom dan tab yang benar, tidak ada konfirmasi sukses palsu. Tambah tes regresi untuk logika baru yang dapat diisolasi.
- [ ] Jelaskan sebelum menyimpan bahwa perubahan langsung tampil di situs. Pertahankan tombol Simpan mudah dijangkau. Setelah konfirmasi sukses dari Payload, sampaikan hasil dalam bahasa Indonesia dan sediakan jalan ke halaman publik yang sesuai. Gunakan pemetaan fragmen yang sudah ada untuk karya dan penghargaan. Saat menghapus satu karya, sebutkan judul di dialog dan uji pilihan Batal serta Hapus. Pastikan tidak ada dialog atau pesan ganda.
- [ ] **D2.** Periksa fokus keyboard, Escape, menu panjang, formulir dan dialog pada 360 px dan 1280 px, zoom 200%, serta preferensi pengurangan gerak. Perbaiki masalah dalam cakupan admin. Uji keluar saat ada perubahan, pembatalan, dan penolakan akun tanpa akses.
- [ ] Tambahkan bagian UAT tanpa petunjuk klik demi klik. Catat tugas, langkah pertama yang dipilih, titik ragu, bantuan yang diperlukan, hasil setelah reload dan setelah restart. Bedakan hasil Pemilik dan Administrator. Gunakan data latihan.
- [ ] **Amal** menjalankan pemeriksaan akhir dan UAT. Dari Dasbor, minta pengguna mengganti foto, menambah buku, mengganti judul, memilihnya di Beranda, melihatnya sebagai pengunjung lalu menghapusnya. Pastikan perubahan tetap benar setelah restart. Catat kegagalan beserta langkah reproduksi tanpa data pribadi.

**Selesai bila** — Amal menerima hasil uji Pemilik dan Administrator, regresi teknis lulus, dan kendala penggunaan yang tersisa dicatat. Keputusan lanjut ke paket 07 tetap pada Amal.

## Perintah verifikasi khusus Amal

Dari root proyek setelah tinjauan setiap paket, hentikan server dev. Gunakan pengaturan latihan di [panduan lokal](../../UJI-MANUAL-MVP.md). Jika konfigurasi, registrasi komponen atau tipe berubah, buat ulang berkas dengan perintah README. Periksa diff berkas hasil generator sebelum menilai galat tipe.

```sh
bun node_modules/payload/bin.js generate:types --disable-transpile
bun node_modules/payload/bin.js generate:importmap --disable-transpile
bun run lint
bun run typecheck
```

Jalankan tes paket yang dicantumkan di atas. Lint, tipe dan tes diharapkan keluar dengan status nol. Uji antarmuka yang memerlukan sesi dengan server dev dan emulator lokal sesuai panduan. Pada akhir D jalankan juga pemeriksaan lengkap dengan server dev berhenti dan port 3210 kosong.

```sh
bun run check
bun run build && bun run test:e2e
```

Playwright publik memakai server produksi lokal dan data sementara. Login emulator dinonaktifkan di produksi. Hasil Playwright publik tidak membuktikan keberhasilan login dan alur admin. Simpan bukti UAT secara terpisah. Setelah menerima setiap paket, Amal dapat meminta commit terbatas pada berkas paket tersebut.
