# Arah desain

Kesan yang ingin dibangun adalah pribadi, hangat, dan profesional. Beranda memperkenalkan sosok Dr. Novelti. Profil dan arsip memberi pembaca ruang untuk menelusuri pengalaman dan karya beliau.

## Identitas visual

Gunakan latar gading, teks gelap, dan aksen marun untuk tautan, fokus, dan penanda aktif. Source Serif 4 memberi penekanan pada nama dan judul. Source Sans 3 digunakan untuk narasi dan keterangan. Nilai warna dan gaya cetak tersedia di [globals.css](src/app/globals.css), font di [layout.tsx](src/app/%28site%29/layout.tsx).

## Tata letak

- **Beranda** mengelompokkan potret dengan nama, peran, dan afiliasi. Bila foto kosong, gunakan inisial N. Setelah pengantar, tampilkan Karya pilihan lalu Bidang kepakaran.
- **Profil** memisahkan pendidikan, karier, dan pelatihan. Letakkan tahun sejajar dengan rincian di layar lebar dan di atas entri pada ponsel.
- **Penelitian & Karya** memakai daftar isi dan judul lengkap yang dapat membungkus. Dekatkan tahun, penulis, dan informasi penerbitan dengan karya terkait.
- **Tulisan** menempatkan tanggal di dekat judul. Gunakan satu kolom dengan lebar baca yang nyaman di halaman artikel.
- **Kontak** menutup Beranda dengan email yang bisa disalin dan tautan profil profesional. Sembunyikan bagian yang belum diisi.
- **Cetak** mempertahankan judul dan rincian entri dalam satu kelompok bila memungkinkan. Sembunyikan navigasi dan kontrol interaktif.

## Interaksi

Navigasi utama tampil langsung di desktop. Di ponsel, menu membuka ruang di bawah nama situs. Tautan inti tetap dapat digunakan tanpa JavaScript. Bedakan tautan dari teks biasa dengan penanda selain warna.

Targetkan WCAG 2.2 AA. Jaga fokus keyboard tetap terlihat, sorot entri tujuan, dan hormati preferensi pengurangan gerak. Gunakan gerakan seperlunya untuk memperjelas perubahan keadaan, seperti saat menu dibuka.
