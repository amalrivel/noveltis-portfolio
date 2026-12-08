# Dr. Novelti, M.Hum. · Konteks produk

<!-- impeccable:product-schema 1 -->

## Platform

web

**Tujuan utama** — Membantu pengunjung menelusuri rekam akademik seorang dosen Bahasa Indonesia di Sumatera Barat. Website berfungsi sebagai rujukan pribadi yang dapat dibagikan dan dicetak. Informasi kelembagaan tetap mengikuti sumber resmi yang bersangkutan.

## Prioritas pengunjung

1. Peneliti dan mahasiswa memerlukan judul yang tepat, tahun yang jelas dan jalur singkat ke karya.
2. Institusi memerlukan identitas, bidang keahlian dan periode jabatan yang mudah diperiksa.
3. Penyelenggara acara memerlukan jalur kontak profesional yang sudah diizinkan.
4. Pembaca umum memerlukan pengantar singkat sebelum melihat kronologi lengkap.

Arsip karya menjadi prioritas utama. Riwayat pendidikan dan karier memberi konteks pendukung bagi pembaca yang ingin memeriksa rekam akademik.

## Posisi produk

Rujukan akademik pribadi Dr. Novelti, M.Hum. yang menghubungkan rekam karier dengan arsip penelitian, buku, dan pencatatan hak cipta. Setiap entri mempertahankan judul asli dan mencantumkan rincian rujukan yang sudah diverifikasi jika tersedia.

## Konteks penggunaan

- Pembaca menggunakan Beranda untuk mengenali bidang kepakaran dan membuka karya pilihan. Dari Penelitian & Karya, pembaca dapat melompat ke kategori dan membagikan tautan langsung.
- Institusi menggunakan Profil untuk memeriksa pendidikan dan periode jabatan. Pengunjung juga dapat menggunakan versi cetak untuk menyimpan bahan rujukan.
- Pengelola meninjau sumber, memperbarui data lokal yang sudah dikurasi, lalu membangun ulang situs. Alur verifikasi dan persetujuan tercatat di [Plan 01](docs/PLAN-01-content.md) dan [Plan 06](docs/PLAN-06-launch.md).

## Kemampuan dan batasan

- Situs web statis berbahasa Indonesia dengan tiga halaman, Beranda, Profil, dan Penelitian & Karya. Konten serta navigasi inti harus dapat digunakan tanpa JavaScript.
- Kontak profesional dan aset identitas hanya boleh dipublikasikan setelah persetujuan pemilik konten. Persetujuan rilis dan alamat kontak publik masih terbuka.

## Bukti yang tersedia

- [Data portofolio](src/data/portfolio.json) menyediakan materi pratinjau untuk identitas, pendidikan, karier, karya, dan potret. [Plan 01](docs/PLAN-01-content.md) mencatat hasil kurasi serta rujukan bibliografi yang belum sepenuhnya dimasukkan ke data situs.
- [Plan 05](docs/PLAN-05-quality.md) menyimpan hasil pengujian teknis. Uji dengan pembaca sasaran dan audit rilis masih terbuka.

## Prinsip produk

1. Beri pembaca jalur singkat dari Beranda ke kategori dan entri yang dapat dirujuk.
2. Bedakan tahun kegiatan, tahun terbit, dan periode jabatan agar pembaca dapat mengutipnya dengan tepat.
3. Gunakan satu sumber data untuk karya pilihan dan arsip agar judul dan metadata tetap konsisten.
4. Tampilkan hanya data yang didukung sumber dan diizinkan untuk publikasi.

## Aksesibilitas dan inklusi

Targetkan WCAG 2.2 tingkat AA. Pastikan semua tujuan navigasi dapat dibuka melalui keyboard, fokus terlihat, halaman aktif dapat dikenali, dan tautan langsung membawa pembaca ke entri yang tepat.

## Prinsip editorial

- Tulis dalam bahasa Indonesia formal yang mudah dipahami. Gunakan orang ketiga secara konsisten pada biografi.
- Dahulukan fakta yang membantu pembaca. Hindari pujian tanpa bukti, jumlah sitasi tanpa sumber dan klaim bahwa semua penelitian telah terbit.
- Pertahankan gelar, ejaan nama dan judul karya. Jelaskan singkatan di dalam narasi jika perlu. Jangan menerjemahkan judul untuk menggantikan judul asli.
- Gunakan rentang tahun untuk periode yang pasti. Gunakan “Mulai 2021” jika hanya awal jabatan yang diketahui. Gunakan “sekarang” hanya setelah konfirmasi.
- Konten yang belum siap dapat disembunyikan tanpa menyisakan tombol mati atau ruang kosong.
- Jangan menjadikan situs sebagai direktori data pribadi. Simpan bukti persetujuan dan dokumen sumber di luar repo publik.

## Pembagian keputusan

Ibu menentukan kebenaran fakta, pilihan karya, izin foto dan alamat yang dipublikasikan. Pengelola mengurus implementasi, domain dan perubahan data. Pembuatan komponen mandiri dari awal memerlukan konfirmasi pengguna. Persetujuan desain tidak mencakup publikasi.

## Cara menggunakan dokumen

Mulai dari [PRD](docs/PRD.md) untuk target dan ruang lingkup, [Plan 01](docs/PLAN-01-content.md) untuk sesi bersama Ibu, [DESIGN.md](DESIGN.md) untuk rancangan dan [AGENTS.md](AGENTS.md) untuk aturan kode. Apabila keputusan berubah, perbarui dokumen yang memiliki keputusan tersebut dan rujuk dari dokumen lain.
