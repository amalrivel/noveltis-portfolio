# Revisi paket 01–04 sebelum migrasi

Kirim langsung ke worker yang mengerjakan paket 01–04 di `dev` pada dasar `26a62eb`. Amal menjalankan verifikasi setelah revisi dan tinjauan ulang.

```text
Langsung kerjakan revisi paket 01–04 yang belum di-commit di dev. Tidak perlu menunggu hasil verifikasi saya. Baca AGENTS.md, status, spesifikasi, rencana MVP dan panduan Next.js lokal yang relevan. Pertahankan perubahan lain. Ikuti batas penugasan sebelumnya. Jangan memanggil agen lain, menjalankan verifikasi atau generator, mengubah stack, menyentuh data nyata, commit, push atau mengerjakan paket 05–07.

Perbaiki temuan berikut dengan tes regresi terlebih dahulu.

1. src/globals/Profile.ts dan src/collections/Media.ts
Memilih gambar lama sebagai foto tidak boleh memberi Pemilik izin mengubah atau menghapus aset lama. Hilangkan penandaan otomatis yang mengubah hak akses dari afterChange. Pertahankan penanda untuk unggahan baru Pemilik. Pastikan Pemilik tetap bisa mengganti dan melepas foto. Lindungi file yang dipakai Tulisan saat penggantian file maupun penghapusan, termasuk referensi yang hanya ada di draf dan versi yang dapat dipulihkan. Uji gambar lama yang dipilih lalu dilepas, gambar bersama dan draf yang belum terbit. Periksa juga bahwa foto aktif tetap gambar dengan teks alternatif setelah perubahan Media.

Penting untuk berkas fisik: pada versi Payload terpasang, collections/operations/utilities/update.js memanggil deleteAssociatedFiles sebelum beforeValidate dan beforeChange. Tolak penggantian yang tidak sah sebelum operasi berkas terjadi. Terapkan pembatasan pada operasi tunggal dan massal. Tambahkan tes dengan direktori unggahan sementara yang terisolasi, pastikan isi berkas asli dan referensinya tetap utuh setelah penolakan. Jangan gunakan folder media proyek, termasuk pada tes penghapusan dengan disableLocalStorage. Periksa juga alur hapus pada versi terpasang.

2. src/globals/Profile.test.ts dan src/collections/Posts.test.ts
Daftarkan Works dalam konfigurasi tes yang memakai Profile. Jalankan skenario dengan skema uji konsisten. Perbaiki asersi admin agar pembacaan draft:true membuktikan judul draf terbaru dapat ditemukan. Periksa versi terbit secara terpisah. Uji penolakan pengunjung, owner dan author secara eksplisit. Pastikan penolakan terjadi karena izin atau validasi yang diharapkan, bukan kesalahan konfigurasi.

3. tests/public.spec.ts
Uji Posts dan versionsPosts secara terpisah. Periksa status HTTP, JSON, data dan alasan penolakan GraphQL. Perhatikan errors[].extensions.statusCode dari handler GraphQL Payload yang terpasang. Respons 500, HTML, query tidak valid atau field tidak dikenal harus menggagalkan tes. Pertahankan artikel terbit sebagai data uji.

4. src/collections/Works.ts dan src/globals/Profile.ts
Tampilkan cvYear juga untuk book sesuai BookEntry dan data JSON. Uji tahun kegiatan 2023 dan tahun terbit 2022 secara terpisah. Terapkan batas tiga featuredWorks di validasi server karena validate khusus menggantikan validasi bawaan. Uji bahwa empat pilihan valid ditolak dan tiga pilihan sebelumnya tidak berubah.

5. Tinjau statis kompatibilitas tipe setelah regenerasi, termasuk kolom opsional pada Profil serta data negatif yang sengaja tidak valid di Works.test.ts. Jangan melemahkan tipe produksi atau mengedit payload-types.ts secara manual. Perbarui README agar inisialisasi skema diarahkan ke /admin/ karena Beranda sudah tidak mengakses Payload. Jelaskan bahwa dashboard masih menyimpan perubahan di CMS sampai integrasi paket 06.

Tinjau diff akhir secara statis. Serahkan daftar perubahan dan tes per temuan, risiko tersisa dan perintah verifikasi untuk Amal. Tandai pemeriksaan yang belum dijalankan. Berhenti setelah revisi.
```
