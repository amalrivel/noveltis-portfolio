# Revisi paket 05 sebelum verifikasi Amal

Temuan berasal dari peninjauan statis di dev dan kode dependensi yang terpasang. Impor, simulasi dan tes belum dijalankan. Salin blok ini ke worker sebelumnya.

```text
Kerjakan revisi paket 05 saja di dev. Ikuti AGENTS.md, docs/STATUS.md, spesifikasi dan rencana MVP serta batas penugasan sebelumnya. Tulis tes regresi sebelum memperbaiki implementasi. Pertahankan perubahan lokal, halaman publik, portfolio.json dan public/novelti.webp. Jangan mengerjakan 11 kegagalan terdahulu, paket 06–07 atau mengubah stack. Jangan menjalankan generator, tes, build, simulasi atau impor, menyentuh database nyata, commit, push, deploy, atau memanggil agen lain. Amal menjalankan verifikasi.

1. Aktifkan transaksi yang benar-benar berfungsi untuk jalur impor dan tesnya. Baca node_modules/@payloadcms/db-sqlite/dist/index.js:103, node_modules/payload/dist/database/defaultBeginTransaction.js dan utilities/initTransaction.js. Tanpa transactionOptions, adapter mengembalikan null sehingga src/lib/portfolio-import.ts:541–544 selalu menolak impor pertama. Batasi perubahan konfigurasi pada proses yang memerlukannya. Gunakan SQLite berbasis berkas dalam direktori sementara untuk tes transaksi agar koneksi terpisah dan pembukaan ulang dapat diuji. Jangan menonaktifkan guard transaksi atau mengganti rollback dengan penghapusan data.

2. Gunakan req transaksi yang sama untuk pemeriksaan penanda dan data tujuan sebelum penulisan serta validasi terkait, termasuk kueri validasi publicId di Works.ts. payload.kv.has menggunakan req terpisah pada adapter ini. Pastikan impor tidak menimpa perubahan yang masuk setelah pemeriksaan awal. Bila sudah ditandai, kembalikan skipped tanpa bergantung pada keberadaan foto sumber. Pertahankan dua penerusan req di Profile.ts. Uji impor ulang setelah membuka ulang DB serta kegagalan setelah penulisan Profil sebelum penanda selesai. Pastikan tidak ada baris atau penanda parsial.

3. Ganti pembersihan berdasarkan selisih isi direktori di src/lib/portfolio-import.ts:322–350, 537–575. Batasi pembersihan hanya pada berkas yang pasti dibuat oleh percobaan impor itu. Lindungi foto sumber, file lama dengan nama sama, unggahan lain yang muncul bersamaan dan berkas dari transaksi yang berhasil. Uji kegagalan setelah unggahan sambil membuat berkas lain di direktori uji. Pastikan byte berkas lain tetap utuh dan tidak ada foto yatim dari impor gagal. Jika status commit tidak dapat dipastikan, utamakan keselamatan berkas dan laporkan kebutuhan pemulihan.

4. Samakan validasi simulasi dan tulis. Jangan cetak ready jika sumber gagal validasi atau tujuan belum siap. Periksa batas tiga karya pilihan, rankEffectiveDate, format email dan tanggal kalender. Tambahkan tes CLI dengan target sementara untuk sumber rusak, tujuan konflik, target terlarang dan simulasi sukses. Buktikan simulasi tidak mengubah isi database, skema atau media. Bedakan kegagalan pembacaan setelah commit dari kegagalan yang sudah di-rollback. Jangan menyarankan mengulang penulisan bila commit sudah berhasil.

5. Pertahankan tanggal kalender rankEffectiveDate, publicationDate dan registrationDate tanpa pergeseran hari. Payload mengembalikan string ISO sedangkan sumber memakai YYYY-MM-DD. Perbaiki pemetaan atau normalisasi yang terdokumentasi, pertahankan asersi kesetaraan isi dan tambahkan uji yang gagal jika hari berubah. Hindari menelan semua error pencarian foto sebagai foto kosong. Bedakan foto yang dilepas dari kegagalan baca.

6. Perbaiki panduan README. Gunakan target uji baru agar tidak menimpa hasil latihan sebelumnya. Pisahkan contoh membuat DB kosong dari menyalin cadangan, jangan sembunyikan kegagalan backup. Pastikan dashboard uji memakai direktori media terisolasi yang sama persis dengan skrip atau dokumentasikan prosedur pemeriksaan foto yang benar-benar memakai direktori itu. Jangan mengarahkan unggahan uji ke media proyek. Pertahankan larangan target asli.

Laporkan perubahan dan tes per temuan, dampak konfigurasi, risiko tersisa serta perintah verifikasi khusus paket 05 untuk Amal. Tandai yang belum diuji dan berhenti setelah revisi.
```
