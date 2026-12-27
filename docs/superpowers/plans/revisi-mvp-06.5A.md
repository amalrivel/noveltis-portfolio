# Revisi pertama 06.5A · Keterbacaan dan status kontrol

Kerjakan hanya revisi 06.5A di dev. Baca AGENTS.md, docs/STATUS.md, DESIGN.md, [rancangan](../specs/penyesuaian-payload-admin.md) dan [bagian A](2026-12-27-payload-admin.md). Periksa git status --short --branch. Pertahankan semua perubahan lokal. Ikuti batasan delegasi dan panduan Next.js lokal. Tulis kasus uji atau skenario penerimaan sebelum mengedit gaya.

## 1. Perjelas kolom dan tab yang bisa dipilih

- Di src/app/(payload)/custom.scss baris 253–266, kolom tanpa fokus memakai garis #DCD6CC pada latar #FAF8F3 dengan isi #F3EFE6. Rasio kontras garis terhadap kedua warna hanya 1,36 dan 1,26. Gunakan warna garis kontrol tersendiri dengan kontras minimal 3 banding 1 terhadap kedua permukaan. Pertahankan garis dekoratif yang lebih lembut. Periksa keadaan biasa dan saat penunjuk berada di atas kolom. Jangan hilangkan indikator fokus dan galat.
- Baris 243–250 hanya mengubah tab aktif dan hover. Periksa node_modules/@payloadcms/ui/dist/fields/Tabs/Tab/index.scss. Tombol yang belum dipilih masih bisa diklik dan mewarisi opacity 0.5. Gunakan teks dengan kontras minimal 4,5 banding 1 untuk tab yang tersedia, termasuk tab yang mengandung galat. Pertahankan garis aktif, penanda galat dan fokus. Uji tab Kontak dan Pendidikan saat Identitas terbuka.

## 2. Bedakan keadaan kontrol dan pemberitahuan

- Aturan tanpa layer pada baris 253–283 mengalahkan gaya bawaan dalam layer payload-default. Pertahankan perbedaan visual kolom disabled dan read-only. Periksa .field-type.read-only, .react-select.rs--is-disabled .rs__control serta input biasa. Contoh nyata adalah kolom Tujuan di Media. Jangan mengubah readOnly atau izin. Targetkan kontrol luar dropdown agar input pencarian internal tidak ikut mendapat bingkai atau fokus kedua.
- Baris 360–363 menimpa warna teks dan latar semua pemberitahuan, termasuk .toast-error, .toast-warning dan .toast-success. Bandingkan node_modules/@payloadcms/ui/dist/scss/toasts.scss dan providers/ToastContainer/index.js di paket UI yang sama. Biarkan warna status bawaan memakai palet yang sudah disesuaikan atau beri gaya per status dengan kontras cukup. Pertahankan ikon, teks dan tombol tutup. Jangan mengubah mekanisme penyimpanan atau membuat pemberitahuan baru.

## 3. Lengkapi bahasa dan bukti pemeriksaan

- Di src/lib/admin-language.ts, bagian dashboard masih mewarisi discardMessage yang menyebut “dashboard”. Pesan ini dipakai di node_modules/@payloadcms/next/dist/views/Dashboard/Default/ModularDashboard/useDashboardLayout.js. Gunakan kalimat Indonesia yang menyebut “Dasbor” dan pertahankan makna pembatalan perubahan tata letak. Tambahkan asersi melalui i18n.t("dashboard:discardMessage") di src/lib/admin-language.test.ts.
- Tes gaya saat ini hanya membaca teks SCSS. Periksa juga bahwa aset font yang dirujuk tersedia. Keberadaan token atau URL tidak membuktikan hasil render. Pertahankan pemuatan lokal dan jangan menambah dependensi.
- Perbarui bagian A docs/UJI-MANUAL-MVP.md untuk pemeriksaan aspek di atas, termasuk nama font yang benar-benar dipakai, status permintaan font di Network, menu Jenis karya, kolom Tujuan dan pesan berhasil/gagal. Catat kasus yang belum bisa direproduksi. Presentasi khusus login Google tetap dijadwalkan di 06.5B.

Jangan mengubah situs publik, navigasi, susunan formulir, autentikasi, skema, data atau izin. Jangan menjalankan generator, lint, typecheck, tes, build, server, emulator, simulasi atau impor. Jangan mengedit berkas hasil generator, memanggil agen lain, commit, push, deploy atau memulai 06.5B. Perbarui docs/STATUS.md dan laporkan perubahan per temuan, batasan dan perintah verifikasi untuk Amal. Berhenti untuk review.
