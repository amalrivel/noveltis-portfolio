# Plan 06 — Peluncuran dan pemeliharaan

> **Arsip Desember 2026.** Dokumen ini merekam rencana dan hasil saat itu. Untuk pekerjaan baru, lihat [arah produk](../../PRODUCT.md) dan [status terkini](../STATUS.md).

[PRD dan urutan kerja](PRD.md)

- [ ] Buat preview terbatas di Vercel. Pastikan akses dilindungi karena noindex saja tidak mencegah orang membuka URL.
- [ ] Minta persetujuan final Ibu atas konten dan foto. Konfirmasikan domain serta kepemilikannya sebelum perubahan DNS.
- [ ] Atur HTTPS, canonical per halaman, Open Graph, favicon, sitemap, robots.txt dan Person JSON-LD dari informasi terverifikasi.
- [ ] Setelah persetujuan publikasi, rilis versi yang ditinjau. Uji semua URL produksi, periksa indeksasi dan kirim sitemap ke Google Search Console setelah verifikasi kepemilikan.

## Pemeliharaan
Ubah JSON publik, pertahankan ID lama, optimalkan foto pengganti dan ulangi Plan 5. Tinjau preview sebelum merilis. Catat commit serta deployment terakhir yang lulus. Bila terjadi regresi, promosikan kembali deployment stabil, uji tiga URL dan selaraskan perubahan sumber sebelum rilis berikutnya.

## Kriteria selesai
Domain HTTPS aktif, isi disetujui, pemeriksaan produksi lulus dan pengelola dapat memperbarui data serta memulihkan versi stabil.

## Urutan rilis yang aman

| Tahap | Tindakan | Syarat lanjut |
|---|---|---|
| Kandidat | Simpan ID commit, hasil Plan 05, daftar perubahan isi dan versi stabil terakhir bila ada. | Tidak ada temuan penghambat terbuka. |
| Preview | Konfigurasikan pembatasan akses sebelum mengunggah konten yang belum disetujui. Uji URL tanpa sesi login. | Pihak tanpa izin tidak dapat membuka konten. Jika proteksi tidak tersedia, lakukan review lokal. |
| Tinjauan Ibu | Buka tiga halaman bersama Ibu, cocokkan identitas, tahun, kontak, foto dan tampilan cetak. | Catat persetujuan atas versi spesifik secara privat. Jika ada koreksi, buat kandidat baru. |
| Domain | Tentukan alamat utama, catat konfigurasi DNS sebelumnya dan jangan mengubah catatan email. | Domain disetujui, sertifikat valid dan alamat alternatif mengarah ke URL utama. |
| Produksi | Gunakan versi yang ditinjau dengan konfigurasi URL produksi. Periksa perubahan metadata dan aturan indeksasi. | Izin publikasi eksplisit dan hasil pemeriksaan produksi lulus. |

Lihat [proteksi deployment Vercel](https://vercel.com/docs/deployment-protection). Direktif [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing) mengatur indeksasi. Direktif ini tidak membatasi orang yang bisa membaca halaman. Pemblokiran perayapan melalui robots.txt dapat mencegah mesin pencari membaca noindex.

## Pemeriksaan sesudah rilis

- [ ] Buka tiga URL dari sesi privat pada ponsel dan desktop. Periksa HTTPS, respons sukses, URL tanpa halaman yang menghasilkan 404, anchor dan aset.
- [ ] Pastikan canonical mengarah ke URL halaman itu sendiri di domain final. Sitemap hanya memuat URL publik yang dapat diindeks. Pastikan tidak ada noindex preview yang tertinggal.
- [ ] Cocokkan metadata berbagi dengan judul dan deskripsi halaman. Gunakan [ProfilePage dengan mainEntity Person](https://developers.google.com/search/docs/appearance/structured-data/profile-page) di Profil bila memenuhi pedoman. Jangan menambahkan akun eksternal atau prestasi yang belum terverifikasi.
- [ ] Verifikasi properti Search Console dengan pemilik domain, kirim sitemap dan periksa URL. Pengiriman sitemap tidak menjamin waktu indeksasi.
- [ ] Ulangi pengukuran SEO dan pemeriksaan tautan. Catat URL, tanggal, build dan hasilnya.

## Pembaruan rutin

| Perubahan | Cara memperbarui | Uji regresi |
|---|---|---|
| Jabatan | Konfirmasi periode dan ubah riwayat. Periksa narasi yang menyebut jabatan itu. | Beranda, Profil, metadata dan cetak |
| Karya | Gunakan ID baru yang stabil, judul asli, kategori dan tahun yang benar. | Urutan, tautan langsung, pilihan dan cetak |
| Foto | Periksa izin, hapus metadata lokasi, kompres dan tetapkan dimensi. | Potongan gambar, teks alternatif dan pergeseran layout |
| Email | Gunakan alamat profesional yang disetujui atau kosongkan jika izin dicabut. | Semua halaman, sumber HTML dan tautan mailto |

## Pemulihan

1. Bila rilis gagal, catat URL, waktu dan gejalanya. Untuk insiden privasi, segera batasi akses ke versi terdampak termasuk preview. Jangan menaruh data bocor di tiket publik.
2. Kembalikan deployment stabil yang sudah dipastikan aman. Untuk peluncuran pertama tanpa versi stabil, nonaktifkan akses publik sampai kandidat aman tersedia.
3. Uji tiga URL, aset, kontak dan data yang terdampak dari sesi privat. Pastikan URL deployment lama tidak tetap membuka konten sensitif.
4. Perbaiki sumber, ulangi Plan 05 dan tinjauan terkait, lalu rilis kembali setelah persetujuan. Catat penyebab, perbaikan dan waktu pemulihan.

**Status saat ini** — Belum ada domain final, deployment, hasil QA atau persetujuan publikasi yang dicatat.
