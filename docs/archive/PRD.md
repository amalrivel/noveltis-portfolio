# PRD & Development Roadmap v1.2 — Dr. Novelti, M.Hum.

> **Arsip Desember 2026.** Dokumen ini merekam rencana dan hasil saat itu. Untuk pekerjaan baru, lihat [arah produk](../../PRODUCT.md) dan [status terkini](../STATUS.md).

| Informasi | Keterangan |
|---|---|
| Revisi dokumen | 9 Desember 2026 · v1.2 |
| Rilis yang direncanakan | MVP v1.0 · situs akademik statis berbahasa Indonesia |
| Status | Tiga halaman MVP tersedia dalam ekspor lokal. QA rilis dan tinjauan akhir pemilik masih terbuka. |
| Pemilik informasi | Dr. Novelti, M.Hum. meninjau isi, foto dan izin publikasi |
| Pengelola | Amal mengoordinasikan desain, pengembangan, pembaruan dan rilis |

## 1. Masalah dan tujuan

CV lima halaman memuat perjalanan karier sejak 1990. Seseorang yang ingin mengutip buku atau memeriksa masa jabatan perlu menemukan entri yang tepat tanpa menelusuri seluruh dokumen. Beberapa tahun di CV merujuk pada kegiatan, sedangkan tahun lain merujuk pada penerbitan. Website perlu menjaga perbedaan ini.

Situs ini mendokumentasikan perjalanan akademik Dr. Novelti, M.Hum. agar mudah ditelusuri dan dipelihara. Prioritas pertama adalah membantu akademisi dan mahasiswa menemukan karya yang dapat dirujuk, memeriksa judul serta rincian bibliografinya, lalu membagikan tautan ke entri tersebut. Profil memberi konteks melalui pendidikan dan riwayat karier Ibu. Beranda memberi gambaran singkat dan jalur tercepat ke arsip. Kontak profesional tersedia setelah disetujui.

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
| F03 | Profil /profil | Biografi, jabatan akademik, enam jenjang pendidikan, karier dan pelatihan. Tampilkan bidang, karya akhir dan pembimbing yang tercatat. Tiap periode terhubung jelas dengan jabatan atau institusi, termasuk pada ponsel. |
| F04 | Penelitian & Karya /karya | Semua entri yang disetujui tersedia tanpa pagination. Urut terbaru per kategori, tahun tidak diketahui di akhir. Pertahankan bahasa judul asli. |
| F05 | Tautan langsung | /karya/#penelitian, /karya/#buku dan /karya/#hak-cipta membawa pembaca ke judul yang benar saat diklik, ditempel atau dimuat ulang. |
| F06 | Kontak dan foto | Tampilkan potret bila tersedia dan inisial N sebagai pengganti. Sembunyikan kontak bila email kosong. Publikasi potret dan alamat memerlukan izin Ibu. |
| F07 | Cetak | Profil dan arsip tercetak dari peramban. Judul, periode, penerbit dan nomor bibliografi tetap terbaca. |
| F08 | Pemeliharaan | Mengubah satu judul pada JSON lalu membangun ulang memperbarui semua kemunculan tanpa menyunting komponen. |
| F09 | Penemuan | Tiap halaman memiliki judul dan deskripsi unik. Produksi menggunakan canonical, sitemap dan informasi profil yang cocok dengan isi terlihat. |

## 4. Sumber konten dan batas publikasi

| Inventaris CV | Cakupan awal | Perlakuan |
|---|---:|---|
| Profil | 1 | Biografi ringkas dan panjang, satu identitas |
| Pendidikan | 6 | SD hingga S3, termasuk rincian karya akhir pendidikan tinggi |
| Karier dan pelatihan | 10 dan 2 | Pisahkan jabatan dari pelatihan |
| Pengalaman penelitian | 18 | Jangan menyimpulkan status jurnal atau jumlah publikasi |
| Buku | 2 | Periksa tahun terbit, ISBN dan penerbit |
| Pencatatan hak cipta | 3 | Cantumkan tanggal dan nomor sesuai dokumen |

Jumlah tersebut adalah dasar rekonsiliasi dengan CV. Jumlah publik mengikuti hasil review. [Plan 01](PLAN-01-content.md) memuat pertanyaan verifikasi dan cara menangani informasi yang belum lengkap.

## 5. Arsitektur dan mutu

- Pertahankan Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 dan Bun. Gunakan komponen shadcn/ui yang terpasang dan ikon Lucide sesuai kebutuhan. Halaman memakai Server Components secara bawaan.
- Hasil akhir berupa HTML statis dengan data lokal. Konten dan navigasi inti dapat dibaca tanpa JavaScript. Vercel merupakan opsi hosting awal.
- Target [WCAG 2.2 tingkat AA](https://www.w3.org/TR/WCAG22/). Periksa manual selain audit otomatis. Target Lighthouse per halaman adalah Performance ≥90, Accessibility ≥95 dan SEO ≥95.
- Tidak ada data privat dalam repositori atau hasil ekspor, tautan rusak, maupun kesalahan build. Terapkan pemeriksaan [Plan 05](PLAN-05-quality.md).
- Satu tema terang. Tidak ada formulir, akun, database, blog, CMS, unduhan CV mentah, pencarian kompleks, analitik atau penerjemahan otomatis dalam MVP.

### Desain dan struktur proyek

Gunakan satu tema editorial akademik dengan latar kertas hangat, aksen marun, Source Serif 4 untuk judul dan Source Sans 3 untuk isi. Gunakan token semantik Tailwind, pertahankan fokus keyboard dan hormati preferensi pengurangan gerak. Spesifikasi warna, ukuran, tata letak dan cetak ada di [DESIGN.md](../../DESIGN.md).

Pengelola memperbarui [data portofolio](../../src/data/portfolio.json) untuk mengubah konten. Halaman dan metadata berada di `src/app`, navigasi bersama di `src/components/layout`, komponen shadcn/ui di `src/components/ui`, tipe konten di `src/types`, dan logika pemilihan serta pengurutan karya di `src/lib`. Potret pratinjau tersimpan sebagai `public/novelti.webp`.

### Aturan pengembangan

1. Baca PRD, rencana tahap terkait, dan panduan versi Next.js yang terpasang sebelum mengubah kode.
2. Periksa komponen lokal, lalu registry resmi shadcn/ui dan contohnya melalui MCP. Gunakan kembali, adaptasi, atau kombinasikan komponen yang sesuai. HTML semantik dan komposisi halaman diperbolehkan. Sebelum membuat komponen UI mandiri dari awal, jelaskan fungsi, alternatif dan biaya pemeliharaannya lalu minta persetujuan pengguna.
3. Terapkan DRY, KISS dan YAGNI. Simpan data akademik di satu sumber, pisahkan logika yang dipakai bersama, dan tambahkan dependensi hanya untuk kebutuhan yang sudah disepakati. Gunakan penamaan dan komentar kode berbahasa Inggris sesuai [AGENTS.md](../../AGENTS.md). Tulis konten pengunjung dalam bahasa Indonesia.
4. Periksa lint, tipe, pengujian dan ekspor statis. Perubahan visual juga memerlukan pemeriksaan di peramban. Tandai checklist setelah verifikasi, simpan bukti di rencana terkait dan perbarui [status proyek](../STATUS.md).

## 6. Tahap pengembangan dan posisi proyek

| Tahap | Hasil hingga 9 Desember 2026 | Pekerjaan berikutnya |
|---|---|---|
| 00 · Dokumentasi | [Konteks produk](../../PRODUCT.md), PRD, desain, aturan kerja dan enam rencana tersedia. | Perbarui dokumen terkait saat keputusan berubah. |
| [01 · Konten](PLAN-01-content.md) | Data dari lampiran masuk ke ekspor lokal, termasuk enam jenjang pendidikan, 18 penelitian, dua buku dan tiga pencatatan hak cipta. | Ibu meninjau narasi, pilihan karya, potret dan kontak untuk publikasi. Pertanyaan sumber tercatat di Plan 01. |
| [02 · Desain](PLAN-02-design.md) | Tata letak desktop dan ponsel diterapkan pada ketiga halaman. | Uji dengan pembaca yang diminta mencari ISBN dan periode rektor. Catat hasil serta persetujuan desain. |
| [03 · Fondasi](PLAN-03-foundation.md) | Font lokal, token Tailwind, shadcn/ui dan ekspor statis sudah dikonfigurasi. | Gunakan fondasi ini untuk membangun kandidat rilis. |
| [04 · Pengembangan](PLAN-04-development.md) | Beranda, Profil dan Penelitian & Karya membaca JSON bersama. Beranda menautkan tiga karya pilihan langsung ke entri arsip. | Periksa perilaku ketiga halaman pada kandidat rilis sesuai F01–F09. |
| [05 · Pengujian](PLAN-05-quality.md) | Lint sumber, TypeScript, ekspor dan pengujian peramban untuk navigasi serta fragmen sudah tercatat. | Lengkapi uji logika data, cetak A4/PDF, pembaca layar, Lighthouse dan audit keluaran. |
| [06 · Rilis](PLAN-06-launch.md) | Persetujuan publikasi dan verifikasi hosting masih terbuka. | Siapkan pratinjau terbatas untuk Ibu. Setelah QA dan persetujuan, verifikasi domain, HTTPS, pengindeksan dan pemulihan versi. |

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

