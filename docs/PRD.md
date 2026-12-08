# PRD & Development Roadmap v1.1 — Dr. Novelti, M.Hum.

| Informasi | Keterangan |
|---|---|
| Revisi dokumen | 8 Desember 2026 · v1.1 |
| Rilis yang direncanakan | MVP v1.0 · situs akademik statis berbahasa Indonesia |
| Status | Plan 00 selesai. Data CV sudah dikurasi untuk Plan 02. Belum ada persetujuan rilis. |
| Pemilik informasi | Dr. Novelti, M.Hum. meninjau isi, foto dan izin publikasi |
| Pengelola | Amal mengoordinasikan desain, pengembangan, pembaruan dan rilis |

## 1. Masalah dan tujuan

CV lima halaman memuat perjalanan karier sejak 1990. Seseorang yang ingin mengutip buku atau memeriksa masa jabatan perlu menemukan entri yang tepat tanpa menelusuri seluruh dokumen. Beberapa tahun di CV merujuk pada kegiatan, sedangkan tahun lain merujuk pada penerbitan. Website perlu menjaga perbedaan ini.

Prioritas pertama adalah penelusuran rekam akademik. Profil menjelaskan konteks perjalanan Ibu. Beranda memberi gambaran singkat dan jalur tercepat ke arsip. Kontak profesional tersedia setelah disetujui.

## 2. Pengguna dan skenario keberhasilan

| Pengunjung | Tugas nyata | Syarat berhasil |
|---|---|---|
| Akademisi | Mencari buku tentang pembelajaran menulis | Dari beranda, buka Penelitian & Karya lalu Buku. Temukan judul, penerbit dan ISBN dalam satu entri. |
| Mahasiswa | Mengenali bidang keahlian dosen | Setelah 10 detik melihat beranda, dapat menyebutkan nama dan sekurangnya satu bidang dengan benar. |
| Institusi pendidikan | Memeriksa pengalaman kepemimpinan | Temukan jabatan rektor dan periode 2015–2019 di Profil, terpisah dari penjabat rektor. |
| Penyelenggara kegiatan | Menghubungi Ibu | Alamat yang disetujui dapat disalin atau dibuka melalui aplikasi email. Tanpa alamat, tidak ada tautan kosong. |
| Masyarakat | Menyimpan profil untuk dibaca kembali | Cetak halaman Profil ke PDF A4 tanpa menu, baris terpotong, atau teks tersembunyi. |

Uji tugas dengan pengunjung yang belum melihat rancangan. Catat jalur, waktu dan bagian yang membingungkan. Batas dua interaksi berlaku untuk membuka kategori dari beranda, bukan untuk membaca seluruh arsip.

## 3. Persyaratan MVP

Semua kebutuhan berikut wajib untuk v1.0 kecuali yang secara eksplisit bergantung pada persetujuan data.

| ID | Permukaan | Perilaku dan kriteria penerimaan |
|---|---|---|
| F01 | Semua halaman | Navigasi Beranda, Profil, Penelitian & Karya konsisten. Halaman aktif ditandai secara visual dan semantik. Semua tujuan dapat dibuka lewat keyboard. |
| F02 | Beranda / | Nama lengkap, peran, afiliasi, biografi pendek, kepakaran, tautan ke arsip dan profil. Maksimal tiga karya pilihan berasal dari arsip yang sama. |
| F03 | Profil /profil | Biografi lengkap, pendidikan S1–S3, karier dan pelatihan. Tiap periode terhubung jelas dengan jabatan atau institusi, termasuk pada ponsel. |
| F04 | Penelitian & Karya /karya | Semua entri yang disetujui tersedia tanpa pagination. Urut terbaru per kategori, tahun tidak diketahui di akhir. Pertahankan bahasa judul asli. |
| F05 | Tautan langsung | /karya#penelitian, /karya#buku dan /karya#hak-cipta membawa pembaca ke judul yang benar saat diklik, ditempel atau dimuat ulang. |
| F06 | Kontak dan foto | Hanya gunakan aset dan alamat yang disetujui. Pratinjau menggunakan inisial N dan teks email nonaktif saat kosong. Di produksi, sembunyikan kontak kosong. |
| F07 | Cetak | Profil dan arsip tercetak dari peramban. Judul, periode, penerbit dan nomor bibliografi tetap terbaca. |
| F08 | Pemeliharaan | Mengubah satu judul pada JSON lalu membangun ulang memperbarui semua kemunculan tanpa menyunting komponen. |
| F09 | Penemuan | Tiap halaman memiliki judul dan deskripsi unik. Produksi menggunakan canonical, sitemap dan informasi profil yang cocok dengan isi terlihat. |

## 4. Sumber konten dan batas publikasi

| Inventaris CV | Cakupan awal | Perlakuan |
|---|---:|---|
| Profil | 1 | Biografi ringkas dan panjang, satu identitas |
| Pendidikan | 3 dari 6 | S1, S2 dan S3 |
| Karier dan pelatihan | 10 dan 2 | Pisahkan jabatan dari pelatihan |
| Pengalaman penelitian | 18 | Jangan menyimpulkan status jurnal atau jumlah publikasi |
| Buku | 2 | Periksa tahun terbit, ISBN dan penerbit |
| Pencatatan hak cipta | 3 | Cantumkan tanggal dan nomor sesuai dokumen |

Jumlah tersebut adalah dasar rekonsiliasi dengan CV. Jumlah publik mengikuti hasil review. [Plan 01](PLAN-01-content.md) memuat pertanyaan verifikasi dan cara menangani informasi yang belum lengkap.

## 5. Arsitektur dan mutu

- Pertahankan Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 dan Bun. Rencanakan shadcn/ui untuk komponen dan Lucide untuk ikon yang dibutuhkan.
- Hasil akhir berupa HTML statis dengan data lokal. Konten dan navigasi inti dapat dibaca tanpa JavaScript. Vercel merupakan opsi hosting awal.
- Target [WCAG 2.2 tingkat AA](https://www.w3.org/TR/WCAG22/). Periksa manual selain audit otomatis. Target Lighthouse per halaman adalah Performance ≥90, Accessibility ≥95 dan SEO ≥95.
- Tidak ada data privat dalam repositori atau hasil ekspor, tautan rusak, maupun kesalahan build. Terapkan pemeriksaan [Plan 05](PLAN-05-quality.md).
- Satu tema terang. Tidak ada formulir, akun, database, blog, CMS, unduhan CV mentah, pencarian kompleks, analitik atau penerjemahan otomatis dalam MVP.

## 6. Urutan pelaksanaan

| Tahap | Hasil untuk ditinjau | Ketergantungan |
|---|---|---|
| 00 · Selesai | [Konteks produk](../PRODUCT.md), PRD, [arah visual](../DESIGN.md), [aturan kerja](../AGENTS.md) dan enam rencana | Persiapan saja |
| [01 · Konten](PLAN-01-content.md) | Data terkurasi dan persetujuan editorial | CV dan jawaban Ibu |
| [02 · Desain](PLAN-02-design.md) | Rancangan tiga halaman, ponsel dan desktop | Contoh konten nyata |
| [03 · Fondasi](PLAN-03-foundation.md) | Proyek statis siap dikembangkan | Keputusan UI dan komponen |
| [04 · Pengembangan](PLAN-04-development.md) | Tiga halaman terhubung dengan JSON | Fondasi dan konten disetujui |
| [05 · Pengujian](PLAN-05-quality.md) | Bukti QA, perbaikan dan hasil uji ulang | Ekspor build kandidat |
| [06 · Rilis](PLAN-06-launch.md) | Preview terbatas, produksi HTTPS dan panduan pemeliharaan | QA dan persetujuan eksplisit sebelum produksi |

Baca rencana terkait sebelum mulai. Tandai [x] hanya setelah verifikasi. Catat tanggal, versi yang diperiksa, bukti dan kendala. Jika ruang lingkup berubah, perbarui persyaratan dan skenario uji terkait sebelum implementasi.

## 7. Risiko dan keputusan

| Risiko | Pencegahan | Penanggung jawab |
|---|---|---|
| CV usang atau bertentangan | Cocokkan dengan sumber primer. Tahan klaim yang belum pasti. | Ibu dan pengelola |
| Kebocoran data | Seleksi kolom sebelum masuk repo, audit hasil build dan batasi akses preview. | Pengelola |
| Arsip sulit dipindai | Uji judul terpanjang, urutan tahun dan tautan kategori dengan pembaca. | Pengelola |
| Data beranda dan arsip berbeda | Rujuk ID karya yang stabil dan uji hasil build. | Pengembang |
| Rilis mengganggu akses | Simpan identitas deployment stabil dan uji prosedur pemulihan. | Pengelola |

## 8. Definition of Done

- [ ] F01–F09 lulus sesuai kondisi data yang disetujui. Semua pengecualian tercatat.
- [ ] Ibu meninjau versi final, termasuk keputusan menyembunyikan data yang belum tersedia.
- [ ] Kode mematuhi kebijakan komponen, pemeriksaan mutu dan audit privasi.
- [ ] Produksi berjalan pada domain yang dipilih, HTTPS aktif, tautan dan metadata tervalidasi.
- [ ] Pengelola dapat memperbarui satu karya dan memulihkan versi sebelumnya.

## 9. Setelah MVP

| Versi produk | Kemampuan | Kapan dipertimbangkan |
|---|---|---|
| 1.1 | /tulisan dengan Markdown statis | Ada tulisan pertama yang disetujui Ibu |
| 1.2 | Profil akademik eksternal dan pengayaan publikasi | Identitas penulis, tautan dan metadata dapat dicocokkan |
| 1.3 | Bahasa Inggris | Ada kebutuhan pembaca dan kapasitas meninjau terjemahan |
| 2.0 | CMS | Ibu ingin menerbitkan sendiri dan alur berkas lokal menjadi hambatan |

Nomor revisi PRD berbeda dari versi produk. Jangan menyiapkan infrastruktur fitur lanjutan pada v1.0.

