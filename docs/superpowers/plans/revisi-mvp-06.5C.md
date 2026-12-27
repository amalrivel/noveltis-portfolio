# Revisi pertama 06.5C · Tes, pengelolaan foto dan petunjuk Profil

Kerjakan hanya revisi 06.5C di branch dev. Baca AGENTS.md, docs/STATUS.md, DESIGN.md, [rancangan](../specs/penyesuaian-payload-admin.md) dan [rencana C1–C2](2026-12-27-payload-admin.md). Periksa git status --short --branch, panduan Next.js lokal dan kode Payload terpasang. Pertahankan semua perubahan lokal A–C. Perbarui skenario penerimaan sebelum mengubah antarmuka.

## 1. Perbaiki tipe tes konfigurasi

Di src/collections/Works.test.ts baris 496 dan src/globals/Profile.test.ts baris 970, pemanggilan description?.includes("CMS") belum aman. EntityDescription di node_modules/payload/dist/config/types.d.ts baris 1447 bisa berupa string, fungsi atau objek terjemahan. Simpan deskripsi ke variabel lokal, pastikan bertipe string dengan asersi yang mempersempit tipe, lalu periksa isinya. Pertahankan tujuan asersi. Di Works.test.ts baris 447–467, periksa juga pembacaan options pada jenis karya. Sempitkan tipe field dan opsi sebelum membaca value karena Payload menerima opsi string atau objek. Hindari memaksa tipe lewat any atau menghapus asersi.

## 2. Bandingkan tanggal dengan format yang sama

Di src/collections/Works.test.ts baris 401 dan 427, masukan tanggal pendek dibandingkan secara persis dengan hasil baca SQLite yang dinormalisasi ke ISO lengkap. Lihat node_modules/@payloadcms/drizzle/dist/transform/read/traverseFields.js baris 461–465. Gunakan nilai ISO UTC eksplisit. Pastikan tanggal hasil buat sesuai harapan lalu bandingkan lagi setelah jenis berubah. Pertahankan pemeriksaan kolom tersembunyi lainnya. Tes Local API ini belum membuktikan perilaku formulir browser.

## 3. Pastikan Pemilik dapat mengelola berkas dari Profil

Di src/globals/Profile.ts baris 178, petunjuk menyuruh Pemilik menghapus berkas lewat daftar Media. Dasbor Pemilik memang tidak memiliki pintasan Media. Kontrol upload saat foto terpilih menyediakan ikon edit dan lepas. Pemilih gambar yang tersedia menggunakan ListDrawer dengan disableBulkDelete dan disableBulkEdit. Lihat node_modules/@payloadcms/ui/dist/fields/Upload/RelationshipContent/index.js baris 140–156 dan elements/ListDrawer/DrawerContent.js baris 95–106 di paket yang sama.

- Sediakan jalur yang terlihat dari bagian Foto profil ke pengelolaan berkas yang diizinkan, termasuk setelah foto dilepas dan Profil disimpan. Gunakan kontrol atau tautan Payload yang tersedia. Jika memakai jalur bawaan, tunjukkan urutan tindakan yang benar-benar tersedia tanpa mengetik URL atau memilih ulang gambar untuk dijadikan foto aktif. Pertahankan perlindungan isian belum disimpan.
- Jelaskan cara mengganti gambar, melepasnya dari Profil dan menghapus permanen berkas yang sudah tidak dipakai. Gunakan petunjuk singkat sesuai kontrol sebenarnya. Jelaskan batas media lama khusus Pemilik. Jangan menambah pintasan Media di Dasbor Pemilik, mengubah izin server atau menghapus berkas otomatis.
- Di docs/UJI-MANUAL-MVP.md bagian C, tambahkan skenario Pemilik mengunggah foto latihan, menyimpan, mencoba menghapus saat aktif, melepas dan menyimpan, kemudian menjangkau serta menghapus berkas latihan yang sudah bebas referensi dari jalur Profil. Bedakan berkas latihan yang boleh dihapus dari media lama atau media bersama yang dilindungi. Pertahankan tes proteksi media.

## 4. Cocokkan petunjuk dan checklist dengan aplikasi

- Foto dan bidang kepakaran tampil di Beranda, lihat src/app/(site)/page.tsx baris 123 dan 189. Halaman publik /profil/ tidak merender keduanya. Koreksi src/globals/Profile.ts baris 151 dan docs/UJI-MANUAL-MVP.md baris 167. Setelah foto dilepas, periksa inisial N di Beranda dan keberadaan berkas di Media. Jangan mengubah halaman publik untuk memenuhi checklist.
- Di src/globals/Profile.ts baris 287, Pembimbing memakai text dengan hasMany. Payload menambahkan satu nama dengan Enter atau Tab, lihat node_modules/@payloadcms/ui/dist/elements/ReactSelect/index.js baris 133–142. Koma dapat menjadi bagian dari nama dan gelar. Tambahkan skenario dua pembimbing, salah satunya memiliki gelar dengan koma, lalu periksa dua entri setelah muat ulang.
- Di baris 194, jelaskan bahwa untuk menyembunyikan tautan akademik pengguna menghapus barisnya. Nama dan URL wajib selama baris masih ada. Gunakan bahasa Indonesia yang ringkas dan perbarui tes petunjuk bila perlu tanpa mengurangi cakupan.

## Batas dan laporan

Jangan mengubah skema, API, impor, autentikasi, izin, situs publik, navigasi, Dasbor, dependensi atau node_modules. Jangan mengedit payload-types.ts atau importMap.js secara manual. Keduanya sudah terlihat berubah di workspace. Ikuti AGENTS.md untuk komponen. Jangan menjalankan generator, lint, typecheck, tes, build, server, emulator, simulasi, impor atau perintah database. Jangan menyentuh data nyata, membuat branch atau worktree, memanggil agen lain, commit, push, deploy atau memulai D.

Perbarui docs/STATUS.md singkat. Laporkan perubahan per temuan, jalur pengelolaan berkas untuk kedua peran, berkas hasil generator yang terlihat berubah, risiko dan perintah verifikasi Amal. Pisahkan hasil inspeksi statis dari hasil pengujian yang belum dijalankan. Berhenti untuk review.
