# MVP Profil dan Karya Implementation Plan

> **For agentic workers:** Gunakan superpowers:executing-plans hanya untuk cakupan yang Amal kirim. Amal mendelegasikan secara manual. Jangan memanggil agen lain atau melanjutkan otomatis.

**Goal:** Ibu dapat mengelola profil dan karya sendiri dan melihat hasilnya pada kunjungan berikutnya.

**Architecture:** Pertahankan halaman Next.js dan komponen saat ini. Payload menyimpan satu profil, koleksi karya dan foto. Impor tervalidasi mendahului peralihan pembaca publik.

**Tech Stack:** Next.js 16.5.1, Payload 3.96.0, Firebase, Bun 1.4.5, SQLite lokal, Playwright. Keputusan stack produksi milik Amal.

**Spec:** [Rancangan yang disetujui](../specs/2026-12-26-mvp-profil-karya-design.md)

## Global Constraints

- Baca AGENTS.md, docs/STATUS.md, jalankan `git status --short`, baca PRODUCT.md, DESIGN.md, spesifikasi dan panduan relevan di node_modules/next/dist/docs/ sebelum menulis kode. Untuk cakupan MVP ikuti spesifikasi yang disetujui. Laporkan konflik baru.
- Gunakan kontrol Payload bawaan dan bahasa Indonesia di dashboard. Pertahankan desain publik, aksesibilitas, tampilan cetak dan dukungan tanpa JavaScript. Kode dan komentar berbahasa Inggris.
- Jaga pekerjaan yang sudah ada termasuk compose.yaml dan docs/STATUS.md. Jangan mengganti stack, memasang dependensi baru, menyentuh data nyata, kredensial, deployment atau konfigurasi layanan. Target Rp0 dengan data persisten ditangani Amal.
- Worker menulis tes dan implementasi. Amal menjalankan verifikasi. Kirim perintah, prasyarat dan hasil yang diharapkan, tandai yang belum dijalankan. Jika hasil tes awal diperlukan, tunggu hasil Amal. Jangan mengklaim lulus tanpa bukti.
- Jangan commit atau push tanpa instruksi Amal. Paket 01–04 menghasilkan satu diff dengan laporan terpisah per paket. Sertakan berkas hasil generator yang relevan setelah Amal menjalankan perintah yang disediakan. Tetap gunakan satu lockfile.

## Review Focus

1. Artikel lama yang sudah terbit tidak bocor melalui metadata, API atau versi (01).
2. Penulis lama dengan cookie aktif tetap ditolak setelah perubahan peran (02).
3. ID publik dan pilihan tetap benar ketika judul sama atau pilihan dihapus (04).
4. Impor ulang setelah penghapusan tidak menghidupkan kembali data (05).
5. Profil yang sengaja dikosongkan tidak memunculkan data JSON lama (06).

---

## Urutan dan cara meninjau

Amal menyerahkan [01 → 02 → 03 → 04](serah-terima-mvp.md) kepada satu worker di dev dalam satu penugasan. Tinjau hasil gabungan sebelum 05 → 06 → 07. Paket 07 dapat dimulai setelah peninjauan 01–04 jika Amal sudah menyiapkan konfigurasi. Sebelum mengirim tugas berikutnya, tinjau diff dan hasil tes bersama Amal. Jika worker memakai checkout berbeda, sertakan dokumen dan perubahan prasyarat yang sudah diterima.

**Pemeriksaan oleh Amal** dari root proyek dengan lingkungan uji README. Untuk 01–04 kumpulkan pemeriksaan per paket dan jalankan pemeriksaan umum sekali setelah 04. Gunakan perintah khusus di bawah, lalu `bun run check`. Untuk perubahan halaman jalankan `bun run build` lalu `bun run test:e2e` setelah build berhasil. Harapkan status keluar 0, tanpa kegagalan. Playwright menyiapkan SQLite sementara melalui scripts/e2e-server.ts. Gunakan lingkungan terpisah juga saat build. Jangan gunakan akun atau basis data produksi.

**Konvensi berkas** — Jalur relatif terhadap root. Tanda + berarti berkas baru. Setiap perubahan skema juga mencakup src/payload.config.ts, regenerasi src/payload-types.ts melalui `bun node_modules/payload/bin.js generate:types --disable-transpile` oleh Amal dan petunjuk penyiapan skema uji. Ikuti README untuk import map. Jika generator gagal, hentikan pemeriksaan tipe sampai berkas hasilnya sesuai skema. Gunakan Local API dengan `overrideAccess: false` pada pengujian izin dan pembacaan publik. Buat data uji dalam basis data sementara.

### 01 · Tutup Tulisan selama MVP

**Berkas** — src/app/(site)/page.tsx, src/app/(site)/tulisan/{page.tsx,[slug]/page.tsx}, src/components/layout/site-nav.tsx, src/collections/Posts.ts, src/lib/posts.ts.

**Tes dan sarana uji** — src/collections/Posts.test.ts, tests/public.spec.ts, scripts/e2e-server.ts.

**Kontrak** — Gunakan Posts lama. Hasil publik untuk /tulisan/ dan /tulisan/arsip-uji/ adalah HTTP 404.

- [ ] Tulis tes dahulu. Siapkan artikel terbit arsip-uji di database sementara saja. Ganti ekspektasi 200 untuk Tulisan. Uji daftar, detail, judul metadata, navigasi, sitemap, REST dan GraphQL termasuk versi. Pertahankan uji integritas draf internal dan fokus karya.
  Contoh asersi dalam skenario terkait — `expect(response?.status()).toBe(404); await expect(page.locator('a[href^="/tulisan/"]')).toHaveCount(0)`.
- [ ] Amal menjalankan `bun test src/collections/Posts.test.ts` dengan prasyarat tes yang disiapkan worker. Kegagalan awal yang dicari adalah artikel masih bisa dibaca publik. Untuk ekspor baru, bedakan kegagalan pemuatan modul dari kegagalan perilaku.
- [ ] Implementasikan perubahan minimum. Hentikan pemanggilan getPublishedPosts dari Beranda, daftar, detail dan generateMetadata sebelum akses data. Pertahankan kode tampilan untuk nanti. Hilangkan tautan, sembunyikan koleksi dari dashboard dan batasi seluruh operasi Posts serta versi ke admin saja. Pertahankan data, jangan ubah izin Media atau Users. Pastikan tes API membedakan penolakan akses dari server rusak.
- [ ] Amal mengulang perintah di atas dan pemeriksaan umum. Tiga halaman utama 200, kedua URL Tulisan 404, artikel uji tetap ada untuk admin dan tidak terungkap kepada publik. Uji kedua proyek Playwright.
- [ ] Serahkan diff dan bukti menurut [format laporan](serah-terima-mvp.md). Usulan commit setelah diterima — `hide posts across public routes and CMS`.

### 02 · Batasi akun MVP

**Berkas** — src/collections/{Users,Media}.ts, src/lib/firebase-cms-auth.ts, scripts/provision-cms-user.ts, src/app/(payload)/api/firebase-session/route.ts, README.md.

**Tes dan sarana uji** — +src/collections/Users.test.ts, src/collections/Posts.test.ts.

**Kontrak** — Tambahkan role owner dan ekspor canManagePortfolio: Access dari Users.ts untuk admin dan owner. Pertahankan admin dan author lama.

- [ ] Tulis tes dahulu. Uji matriks anonim, UID asing, author lama dengan sesi, owner dan admin. Uji email belum diverifikasi, penyedia selain Google, perubahan role setelah login dan penolakan modifikasi akun lewat API.
  Contoh asersi dalam skenario terkait — `assert.deepEqual(['admin','owner','author'].filter(isMvpRole), ['admin','owner'])`.
- [ ] Amal menjalankan `bun test src/collections/Users.test.ts src/collections/Posts.test.ts` dengan prasyarat tes yang disiapkan worker. Kegagalan awal yang dicari adalah author masih masuk atau owner ditolak. Untuk ekspor baru, bedakan kegagalan pemuatan modul dari kegagalan perilaku.
- [ ] Implementasikan perubahan minimum. Gunakan isMvpRole(role: unknown): boolean di pemeriksaan sesi dan dashboard. Periksa ulang UID dan peran dari database. Batasi pengelolaan akun ke admin, pertahankan pembacaan akun sendiri. Cabut izin Media Penulis. Perbarui provision untuk menetapkan owner eksplisit tanpa promosi massal. Uji login dan logout emulator.
- [ ] Amal mengulang perintah di atas dan pemeriksaan umum. Hanya admin dan owner bisa masuk. Owner tidak bisa menaikkan peran dan tidak mempunyai akses Tulisan. Akun lama tetap tersimpan.
- [ ] Serahkan diff dan bukti menurut [format laporan](serah-terima-mvp.md). Usulan commit setelah diterima — `restrict MVP sessions to admin and owner`.

### 03 · Profil dan foto

**Berkas** — +src/globals/Profile.ts, src/collections/Media.ts, src/types/portfolio.ts.

**Tes dan sarana uji** — +src/globals/Profile.test.ts.

**Kontrak** — Global profile memakai profile, contact, education, career, training dari PortfolioData. Gunakan canManagePortfolio. Media foto profil ditandai purpose=profile, media lama tidak otomatis ditandai.

- [ ] Tulis tes dahulu. Uji perubahan dan pengosongan semua kelompok, pengurutan, URL kontak salah, gambar dengan alt, penolakan PDF dan pembatalan hapus. Uji perlindungan media lama dan berkas bersama.
  Contoh asersi dalam skenario terkait — `assert.equal(saved.education.length, 0); assert.equal(saved.profile.photo, null)`.
- [ ] Amal menjalankan `bun test src/globals/Profile.test.ts` dengan prasyarat tes yang disiapkan worker. Kegagalan awal yang dicari adalah global belum terdaftar. Untuk ekspor baru, bedakan kegagalan pemuatan modul dari kegagalan perilaku.
- [ ] Implementasikan perubahan minimum. Petakan seluruh bidang dari tipe yang ada ke formulir Indonesia dengan daftar terurut. Validasi tahun dan tautan. Batasi pemilik pada foto profil, cegah perubahan penanda media lama. Izinkan melepas foto dan menghapus gambar yang tidak dirujuk. Lindungi file bersama. Pastikan pembatalan tidak menulis data dan kesalahan mempertahankan masukan.
- [ ] Amal mengulang perintah di atas dan pemeriksaan umum. Admin dan Pemilik dapat mengelola seluruh profil. Sesi anonim hanya membaca data publik. Foto dapat diganti tanpa menghapus berkas yang masih dirujuk.
- [ ] Serahkan diff dan bukti menurut [format laporan](serah-terima-mvp.md). Usulan commit setelah diterima — `add editable profile and protected profile photos`.

### 04 · Karya dan pilihan Beranda

**Berkas** — +src/collections/Works.ts, src/globals/Profile.ts, src/types/portfolio.ts, src/lib/academic-works.ts.

**Tes dan sarana uji** — +src/collections/Works.test.ts, src/lib/academic-works.test.ts.

**Kontrak** — Koleksi works dengan publicId tetap dan kind research | publication | book | copyright | award. Tambahkan featuredWorks terurut ke profile. Perluas PortfolioData dengan awards dan penanda publikasi mandiri, kompatibel dengan JSON lama.

- [ ] Tulis tes dahulu. Uji CRUD lima jenis, terbit langsung, dua judul sama, perubahan judul, ID duplikat, pengurutan, penghapusan pilihan, tahun kosong dan bukan empat digit, URL kosong dan skema tidak sah.
  Contoh asersi dalam skenario terkait — `assert.equal(edited.publicId, original.publicId); assert.notEqual(second.publicId, original.publicId)`.
- [ ] Amal menjalankan `bun test src/collections/Works.test.ts src/lib/academic-works.test.ts` dengan prasyarat tes yang disiapkan worker. Kegagalan awal yang dicari adalah koleksi belum tersedia. Untuk ekspor baru, bedakan kegagalan pemuatan modul dari kegagalan perilaku.
- [ ] Implementasikan perubahan minimum. Gunakan canManagePortfolio, judul wajib, kolom sesuai jenis berdasarkan spesifikasi dan URL HTTP(S) opsional. Pertahankan tahun kegiatan dan terbit terpisah. Tambahkan pemberi, tahun dan keterangan penghargaan. Cegah pilihan ganda dan bersihkan referensi saat hapus. Perbarui validasi dan getFeaturedWorks tanpa merusak data lama.
- [ ] Amal mengulang perintah di atas dan pemeriksaan umum. Semua jenis dapat dikelola. Penghapusan yang dibatalkan mempertahankan pilihan. Penghapusan yang berhasil tidak menyisakan referensi rusak.
- [ ] Serahkan diff dan bukti menurut [format laporan](serah-terima-mvp.md). Usulan commit setelah diterima — `manage works and ordered featured entries`.

### 05 · Impor dan pembaca CMS

**Berkas** — +scripts/import-portfolio.ts, +src/lib/portfolio-import.ts, +src/lib/portfolio.ts, src/lib/academic-works.ts, README.md.

**Tes dan sarana uji** — +src/lib/portfolio-import.test.ts.

**Kontrak** — importPortfolio(payload: Payload, source: PortfolioData): Promise<'imported' | 'skipped'> dan readPortfolio(payload: Payload): Promise<PortfolioData>. Gunakan fungsi validasi lama dan ID publik sebagai kunci.

- [ ] Tulis tes dahulu. Bandingkan hasil baca dengan sumber setelah normalisasi. Uji kegagalan di tengah proses, data tujuan sudah ada, ubah dan hapus lalu impor ulang. Pastikan semua halaman hasil Payload terbaca.
  Contoh asersi dalam skenario terkait — `assert.equal(data.research.length, 18); assert.deepEqual(data.featuredWorkIds, source.featuredWorkIds); assert.equal(await importPortfolio(payload, source), 'skipped')`.
- [ ] Amal menjalankan `bun test src/lib/portfolio-import.test.ts` dengan prasyarat tes yang disiapkan worker. Kegagalan awal yang dicari adalah fungsi impor belum ada. Untuk ekspor baru, bedakan kegagalan pemuatan modul dari kegagalan perilaku.
- [ ] Implementasikan perubahan minimum. Validasi sumber dan relasi sebelum menulis. Sediakan simulasi bawaan dan opsi tulis eksplisit untuk Amal. Gunakan transaksi dan penanda impor persisten. Tolak tujuan berisi data tanpa penanda. Petakan ulang relasi, foto, metadata, urutan dan ID. Dokumentasikan cadangan, pemulihan dan perintah dengan target uji eksplisit. Belum alihkan halaman.
- [ ] Amal mengulang perintah di atas dan pemeriksaan umum. Cocokkan 6 pendidikan, 10 karier, 2 pelatihan, 18 penelitian, 2 buku, 3 hak cipta dan 3 pilihan beserta seluruh rincian. Kegagalan tidak meninggalkan data parsial.
- [ ] Serahkan diff dan bukti menurut [format laporan](serah-terima-mvp.md). Usulan commit setelah diterima — `import portfolio once and verify CMS round trip`.

### 06 · Hubungkan situs publik

**Berkas** — src/app/(site)/{layout,page,profil/page,karya/page}.tsx, src/components/layout/{site-header,site-footer,site-nav}.tsx, src/lib/{portfolio,academic-works}.ts, scripts/e2e-server.ts.

**Tes dan sarana uji** — tests/public.spec.ts, +src/lib/portfolio.test.ts.

**Kontrak** — getPortfolio(): Promise<PortfolioData> memakai readPortfolio dari 05. Data baru tersedia pada permintaan berikutnya tanpa build ulang.

- [ ] Tulis tes dahulu. Isi database sementara dengan impor 05 sebelum payload.destroy(). Tambahkan data pembeda dari JSON serta penghargaan pilihan. Uji dua sesi, pengosongan, metadata, JSON-LD, tampilan cetak dan kedua jenis fragmen.
  Contoh asersi dalam skenario terkait — `await expect(page.locator(':target')).toBeFocused(); await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0)`.
- [ ] Amal menjalankan `bun test src/lib/portfolio.test.ts` dengan prasyarat tes yang disiapkan worker. Kegagalan awal yang dicari adalah halaman masih menampilkan isi JSON. Untuk ekspor baru, bedakan kegagalan pemuatan modul dari kegagalan perilaku.
- [ ] Implementasikan perubahan minimum. Alihkan seluruh pembaca ke CMS, hindari pembacaan database saat build dan cache lintas permintaan yang usang. Hapus fallback JSON. Sembunyikan bagian kosong, gunakan nama situs dan inisial. Tampilkan publikasi di kelompok penelitian dan penghargaan di Profil. Pertahankan anchor /karya/#… dan tambahkan /profil/#… untuk penghargaan.
- [ ] Amal mengulang perintah di atas dan pemeriksaan umum. Pengunjung terpisah melihat perubahan setelah muat ulang. Uji desktop dan mobile-no-js, fokus, :target, cetak, navigasi dan keadaan kosong. Bangun tanpa database proyek.
- [ ] Serahkan diff dan bukti menurut [format laporan](serah-terima-mvp.md). Usulan commit setelah diterima — `render public portfolio from Payload`.

### 07 · Login produksi dan serah terima

**Berkas** — src/lib/{firebase,firebase-cms-auth}.ts, src/app/(payload)/admin/google-login.tsx, src/app/(payload)/api/firebase-session/route.ts, scripts/provision-cms-user.ts, README.md.

**Tes dan sarana uji** — +src/lib/firebase-cms-auth.test.ts.

**Kontrak** — Pertahankan authenticateGoogleToken(payload: Payload, token: string) dan kontrak sesi 02. Gunakan konfigurasi Firebase yang Amal sediakan, tanpa kunci privat di klien.

- [ ] Tulis tes dahulu. Simulasikan mode pengembangan, produksi tanpa konfigurasi, emulator terkonfigurasi di produksi, token kedaluwarsa, UID asing dan sesi valid. Gunakan verifikator simulasi dalam tes saja.
  Contoh asersi dalam skenario terkait — `assert.equal(isEmulatorAuthEnabled(), false); assert.equal(await authenticateGoogleToken(payload, unknownUidToken), null)`.
- [ ] Amal menjalankan `bun test src/lib/firebase-cms-auth.test.ts` dengan prasyarat tes yang disiapkan worker. Kegagalan awal yang dicari adalah sesi valid hanya didukung emulator. Untuk ekspor baru, bedakan kegagalan pemuatan modul dari kegagalan perilaku.
- [ ] Implementasikan perubahan minimum. Pisahkan konfigurasi klien dan server. Tolak emulator di produksi dan autentikasi tanpa konfigurasi valid. Periksa Google, email, UID, peran dan kedaluwarsa pada endpoint dan pembacaan sesi. Dokumentasikan variabel tanpa rahasia, pemetaan UID, login, logout dan pemeriksaan pascarestart oleh Amal.
- [ ] Amal mengulang perintah di atas dan pemeriksaan umum. Tes simulasi lulus. Catat login nyata, persistensi dan persetujuan publikasi sebagai pemeriksaan terpisah milik Amal. Jangan melakukan deployment.
- [ ] Serahkan diff dan bukti menurut [format laporan](serah-terima-mvp.md). Usulan commit setelah diterima — `support configured Google login outside development`.
