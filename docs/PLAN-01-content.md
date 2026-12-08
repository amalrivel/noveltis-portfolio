# Plan 01 — Kurasi konten

[PRD](PRD.md) · [Data terkurasi](../src/data/portfolio.json) · [Plan 02](PLAN-02-design.md)

## Hasil · 8 Desember 2026

Pengguna mengonfirmasi kebenaran seluruh data lampiran. Konten siap untuk desain. Persetujuan penerbitan situs tetap terpisah.

- [x] Cocokkan identitas, inventaris dan kategori dengan transkripsi CV.
- [x] Periksa konflik tahun buku, judul serupa dan rujukan eksternal.
- [x] Siapkan biografi singkat dan panjang, tiga bidang serta tiga usulan karya pilihan melalui featuredIds.
- [x] Pisahkan catatan internal dan kontak pribadi. Simpan cadangan sumber di luar repositori.
- [x] Validasi JSON, ID unik, referensi pilihan, judul dan tahun seluruh entri penelitian.
- [ ] Saat review akhir, pastikan Ibu menyetujui narasi, pilihan beranda dan versi yang akan dipublikasikan.

| Kelompok | CV | Dalam MVP | Di luar MVP |
|---|---:|---:|---:|
| Profil | 1 | 1 | 0 |
| Pendidikan | 6 | 3 | 3 |
| Karier | 10 | 10 | 0 |
| Pelatihan profesional | 2 | 2 | 0 |
| Pengalaman penelitian | 18 | 18 | 0 |
| Buku | 2 | 2 | 0 |
| Pencatatan hak cipta | 3 | 3 | 0 |

Pendidikan dibatasi pada S1–S3 sesuai PRD. Jabatan tanpa tahun akhir ditampilkan dengan tahun mulai. Jumlah pengalaman penelitian bukan jumlah publikasi jurnal.

### Keputusan editorial

- Pertahankan research-03 (2017) dan research-05 (2018) sebagai entri CV terpisah, tanpa klaim keduanya publikasi yang berbeda.
- Pertahankan research-10 dan research-17 dalam pengalaman penelitian sesuai CV. Jangan gandakan sebagai pelatihan yang diikuti. [Dinamisia](https://journal.unilak.ac.id/index.php/dinamisia/article/download/5348/2906/20596#page=1) mencatat terbit 2021 dan [JAHE](https://www.jahe.or.id/index.php/jahe/article/view/2084) mencatat terbit 2024 untuk entri CV 2025.
- Usulan pilihan beranda adalah buku film pendek, kajian pemetaan teks puisi dan buku teks eksposisi. Ambil judul melalui ID agar tidak ada salinan kedua.
- Foto dan email bernilai null. Untuk pratinjau gunakan inisial N dan teks “Email belum tersedia” tanpa tautan. Jangan membuat alamat fiktif atau memuat gambar kosong. Sembunyikan kontak kosong saat rilis.

### Bukti bibliografi

Gunakan cvYear untuk urutan pengalaman dalam CV, bukan klaim tanggal pelaksanaan. publicationYear adalah tahun terbit. Jika kedua tahun ditampilkan, beri label berbeda.

| Entri | Hasil pencocokan judul dan penulis |
|---|---|
| [Buku teks eksposisi](https://deepublishstore.com/produk/buku-menulis-teks-eksposisi/) | Deepublish mencatat Novelti, ISBN 978-623-02-5623-3 dan tahun **2022**. Angka 2023 pada urutan CV tidak dipakai sebagai tahun terbit. |
| [Buku film pendek](https://deepublishstore.com/produk/buku-inovasi-pembelajaran-menulis-mengoptimalkan-project/) | Deepublish mencatat Novelti bersama Shinta Safira, ISBN 978-634-01-0005-1, 2025. Pertahankan kredit kedua penulis. |
| research-11 dan 12 | Kedua URL jurnal dalam CV tidak dapat diperiksa langsung. [Indeks kampus 2022](https://eprints.umsb.ac.id/view/year/2022.html) memuat judul terkait. Pertahankan judul CV tanpa tautan, DOI atau klaim publikasi. |
| [research-13](https://www.atlantis-press.com/proceedings/icetep-21/125977209) | ICETeP 2021, artikel tersedia 5 Desember 2022, hak cipta 2023. Gunakan 2022 sesuai sitasi penerbit. |
| [research-14](https://journal.amca2012.org/index.php/ajeb/article/view/121) | Tahun CV 2023, tanggal terbit 15 Oktober 2022. |
| [research-15](https://ejournal.radenintan.ac.id/index.php/tadzkiyyah/article/view/16803) | Judul, penulis dan DOI cocok, terbit 1 Juli 2023. |
| [research-16](https://archive.conscientiabeam.com/index.php/73/article/download/3740/8113/16257#page=1) | Artikel tentang pemetaan teks puisi, judul, penulis dan DOI cocok, 2024. |
| [research-18](https://journal.ilmudata.co.id/index.php/RIGGS/article/view/5191) | Novelti tercantum sebagai salah satu penulis. Gunakan tanggal publikasi 15 Januari 2026, bukan tahun hak cipta 2025. |

Entri lainnya bersumber dari CV dan tidak diberi tautan tambahan. Email atau identitas eksternal yang ditemukan dalam publikasi tidak otomatis boleh ditampilkan.
