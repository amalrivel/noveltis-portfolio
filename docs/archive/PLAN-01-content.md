# Plan 01 — Kurasi konten

> **Arsip Desember 2026.** Dokumen ini merekam rencana dan hasil saat itu. Untuk pekerjaan baru, lihat [arah produk](../../PRODUCT.md) dan [status terkini](../STATUS.md).

[PRD](PRD.md) · [Data terkurasi](../../src/data/portfolio.json) · [Plan 02](PLAN-02-design.md)

## Hasil · 9 Desember 2026

Pengguna mengonfirmasi kebenaran seluruh data lampiran pada kurasi awal. Konten sudah diterapkan di beranda, Profil, dan Penelitian & Karya. Persetujuan penerbitan situs tetap terpisah.

- [x] Cocokkan identitas, inventaris dan kategori dengan transkripsi CV.
- [x] Periksa konflik tahun buku, judul serupa dan rujukan eksternal.
- [x] Siapkan biografi singkat dan panjang, lima bidang kepakaran, serta tiga karya pilihan melalui `featuredWorkIds`.
- [x] Pisahkan catatan internal dan kontak pribadi. Simpan cadangan sumber di luar repositori.
- [x] Validasi JSON, ID unik, judul, referensi karya pilihan dan format tahun penelitian saat build. Uji tahun kosong, pilihan yang hilang atau berulang, serta urutan entri dengan `bun test`. [Bukti pengujian](PLAN-05-quality.md#catatan-pengujian)
- [ ] Saat review akhir, pastikan Ibu menyetujui narasi, pilihan beranda dan versi yang akan dipublikasikan.

| Kelompok | CV | Dalam MVP | Di luar MVP |
|---|---:|---:|---:|
| Profil | 1 | 1 | 0 |
| Pendidikan | 6 | 6 | 0 |
| Karier | 10 | 10 | 0 |
| Pelatihan profesional | 2 | 2 | 0 |
| Pengalaman penelitian | 18 | 18 | 0 |
| Buku | 2 | 2 | 0 |
| Pencatatan hak cipta | 3 | 3 | 0 |

Profil mencakup SD hingga S3, termasuk judul karya akhir dan pembimbing yang tercatat. Jabatan dengan periode terbuka menampilkan tahun mulai dan status sebagaimana tercatat pada 2026. Arsip memuat 18 pengalaman penelitian.

### Keputusan editorial

- Pertahankan research-03 (2017) dan research-05 (2018) sebagai entri CV terpisah, tanpa klaim keduanya publikasi yang berbeda.
- Pertahankan research-10 dan research-17 dalam pengalaman penelitian sesuai CV. Jangan gandakan sebagai pelatihan yang diikuti. [Dinamisia](https://journal.unilak.ac.id/index.php/dinamisia/article/download/5348/2906/20596#page=1) mencatat terbit 2021 dan [JAHE](https://www.jahe.or.id/index.php/jahe/article/view/2084) mencatat terbit 2024 untuk entri CV 2025.
- Beranda menampilkan buku film pendek, kajian pemetaan teks puisi dan buku teks eksposisi melalui ID arsip. Lima tema dari lampiran tampil sebagai bidang kepakaran.
- Pratinjau menggunakan potret WebP yang sudah ada. Email dan profil profesional masih kosong di lampiran. Persetujuan potret dan kontak dicatat saat tinjauan pemilik.

### Bukti bibliografi

Kolom tahun penelitian mengikuti CV. Rincian sitasi penelitian dan kolom tahun buku mengikuti data penerbitan yang tersedia.

| Entri | Hasil pencocokan judul dan penulis |
|---|---|
| [Buku teks eksposisi](https://deepublishstore.com/produk/buku-menulis-teks-eksposisi/) | Deepublish mencatat Novelti, ISBN 978-623-02-5623-3 dan tahun **2022**. Angka 2023 pada urutan CV tidak dipakai sebagai tahun terbit. |
| [Buku film pendek](https://deepublishstore.com/produk/buku-inovasi-pembelajaran-menulis-mengoptimalkan-project/) | Deepublish mencatat Novelti bersama Shinta Safira, ISBN 978-634-01-0005-1, 2025. Pertahankan kredit kedua penulis. |
| research-11 dan 12 | Kedua URL jurnal dalam CV belum dapat diperiksa langsung. [Indeks kampus 2022](https://eprints.umsb.ac.id/view/year/2022.html) mencatat keduanya sebagai berkas cek kemiripan. Situs mencantumkan rincian bibliografi dengan atribusi ke CV dan menahan tautan penerbit. |
| [research-13](https://www.atlantis-press.com/proceedings/icetep-21/125977209) | ICETeP 2021, artikel tersedia 5 Desember 2022, hak cipta 2023. Gunakan 2022 sesuai sitasi penerbit. |
| [research-14](https://journal.amca2012.org/index.php/ajeb/article/view/121) | Tahun CV 2023, tanggal terbit 15 Oktober 2022. |
| [research-15](https://ejournal.radenintan.ac.id/index.php/tadzkiyyah/article/view/16803) | Judul, penulis dan DOI cocok, terbit 1 Juli 2023. |
| [research-16](https://archive.conscientiabeam.com/index.php/73/article/view/3740) | Laman artikel mencantumkan DOI, penulis, dan tanggal terbit 3 Mei 2024. |
| [research-18](https://journal.ilmudata.co.id/index.php/RIGGS/article/view/5191) | Novelti tercantum sebagai salah satu penulis. Sitasi jurnal mencatat 15 Januari 2026, volume 4, nomor 4, halaman 11249–11256. |

Sumber tambahan yang cocok adalah [prosiding ICIIES 2017](https://siperaga.uinsalatiga.ac.id/media/images/pdf/seminar/42-552.pdf#page=19) untuk research-03, [repositori UM Sumbar](https://eprints.umsb.ac.id/1833/) dan [registri ISSN](https://portal.issn.org/resource/ISSN/1993-6125) untuk research-04, [Opción](https://dialnet.unirioja.es/descarga/articulo/8348565.pdf#page=2) untuk research-06, [IJRTE](https://www.ijrte.org/portfolio-item/c5248098319/) untuk research-07, serta Atlantis Press untuk [research-08](https://www.atlantis-press.com/proceedings/iclle-20/125946007) dan [research-09](https://www.atlantis-press.com/proceedings/icetep-20/125953411). Artikel research-07 juga mencatat bahwa research-02 dan research-05 dipresentasikan dalam konferensi.

## Laporan verifikasi dan pertanyaan terbuka

Semua entri akademik dan karier pada situs mengacu pada lampiran yang dikonfirmasi pengguna. Pemeriksaan berikut mencatat dukungan tambahan dan dokumen yang masih diperlukan untuk verifikasi independen. Pertanyaan disimpan di sini untuk ditinjau ketika pemilik konten tersedia.

| Bagian | Bukti yang tersedia dan batasnya | Pertanyaan untuk tinjauan |
|---|---|---|
| Pendidikan dan karya akhir | Biodata penulis mendukung enam sekolah atau kampus dan periodenya. Pustaka UI memuat rujukan yang cocok dengan judul tesis S2. Bukti primer yang mengonfirmasi judul lengkap dan pembimbing S1–S3 belum diperoleh. [Biodata di repositori UM Sumbar](https://eprints.umsb.ac.id/1816/1/Menulis%20Teks%20Eksposisi_%20Full.pdf#page=161) · [Rujukan tesis S2 di Pustaka UI](https://lib.ui.ac.id/file?file=digital%2F2017-2%2F20442024-145-147-1-PB.pdf#page=6) | Adakah halaman judul, lembar pengesahan, atau entri repositori ketiga karya akhir yang dapat dijadikan rujukan? |
| Jabatan akademik dan karier | Biodata mendukung awal karier dosen, riwayat jabatan 2000–2019 termasuk Pj. Rektor 2014–2015, serta peran Ketua Senat FKIP. FKIP mendukung periode dekan 2010–2014. Bukti primer pangkat dan tanggal berlaku, awal jabatan Ketua Senat, serta penugasan Asesor BAN-PT dan Penguji UKIN PPG belum diperoleh. Status yang terbuka mengikuti catatan tahun 2026. [Biodata di repositori UM Sumbar](https://eprints.umsb.ac.id/1816/1/Menulis%20Teks%20Eksposisi_%20Full.pdf#page=161) · [Riwayat FKIP UM Sumbar](https://fkip.umsb.ac.id/berita/index/1133-fkip-um-sumatera-barat-kiprah-empat-dekade-membangun-dunia-pendidikan-di-kota-padang-panjang) | Adakah SK atau laman institusi yang mengonfirmasi pangkat, tanggal berlaku, dan periode tiga penugasan tersebut? Institusi mana yang perlu dicantumkan untuk UKIN PPG? |
| Pelatihan Lemhannas | Biodata penulis mendukung judul dan tahun kedua pelatihan. Sertifikat atau daftar peserta resmi belum diperoleh. [Biodata di repositori UM Sumbar](https://eprints.umsb.ac.id/1816/1/Menulis%20Teks%20Eksposisi_%20Full.pdf#page=161) | Adakah sertifikat atau tautan daftar peserta resmi yang dapat dijadikan rujukan? |
| Penelitian 2015, 2016, dan presentasi 2018 | Entri cerpen 2015 masih bersumber dari CV. Artikel IJRTE mendukung kedua presentasi konferensi. Versi prosiding untuk judul ACER-N 2016 dan judul ICLLE 2018 belum diperoleh. [Artikel IJRTE, bagian diseminasi](https://www.ijrte.org/wp-content/uploads/papers/v8i3/C5248098319.pdf#page=8) | Adakah laporan penelitian 2015 atau versi prosiding kedua presentasi tersebut? |
| Dua entri Multicultural Education (2022) | Indeks UM Sumbar memuat rincian yang sejalan dengan CV. Entri repositori lain mencantumkan sebagian nama penulis atau berasal dari berkas cek kemiripan. Laman jurnal, naskah final dan daftar penulis lengkap belum terverifikasi. [Indeks UM Sumbar](https://eprints.umsb.ac.id/view/year/2022.html) · [Repositori UPS Tegal](https://repository.upstegal.ac.id/7162/) · [Repositori IAIN SAS Babel](https://repository.iainsasbabel.ac.id/id/eprint/281/) | Adakah PDF terbitan atau tautan penerbit yang memperlihatkan metadata dan nama seluruh penulis untuk kedua entri? |
| Tiga hak cipta Orimecatalis Presi | Nomor dan tanggal ditampilkan sesuai lampiran. Rekaman publik DJKI yang dapat dicocokkan dengan ketiga nomor belum diperoleh. | Adakah salinan surat pencatatan atau tautan resmi DJKI yang dapat dipakai? |
| Potret dan kontak | Potret menggunakan aset WebP yang telah ada di proyek. Lampiran tidak mencantumkan alamat email maupun tautan profil profesional. | Apakah potret yang tampil sudah disetujui untuk rilis, dan kontak profesional apa yang boleh ditampilkan, bila ada? |

Dokumen CV asli, catatan kerja internal, dan kontak pribadi tetap di luar data situs. Pemilik konten meninjau versi final sebelum publikasi.
