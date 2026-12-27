# Penyesuaian Payload Admin untuk Ibu

**Disetujui Amal pada 27 Desember 2026.** Gunakan Payload Admin dengan navigasi horizontal mengikuti situs publik. [Rencana implementasi 06.5A–D](../plans/2026-12-27-payload-admin.md) membagi penyesuaian menjadi empat penugasan manual sebelum paket 07.

## Tujuan dan pilihan

Saat mencoba dashboard, Amal kesulitan menentukan langkah pertama. Tampilan yang jauh berbeda dari situs publik juga membuat perpindahan terasa asing. Setelah masuk, Ibu perlu mengenali situsnya, menemukan tugas yang ingin dilakukan, dan mengetahui kapan hasilnya terlihat oleh pengunjung.

Amal memilih menyesuaikan Payload Admin di `/admin/`. Pendekatan ini mempertahankan formulir, pengelolaan media, login, dan hak akses yang sudah dibangun. Dashboard terpisah memberi kebebasan tata letak lebih luas tetapi memerlukan pemeliharaan antarmuka tambahan. Mode edit di situs publik akan menambah kerumitan alur yang ingin dihindari Amal.

## Pengalaman yang disetujui

Gunakan [arah desain situs](../../../DESIGN.md) dari halaman masuk sampai formulir. Pertahankan latar gading, garis dan tombol marun, judul Source Serif 4, serta isi Source Sans 3. Tampilkan nama dari profil dan gunakan nama situs jika kosong. Gunakan bahasa Indonesia pada tombol, petunjuk, validasi, konfirmasi, dan pemberitahuan. Periksa istilah bawaan yang belum diterjemahkan atau terlalu teknis.

## Navigasi setelah masuk

Gunakan satu bilah navigasi utama dengan garis marun dan nama pemilik di kiri, mengikuti pola situs publik. Pertahankan posisinya saat membuka daftar dan formulir. Sidebar, tombol pembuka sidebar dan ruang kosong yang ditinggalkannya tidak muncul. Tombol tindakan halaman seperti **Simpan** tetap berada di dekat formulir dan mudah dijangkau.

```text
Dr. Novelti, M.Hum.     Dasbor    Profil    Karya     Lihat situs ↗    Keluar
```

- Nama pemilik dan **Dasbor** membawa Ibu kembali ke halaman awal pengelolaan. **Profil** membuka formulir Profil. **Karya** membuka daftar karya. Tandai bagian aktif dengan garis bawah dan teks tebal, termasuk saat menambah atau mengedit karya.
- **Lihat situs** membuka Beranda publik di tab baru agar formulir tetap terbuka. Jelaskan bahwa pengunjung hanya melihat perubahan yang sudah disimpan. **Keluar** mengakhiri sesi. Pertahankan peringatan saat meninggalkan isian yang belum disimpan.
- Di layar sempit, tampilkan nama dan tombol **Menu**. Saat dibuka, pilihan tersusun di bawah nama dan mendorong isi halaman ke bawah seperti pada situs publik. Pastikan menu bisa ditutup dengan Escape dan fokus kembali ke pemicunya.
- Pemilik menjangkau foto dari Profil. Sediakan akses ke pengelolaan media yang diizinkan dari sana. Administrator tetap dapat mengelola akun dan media melalui tautan khusus perannya di Dasbor. Tulisan tetap tersembunyi.

## Layar awal dan formulir

Layar pertama Pemilik menampilkan dua kelompok tugas, dengan satu jalan langsung untuk menambah karya.

| Bagian | Penjelasan yang dilihat Ibu | Tindakan |
| --- | --- | --- |
| Profil saya | Foto, biografi, kontak, pendidikan, karier, pelatihan, dan karya pilihan di Beranda | Ubah profil |
| Penelitian dan karya | Penelitian, publikasi mandiri, buku, hak cipta, dan penghargaan | Tambah karya · Lihat daftar karya |

Hindari pengulangan daftar koleksi bawaan di bawah pilihan tugas. Di ponsel, susun kedua bagian berurutan.

**Ubah profil** membuka formulir Profil yang ada. Pertahankan tab dengan nama yang jelas. **Tambah karya** langsung membuka formulir baru, dimulai dengan Jenis karya dan Judul. ID publik dibuat otomatis dan tidak perlu diisi Pemilik. Saat judul diubah, ID dan tautan tetap sama. **Lihat daftar karya** membuka daftar yang bisa dicari untuk mengubah atau menghapus karya.

Sebelum menyimpan, jelaskan bahwa perubahan langsung tampil di situs. Setelah berhasil, tampilkan konfirmasi dan jalan untuk melihat hasilnya. Jika ada kesalahan, tunjukkan kolom yang perlu diperbaiki dan pertahankan isian. Minta konfirmasi sebelum menghapus karya dengan menyebut judulnya.

## Batas dan evaluasi

Gunakan fasilitas penyesuaian Payload yang tersedia pada versi terpasang. Batasi gaya pada area admin. Pertahankan rute publik, data, izin di server, dan alur autentikasi yang ada. Perubahan login produksi tetap masuk paket 07.

Pada Payload 3.96.0, penambahan header dan penggantian navigasi utama merupakan dua pengaturan terpisah. Periksa juga tombol sidebar dan bilah tindakan bawaan. Uji bahwa hanya ada satu menu utama yang dapat difokuskan dan tombol simpan, konfirmasi perubahan, serta akses keluar tetap berfungsi pada desktop dan ponsel.

Uji ulang sebagai Pemilik dari layar awal tanpa petunjuk langkah demi langkah. Minta pengguna mengganti foto, menambahkan buku, mengubah judulnya, memilihnya untuk Beranda, lalu menghapus buku latihan. Catat pilihan pertama, bagian yang membuat ragu dan apakah pengguna tahu hasilnya sudah terbit. Periksa juga tampilan ponsel, fokus papan ketik dan akses Administrator.
