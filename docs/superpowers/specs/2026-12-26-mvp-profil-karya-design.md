# MVP situs pribadi Dr. Novelti

Disetujui Amal · [Rencana implementasi](../plans/2026-12-26-mvp-profil-karya.md)

## Tujuan dan batas

Amal ingin segera memberikan situs yang bisa Ibu kelola sendiri sekaligus menjadikannya portofolio pengembangan aplikasi. Ukuran keberhasilan pertama adalah Ibu bisa masuk dengan Google, memperbarui profil, menambahkan karya, lalu melihat hasilnya di situs tanpa bantuan Amal atau penerapan ulang aplikasi.

Pertahankan desain, struktur dan alamat Beranda, Profil, Penelitian & Karya serta Kontak di Beranda. Tunda Tulisan, draf, peninjauan sebelum terbit dan unggahan dokumen karya. Hindari perubahan tampilan yang tidak diperlukan, input ulang data dan ketergantungan rutin pada pengembang.

## Pilihan pendekatan

Amal memilih melanjutkan proyek Next.js dan Payload yang ada untuk mempercepat peluncuran dan memanfaatkan autentikasi serta halaman publik yang sudah tersedia. Konsekuensinya, sumber data dan izin lama perlu disesuaikan. Membangun ulang memberi kebebasan memilih fondasi baru dengan biaya mengulang pekerjaan yang sudah berfungsi.

Untuk dashboard, Amal memilih menyederhanakan Payload. Dashboard bawaan tanpa penyesuaian lebih cepat disiapkan tetapi menampilkan fitur yang belum dibutuhkan. Dashboard khusus memberi kendali tampilan lebih besar dan menambah pemeliharaan. Gunakan formulir bawaan, label dan petunjuk berbahasa Indonesia serta menu sesuai peran.

## Pengalaman Ibu

1. Masuk dengan Google. Hanya UID yang telah didaftarkan mendapat akses sesuai peran. Tidak ada pendaftaran publik.
2. Buka Profil untuk mengubah identitas, jabatan, afiliasi, biografi, rincian akademik, kepakaran, foto beserta teks alternatif, pendidikan, karier, pelatihan dan kontak. Ibu dapat menambahkan, mengganti dan menghapus isi maupun entri daftar.
3. Buka Karya untuk menambah, menyunting atau menghapus penelitian, publikasi ilmiah, buku, hak cipta dan penghargaan. Tautan eksternal bersifat opsional. Ibu dapat memilih dan mengurutkan karya untuk Beranda.
4. Simpan untuk menerbitkan langsung. Tampilkan kesalahan di dekat kolom terkait dan pertahankan masukan bila gagal. Minta konfirmasi sebelum menghapus. Halaman publik harus mencerminkan penyimpanan yang berhasil pada permintaan berikutnya.

## Keputusan teknis yang disetujui

- Karya pilihan tetap mengarah ke entri di halaman Karya. Jika Ibu memilih penghargaan, tautkan langsung ke entri di `/profil/#…` dengan fokus dan sorotan yang sama. Uji keduanya pada ponsel dan desktop.
- Gunakan satu profil global di Payload dengan daftar yang bisa disusun ulang dan satu koleksi Karya dengan kolom sesuai jenis. Profil kosong tetap dapat diisi kembali. Sembunyikan bagian kosong, gunakan inisial bila foto kosong dan nama situs bila nama kosong. Jangan menampilkan kontak atau tautan kosong.
- Ikuti bidang dalam `src/types/portfolio.ts`. Pertahankan publikasi yang terkait penelitian dalam entri yang sama. Untuk publikasi mandiri gunakan rincian bibliografi yang sama tanpa mewajibkan data penelitian. Beri label yang jelas di kelompok penelitian. Tempatkan penghargaan (nama, pemberi, tahun, keterangan dan tautan opsional) bersama riwayat di Profil jika ada. Kedua jenis ini belum memiliki kelompok tersendiri di data lama.
- Gunakan judul wajib untuk karya, tahun empat digit bila diketahui, serta URL HTTP atau HTTPS yang valid. Bedakan tahun kegiatan dan tahun terbit. Pertahankan urutan, format tahun yang belum diketahui dan tampilan cetak. ID publik harus unik dan tetap saat judul diedit. Hapus referensi karya pilihan saat karya dihapus.
- Tambahkan peran Pemilik khusus Ibu dengan izin profil, karya dan foto profil. Amal mengelola akun sebagai Administrator dan juga bisa mengelola konten. Tetapkan peran secara eksplisit berdasarkan akun terdaftar. Jangan otomatis menaikkan hak semua Penulis. Batasi izin di server dan API. Izinkan penghapusan foto profil tanpa menghapus media yang masih dipakai konten lain. Batasi unggahan profil ke gambar.
- Sembunyikan Tulisan dari dashboard MVP, navigasi, Beranda dan peta situs. Kembalikan 404 untuk daftar dan detail, hentikan kueri tulisan di Beranda, tutup akses publik melalui API dan pertahankan kode serta data lama. Jangan memberikan akses editorial Tulisan ke Pemilik.
- Alihkan semua pembaca profil dan karya ke Payload termasuk header, footer, metadata dan data terstruktur. Pertahankan tautan langsung dari Beranda ke /karya/#… beserta fokus dan sorotan. Jangan mengembalikan isi lama dari JSON ketika Ibu mengosongkan data.

## Peralihan data dan pemeriksaan

Usulan awal adalah mengimpor `src/data/portfolio.json` sekali pada basis data yang sudah disiapkan. Gunakan salinan untuk latihan. Cocokkan semua bidang, urutan, ID, foto, kontak dan tiga pilihan Beranda sebelum beralih. Data awal memuat 6 pendidikan, 10 karier, 2 pelatihan, 18 penelitian, 2 buku dan 3 hak cipta. Batalkan peralihan jika validasi gagal. Cegah impor ulang yang menggandakan, menimpa atau menghidupkan kembali data terhapus. Simpan cadangan sebelum perubahan data. Pisahkan izin publikasi situs, foto dan kontak dari persetujuan data CV. CV mentah tetap di luar repositori.

## Kriteria penerimaan

Pengembang menyiapkan skenario berikut untuk diverifikasi Amal.

- Akun terdaftar dapat masuk dan keluar. Akun lain ditolak. Pemilik tidak bisa mengubah peran atau akun melalui dashboard maupun API.
- Ibu dapat menambah, mengubah, membatalkan penghapusan dan menghapus setiap jenis entri. Periksa juga penggantian foto, kontak kosong, karya tanpa URL, judul yang berubah dan penghapusan karya pilihan.
- Sesi pengunjung terpisah melihat perubahan setelah memuat ulang. Data dan foto bertahan setelah aplikasi dimulai ulang. Periksa Beranda, Profil, Karya, navigasi ponsel, cetak, fokus dan sorotan tautan lama.
- Tulisan tidak tersedia untuk publik, termasuk lewat URL langsung dan API. Kegagalan simpan tidak mengubah data publik.

## Pembagian tanggung jawab

Amal menentukan stack, infrastruktur dan deployment dengan target Rp0 serta penyimpanan persisten. Saat ini Payload memakai SQLite lokal. Pengembang menyiapkan implementasi, pengujian dan panduan. Amal menjalankan perintah yang memerlukan verifikasi, termasuk migrasi nyata dan pemeriksaan hasil. Detail skema internal, pemetaan data, penanganan cache dan susunan pengujian diserahkan kepada pengembang dalam stack yang disetujui.

**Prasyarat peluncuran** — Klien Google, endpoint sesi dan autentikasi Payload saat ini hanya bekerja dengan emulator lokal. Pengembang perlu mendukung konfigurasi Google produksi dari Amal dan mempertahankan emulator khusus pengembangan. Periksa penyedia Google, email terverifikasi, UID terdaftar dan peran Administrator atau Pemilik pada sesi MVP. Pertahankan akun Penulis lama tanpa akses dashboard MVP. Amal menyiapkan kredensial di luar repositori, memetakan UID produksi dan memverifikasi login nyata sebelum peluncuran.
