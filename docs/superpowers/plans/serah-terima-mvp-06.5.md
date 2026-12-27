# Serah terima manual 06.5A–D

Kirim satu blok teks per penugasan mulai dari A. Setelah laporan worker ditinjau dan Amal menerima hasil verifikasi, kirim blok berikutnya. Setiap prompt dapat disalin sendiri. [Rencana dan perintah verifikasi](2026-12-27-payload-admin.md) · [Rancangan disetujui](../specs/penyesuaian-payload-admin.md)

## 06.5A · Bahasa dan identitas visual

```text
Kerjakan hanya paket 06.5A — Bahasa dan identitas visual.

Bekerjalah di repositori noveltis-portfolio yang sama pada branch dev. Baca AGENTS.md dan docs/STATUS.md, lalu periksa git status --short --branch dan perubahan lokal. Pertahankan pekerjaan sebelumnya termasuk berkas yang belum di-commit. Baca PRODUCT.md, DESIGN.md, panduan Next.js lokal yang relevan dan kedua dokumen ini.
- docs/superpowers/specs/penyesuaian-payload-admin.md
- docs/superpowers/plans/2026-12-27-payload-admin.md

Ikuti ketentuan umum, fokus tinjauan dan bagian paket ini dalam rencana. Tulis tes atau skenario penerimaan terlebih dahulu. Gunakan fasilitas Payload 3.96.0 yang terpasang. Kode dan komentar dalam bahasa Inggris, antarmuka dalam bahasa Indonesia.

Mulai dari hasil paket 01–06 pada dev dengan acuan 9465f8b dan dokumen lokal yang telah disetujui. Aktifkan bahasa Indonesia sebagai bahasa antarmuka Payload, termasuk saat bahasa browser Inggris. Periksa istilah pada tombol, formulir dan pesan. Terapkan tema terang dengan warna, font lokal, garis marun, kontras dan fokus sesuai DESIGN.md pada area admin, dari login sampai dialog. Pastikan gaya tidak bocor ke halaman publik. Jangan mengubah navigasi, isi Dasbor atau alur formulir pada paket ini.

Sertakan tes bahasa yang memeriksa konfigurasi yang digunakan aplikasi dan panduan pemeriksaan visual desktop serta ponsel. Rinci generator yang perlu dijalankan Amal.

Jangan mengubah situs publik, skema data tersimpan, izin server, autentikasi, dependensi atau berkas hasil generator secara manual. Jangan menjalankan generator, lint, typecheck, tes, build, server, emulator, simulasi, impor atau perintah database. Jangan menyentuh data nyata, membuat branch atau worktree, mendelegasikan, commit, push, deploy atau memulai paket berikutnya.

Perbarui docs/STATUS.md singkat. Laporkan berkas yang berubah, bukti per kriteria, risiko, hal yang belum diuji serta perintah verifikasi untuk Amal. Berhenti untuk review. Amal menjalankan verifikasi sendiri.
```

## 06.5B · Login, navigasi horizontal dan Dasbor

```text
Kerjakan hanya Paket 06.5B — Login, navigasi horizontal dan Dasbor Payload Admin.

Gunakan /home/amalrivel/workspace/noveltis-portfolio pada branch dev. Amal sudah memverifikasi 06.5A dan seluruh pemeriksaannya berhasil. Pertahankan hasilnya, termasuk berkas lokal yang belum di-commit. Jangan reset, stash atau pindah branch.

Baca AGENTS.md dan docs/STATUS.md, lalu periksa git status --short --branch dan perubahan terkait. Baca PRODUCT.md, DESIGN.md, panduan Next.js lokal yang relevan dan kedua dokumen berikut.
- docs/superpowers/specs/penyesuaian-payload-admin.md
- docs/superpowers/plans/2026-12-27-payload-admin.md, khususnya batas kerja, fokus tinjauan dan B1–B3

Tujuan utama
Begitu masuk, Ibu langsung mengenali situsnya dan tahu cara mengubah profil atau menambah karya tanpa perlu memahami istilah CMS. Gunakan Payload Admin 3.96.0 yang sudah terpasang. Pertahankan bahasa Indonesia, tema terang, warna dan font lokal 06.5A. Ikuti pola header dan navigasi situs publik tanpa mengubah situs publik. Tulis kode, komentar dan nama tes dalam bahasa Inggris.

B1 — Tes dan layar masuk
- Tulis tes di src/lib/admin-navigation.test.ts sebelum implementasi. Buat logika murni di src/lib/admin-navigation.ts. Uji activeAdminSection(pathname) yang mengembalikan "dashboard", "profile", "works" atau null. Cakup rute dengan dan tanpa slash akhir, Dasbor, Profil, daftar, tambah dan edit Karya, rute lain serta nama mirip seperti works-old. Uji kebijakan pintasan untuk owner, admin dan pengguna tanpa akses.
- Sesuaikan presentasi src/app/(payload)/admin/google-login.tsx dengan identitas situs. Pertahankan tombol “Masuk dengan Google”, popup, status menunggu, penanganan kegagalan, pembuatan sesi dan pengalihan setelah login. Jangan mengubah alur autentikasi.
- Setelah login, baca hanya nama lengkap Profil di server dengan konteks pengguna aktif, overrideAccess: false dan depth: 0. Gunakan getSiteDisplayName dari src/lib/academic-works.ts dengan nilai yang aman bila nama null, kosong atau hanya spasi. Teruskan hanya data tampilan minimum ke klien. Jangan meneruskan dokumen lengkap atau token.

B2 — Navigasi
- Periksa template node_modules/@payloadcms/next/dist/templates/Default/index.js dan tipe Payload terpasang. Gunakan admin.components.header dan admin.components.Nav di src/payload.config.ts. Susun admin-header.tsx di src/app/(payload)/admin/ dan batasi gaya di custom.scss area admin.
- Tampilkan satu navigasi utama dalam urutan nama pemilik, Dasbor, Profil, Karya, Lihat situs ↗, Keluar. Nama dan Dasbor menuju /admin/. Profil menuju /admin/globals/profile/. Karya menuju /admin/collections/works/. Tandai bagian aktif dengan garis bawah, teks tebal dan penanda aksesibel, termasuk saat menambah atau mengedit karya.
- Hilangkan sidebar, pemicunya dan ruang kosongnya. Pastikan tidak ada navigasi ganda yang bisa menerima fokus. Pertahankan tindakan dokumen pada AppHeader, tombol Simpan dan peringatan perubahan belum disimpan. Gunakan mekanisme navigasi dan logout Payload. Jangan melakukan prefetch logout.
- Lihat situs membuka / di tab baru tanpa menutup formulir. Jelaskan bahwa pengunjung hanya melihat perubahan yang sudah disimpan.
- Saat lebar terbatas atau nama panjang, tampilkan tombol Menu. Daftar terbuka di bawah header dan mendorong isi halaman. Dukung keyboard, aria-expanded dan Escape yang mengembalikan fokus ke tombol Menu. Hindari gulir horizontal.

B3 — Dasbor
- Gunakan admin.components.views.dashboard dan admin-dashboard.tsx untuk mengganti isi awal. Tampilkan “Selamat datang, Ibu.” khusus Pemilik. Gunakan sapaan netral untuk Administrator.
- Tampilkan dua kelompok tugas berikut. Susun berurutan di ponsel dan hilangkan daftar koleksi bawaan yang berulang.
  1. Profil saya — Foto, biografi, kontak, pendidikan, karier, pelatihan, dan karya pilihan di Beranda. Tombol “Ubah profil” langsung membuka /admin/globals/profile/.
  2. Penelitian dan karya — Penelitian, publikasi mandiri, buku, hak cipta, dan penghargaan. Tombol “Tambah karya” langsung membuka /admin/collections/works/create/ dan “Lihat daftar karya” membuka /admin/collections/works/.
- Tampilkan pintasan Akun dan Media hanya untuk Administrator sesuai izin server. Pertahankan akses foto Pemilik melalui Profil. Tulisan tetap tersembunyi. Jangan menata ulang formulir atau mengubah izin.

Dokumentasi dan penyerahan
- Tambahkan bagian B di docs/UJI-MANUAL-MVP.md untuk login kedua peran, akun tanpa akses, nama kosong dan panjang, semua tautan, akses langsung lewat URL, fokus keyboard, menu ponsel, tab baru, pembatalan navigasi saat ada isian belum disimpan, Simpan dan Keluar. Cakup desktop 1280 px, ponsel 360 px dan zoom 200%. Sertakan percobaan menemukan cara mengubah profil dan menambah karya tanpa memberi petunjuk letak tombol.
- Perbarui docs/STATUS.md singkat. Tandai implementasi belum diverifikasi Amal.
- Jangan mengubah situs publik, dependensi, skema, data, izin server, autentikasi atau berkas hasil generator secara manual. Jangan menjalankan generator, lint, typecheck, tes, build, server, emulator, simulasi, impor atau perintah database. Jangan membuat branch atau worktree, memanggil agen lain, commit, push, deploy atau memulai 06.5C.
- Laporkan berkas yang berubah, bukti statis per B1–B3, risiko, hal yang belum diuji, cara membatalkan perubahan khusus B tanpa merusak A dan perintah verifikasi untuk Amal sesuai rencana, termasuk bun test src/lib/admin-navigation.test.ts src/collections/Users.test.ts. Berhenti untuk review. Amal menjalankan seluruh verifikasi sendiri.
```

## 06.5C · Formulir Profil, Karya dan foto

```text
Kerjakan hanya Paket 06.5C — Formulir Profil, Karya dan foto di Payload Admin.

Gunakan /home/amalrivel/workspace/noveltis-portfolio pada branch dev. Amal sudah memverifikasi 06.5A dan 06.5B. Pertahankan seluruh perubahan lokal, termasuk berkas yang belum di-commit. Jangan reset, stash atau berpindah branch.

Baca AGENTS.md dan docs/STATUS.md, lalu periksa git status --short --branch dan perubahan terkait. Baca PRODUCT.md, DESIGN.md, panduan Next.js lokal yang relevan dan dua dokumen berikut.
- docs/superpowers/specs/penyesuaian-payload-admin.md
- docs/superpowers/plans/2026-12-27-payload-admin.md, khususnya batas kerja dan C1–C2

Tujuan
Ibu dapat mengelola profil, foto dan kelima jenis karya tanpa bantuan teknis. Gunakan kontrol bawaan Payload 3.96.0 dan pertahankan bahasa, tema, Dasbor, navigasi serta perlindungan isian dari paket sebelumnya. Gunakan bahasa Indonesia sederhana untuk Ibu dan bahasa Inggris untuk kode, komentar serta nama tes.

Sebelum mengedit
Periksa src/collections/Works.ts, src/globals/Profile.ts dan src/collections/Media.ts beserta hook, validasi dan tesnya. Petakan cakupan src/collections/Works.test.ts dan src/globals/Profile.test.ts. Tulis skenario penerimaan di bagian C docs/UJI-MANUAL-MVP.md dan tambahkan tes regresi untuk perilaku yang belum tercakup sebelum implementasi. Hindari menduplikasi tes yang sudah ada. Bedakan pengujian data melalui Local API dari pemeriksaan antarmuka di browser.

C1 — Formulir dan daftar Karya
- Dari Tambah karya, dua kolom pertama adalah Jenis karya dan Judul. Pemilik dapat menyimpan buku dengan dua kolom itu saja.
- Sembunyikan publicId dari formulir Pemilik melalui presentasi admin. Pertahankan fungsi Administrator serta nilai ID di dokumen, API dan impor. Jaga pembuatan otomatis, keunikan, penolakan perubahan ID dan kestabilan tautan ketika judul diedit. Jangan melemahkan validasi atau menyembunyikan data dari pembaca situs.
- Tampilkan kolom yang relevan untuk Penelitian, Publikasi mandiri, Buku, Hak cipta dan Penghargaan. Bedakan Tahun kegiatan dari Tahun terbit. Jelaskan kolom opsional seperlunya. Pertahankan validasi tahun dan tautan eksternal. Hindari hilangnya data lama karena perubahan tampilan.
- Pertahankan pencarian berdasarkan judul. Siapkan skenario Pemilik membuat buku tanpa data opsional, memilihnya untuk Beranda, mencatat tujuan tautan publik, mengganti judul, mencari judul baru dan memastikan tautan lama tetap menuju karya yang sama.

C2 — Profil, Karya pilihan dan foto
- Pertahankan enam tab Identitas, Kontak, Pendidikan, Karier, Pelatihan dan Karya pilihan. Buat label baris mudah dikenali dan petunjuk singkat untuk menambah, mengurutkan, menghapus serta mengisi ulang daftar kosong. Jelaskan cara mengosongkan kontak dan dampaknya di situs.
- Pertahankan maksimal tiga karya pilihan yang berbeda, urutan Beranda dan pembersihan referensi saat karya dihapus. Jelaskan perbedaan melepas pilihan dari Beranda dan menghapus karya dari koleksi.
- Dari Profil, pastikan Pemilik dapat memilih gambar lama, mengunggah gambar baru, mengganti foto, melepas foto dan menjangkau pengelolaan media yang diizinkan. Jelaskan bahwa melepas foto tidak menghapus berkas. Jangan menambah pintasan Media ke Dasbor Pemilik.
- Pertahankan teks alternatif wajib, validasi gambar, tujuan otomatis untuk unggahan baru Pemilik, batas pengelolaan media lama dan perlindungan berkas yang masih dipakai Profil, tulisan, draf atau riwayat versi. Jangan mengubah hak akses untuk memudahkan tampilan.

Penerimaan
Bagian C harus mencakup Pemilik dan Administrator, kelima jenis karya, kasus buku minimal, pencarian, ID dan tautan stabil, daftar kosong yang diisi ulang, kontak kosong, urutan dan pilihan keempat, pelepasan pilihan, penghapusan karya latihan serta alur foto lama dan baru. Sertakan pemeriksaan setelah simpan dan muat ulang di jendela pengunjung tanpa sesi admin. Gunakan data latihan saja untuk skenario Amal. Periksa keterbacaan dan akses keyboard dalam skenario desktop 1280 px dan ponsel 360 px.

Batas kerja
Utamakan tiga berkas konfigurasi di atas, tes terkait dan dokumentasi. Gunakan src/app/(payload)/custom.scss hanya untuk penyesuaian terbatas di admin. Ikuti AGENTS.md untuk komponen baru. Jangan mengubah situs publik, struktur data tersimpan, API, impor, izin server, autentikasi, dependensi atau berkas hasil generator secara manual. Pertahankan Tulisan tetap tersembunyi. Umpan balik setelah simpan, dialog hapus khusus dan penerimaan akhir masuk 06.5D.

Jangan menjalankan generator, lint, typecheck, tes, build, server, emulator, simulasi, impor atau perintah database. Jangan menyentuh data nyata, mengedit node_modules, membuat branch atau worktree, memanggil agen lain, commit, push, deploy atau memulai paket berikutnya.

Perbarui docs/STATUS.md singkat sebagai menunggu review dan verifikasi Amal. Laporkan berkas yang berubah, bukti statis per C1–C2, cakupan tes lama dan baru, risiko, hal yang belum diuji, cara membatalkan perubahan C tanpa merusak A–B serta perintah verifikasi untuk Amal sesuai rencana, termasuk bun test src/collections/Works.test.ts src/globals/Profile.test.ts. Berhenti untuk review. Amal menjalankan verifikasi sendiri.
```

## 06.5D · Umpan balik dan penerimaan

```text
Kerjakan hanya paket 06.5D — Umpan balik dan penerimaan.

Bekerjalah di repositori noveltis-portfolio yang sama pada branch dev. Baca AGENTS.md dan docs/STATUS.md, lalu periksa git status --short --branch dan perubahan lokal. Pertahankan pekerjaan sebelumnya termasuk berkas yang belum di-commit. Baca PRODUCT.md, DESIGN.md, panduan Next.js lokal yang relevan dan kedua dokumen ini.
- docs/superpowers/specs/penyesuaian-payload-admin.md
- docs/superpowers/plans/2026-12-27-payload-admin.md

Ikuti ketentuan umum, fokus tinjauan dan bagian paket ini dalam rencana. Tulis tes atau skenario penerimaan terlebih dahulu. Gunakan fasilitas Payload 3.96.0 yang terpasang. Kode dan komentar dalam bahasa Inggris, antarmuka dalam bahasa Indonesia.

Pastikan hasil 06.5A sampai 06.5C tersedia. Selesaikan alur simpan, validasi dan hapus. Beri tahu bahwa perubahan langsung tampil, tampilkan konfirmasi setelah berhasil beserta jalan ke hasil publik, arahkan pengguna ke kolom dan tab bermasalah tanpa kehilangan isian, dan sebutkan judul karya saat mengonfirmasi penghapusan. Pertahankan peringatan ketika meninggalkan formulir dan tindakan Batal. Hindari pesan ganda.

Lengkapi dukungan keyboard, fokus, Escape, layar sempit, zoom dan pengurangan gerak. Tambahkan tes untuk logika baru serta skenario UAT dalam docs/UJI-MANUAL-MVP.md dan tautkan dari README.md. Bedakan pengujian manual kedua peran lewat emulator dari regresi Playwright situs publik. Jangan melemahkan tes, menambah akses khusus pengujian atau mengaktifkan emulator pada produksi. Laporkan prasyarat, perintah dan kriteria penerimaan akhir untuk Amal.

Jangan mengubah situs publik, skema data tersimpan, izin server, autentikasi, dependensi atau berkas hasil generator secara manual. Jangan menjalankan generator, lint, typecheck, tes, build, server, emulator, simulasi, impor atau perintah database. Jangan menyentuh data nyata, membuat branch atau worktree, mendelegasikan, commit, push, deploy atau memulai paket berikutnya.

Perbarui docs/STATUS.md singkat. Laporkan berkas yang berubah, bukti per kriteria, risiko, hal yang belum diuji serta perintah verifikasi untuk Amal. Berhenti untuk review. Amal menjalankan verifikasi sendiri.
```
