# Tinjauan kedua paket 01–04

Kirim blok berikut ke worker sebelumnya. Dasar tinjauan adalah perubahan lokal pada dev di atas 26a62eb. Temuan berasal dari pembacaan kode dan dependensi yang terpasang. Belum ada hasil eksekusi tes.

```text
Kerjakan revisi kedua paket 01–04 di dev tanpa menunggu verifikasi Amal. Ikuti AGENTS.md, spesifikasi dan batas penugasan sebelumnya. Pertahankan perbaikan sebelumnya. Tulis tes regresi lebih dulu. Jangan memanggil agen lain, menjalankan generator atau verifikasi, mengubah data nyata, commit, push atau meneruskan paket 05–07.

1. Lindungi media sebelum perubahan berkas di src/collections/Media.ts.
Saat ini Boolean(file) pada validateMediaTargets hanya mendeteksi unggahan baru. Periksa node_modules/payload/dist/uploads/generateFileData.js terutama shouldReupload dan parseUploadEditsFromReqOrIncomingData. Crop dan resize dari dashboard dapat memproses ulang file tanpa req.file. Lindungi media yang dirujuk oleh tulisan, draf atau versi dari seluruh perubahan berkas tersebut, termasuk operasi massal. Pertahankan pembaruan alt yang sah. Jangan mengandalkan beforeChange yang berjalan sesudah penghapusan berkas lama. Bila lookup target gagal, jangan mengubah semua error menjadi daftar kosong. Pertahankan penolakan yang sesuai dan hentikan penulisan jika status target tidak dapat ditentukan.
Tambahkan tes edit tanpa file baru pada media bersama, verifikasi respons penolakan, nama dan byte asli, serta referensi tetap utuh. Pastikan perubahan alt saja tetap dapat dilakukan oleh pihak berwenang.

2. Isolasi instans Payload di keempat berkas tes Posts, Users, Profile dan Works.
getPayload tanpa key menggunakan cache default. destroy menutup koneksi, tetapi tidak membuang entri cache pada versi terpasang. Gunakan new BasePayload().init({ config }) per setup atau key unik per instans, termasuk antartes dalam berkas yang sama. Nonaktifkan typescript.autoGenerate pada konfigurasi uji. Pertahankan database sementara dan direktori unggahan terisolasi. Pastikan pembersihan tetap terjadi ketika setup atau shutdown gagal. Jangan ubah konfigurasi aplikasi untuk menyesuaikan tes.

3. Koreksi tes izin tanpa melemahkan asersi.
Pada src/collections/Posts.test.ts sekitar baris 48, admin memiliki izin baca penuh. find biasa tidak otomatis memfilter status terbit. Periksa bahwa draf awal tersimpan sebagai draft dan query dengan filter eksplisit _status equals published menghasilkan nol. Setelah publikasi dan revisi draf, pertahankan pemeriksaan kedua versi dan penolakan aktor lain.
Pada src/collections/Users.test.ts sekitar baris 114, pisahkan pemeriksaan baca akun sendiri dari assert.rejects terhadap update. Kesalahan asersi dalam .then saat ini dapat dianggap sebagai penolakan yang berhasil. Periksa ID dan status 403 Forbidden secara terpisah.

Serahkan ringkasan perubahan per poin, berkas dan tes terkait, risiko yang tersisa serta perintah verifikasi Amal. Berhenti setelah revisi. Jangan menyatakan tes sudah lulus.
```
