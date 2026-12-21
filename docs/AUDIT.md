# Audit portofolio Dr. Novelti

Audit mencakup perubahan lokal di atas commit `5ac6d5c`. Sasaran tahap B adalah Ibu mengelola tulisan, penelitian, publikasi, buku dan penghargaan. Amal mengelola profil utama, akun dan konfigurasi. Tahap C memperluas kendali Ibu ke hampir semua konten.

## Kesimpulan

Pertahankan Next.js dan Payload dalam satu aplikasi. Alur draf hingga penerbitan sudah bisa diuji secara lokal. Prioritas pertama adalah memastikan instalasi baru dapat menyajikan situs, data dapat dipulihkan, dan perubahan berikutnya diuji otomatis. Belum ada bukti yang mengharuskan pindah database.

## Sebelum memasukkan data nyata

1. **Pisahkan data operasional dari Git.** Git melacak `portfolio.db` dan [.gitignore](../.gitignore) belum mengecualikan SQLite, berkas pendampingnya atau folder media. Pada HEAD dan salinan kerja, tabel users, posts dan media masing-masing kosong. Ini risiko commit berikutnya, bukan bukti kebocoran. Cadangkan dahulu, hentikan pelacakan tanpa menghapus file lokal, lalu uji bahwa data simulasi tidak muncul di status Git. Sediakan data contoh terpisah.
2. **Tentukan kebijakan media.** [Media](../src/collections/Media.ts) memberi akses baca publik sejak unggahan, termasuk untuk file yang hanya dipakai di draf. Tentukan apakah hanya berkas siap publik yang boleh diunggah. Jika ada dokumen privat, pisahkan penyimpanannya. Tentukan format dan ukuran yang diterima serta uji pesan penolakan.
3. **Pastikan izin publikasi.** Foto sudah ada di public dan data akademik di JSON. [Ketentuan produk](../PRODUCT.md) membedakan konfirmasi CV dan izin tayang. Konfirmasikan foto, isi dan kanal kontak sebelum rilis atau membuka repositori. Email kosong dan belum ada tautan akademik.

## Sebelum peluncuran

| Temuan dan bukti | Kriteria siap |
| --- | --- |
| [Konfigurasi Payload](../src/payload.config.ts) menggunakan SQLite. Belum ada migrasi berversi di repo. README menyebut pencadangan manual. | Instalasi kosong dan peningkatan salinan lama berhasil dengan migrasi yang sama. Pulihkan database dan media ke lokasi baru, cocokkan isi, peran, dan tautan setelah restart. |
| [Klien Firebase](../src/lib/firebase.ts) memakai proyek demo. [Strategi server](../src/lib/firebase-cms-auth.ts) mematikan emulator saat produksi. [Sesi](../src/app/%28payload%29/api/firebase-session/route.ts) hanya menerima host lokal. | Pisahkan konfigurasi produksi dan emulator. Uji login kedua peran, penolakan akun tak terdaftar, pencabutan akses, sesi kedaluwarsa dan logout di staging. Pertahankan pembatasan emulator. |
| [Beranda](../src/app/%28site%29/page.tsx) menunggu tulisan sebelum merender profil. | Saat CMS gagal, identitas dan tautan karya tetap tersedia. Catat galat dan bedakan gangguan dengan daftar kosong. Pantau Beranda dan Tulisan setelah rilis. |
| [Layout](../src/app/%28site%29/layout.tsx) memakai domain contoh jika URL situs kosong. [Navigasi](../src/components/layout/site-nav.tsx) tidak memiliki menu Kontak bersyarat meski footer mendukung kontak. | Verifikasi canonical pada domain final. Uji menu dengan satu kontak disetujui dan tanpa kontak. Selaraskan PRODUCT dengan README karena kontak dibaca dari JSON, bukan SQLite. |
| [Workflow](../.github/workflows/playwright.yml) memakai npm sedangkan package.json menetapkan Bun. [Tes browser](../tests/example.spec.ts) hanya membuka playwright.dev. | Gunakan satu alur instalasi yang dapat diulang. Jalankan lint, tipe, tes, build dan tes aplikasi dalam CI dengan database sementara. Simpan skenario login dan publikasi yang sebelumnya dilaporkan di STATUS. |

Prioritaskan hosting yang mempertahankan database dan unggahan setelah deployment ulang. Uji batas biaya dan kemampuan pemulihan sebelum memilih penyedia. Jika penyimpanan lokal bersifat sementara, pindahkan data ke layanan persisten sebelum rilis.

## Tahap B dan C

- [Data saat ini](../src/data/portfolio.json) memuat 18 penelitian, 2 buku, 3 hak cipta dan 3 referensi karya pilihan. Belum ada kelompok publikasi terpisah atau penghargaan. Verifikasi sumber dan hubungan publikasi dengan penelitian bersama Ibu. Hak cipta tetap kategori tersendiri.
- Mulai dengan satu alur penelitian. Pertahankan ID publik, tahun yang belum diketahui, urutan, tampilan cetak dan tautan dari Beranda. Bandingkan semua 18 entri sebelum dan sesudah impor. Ulangi impor tanpa menggandakan data. Setelah lolos, gunakan satu sumber aktif untuk kategori tersebut.
- [Penulis](../src/collections/Posts.ts) dapat mengedit semua tulisan dan [media](../src/collections/Media.ts). Penghapusan dan [pengelolaan akun](../src/collections/Users.ts) khusus Administrator. Pertahankan pembagian ini untuk dua pengguna saat ini. Tinjau kembali bila ada penulis tambahan.
- Uji bersama Ibu menggunakan perangkat sehari-hari. Minta beliau menyimpan draf, membuka ulang, memperbaiki tahun, menerbitkan dan menemukan hasilnya tanpa arahan. Catat kebingungan dan risiko kehilangan tulisan saat sesi berakhir. Perluas ke buku, publikasi dan penghargaan setelah alur ini berhasil.
- Tahap C dapat menambahkan profil, riwayat, kontak dan kurasi Beranda. Pisahkan hak edit konten dari pengelolaan akun. Untuk studi kasus Amal, dokumentasikan keputusan, hasil uji pemulihan dan umpan balik pengguna dengan data simulasi.

## Bukti pengujian lokal

Lint (`bun run lint src scripts tests`), TypeScript (`bun run tsc --noEmit --incremental false`), empat tes (`bun test src`) dan build produksi lulus. Build menggunakan salinan sumber, dependensi yang sudah terpasang dan rahasia sementara. Instalasi dependensi dari nol belum diuji.

**Penghambat pertama yang terkonfirmasi** — Jalankan hasil build dengan `next start`, PAYLOAD_SECRET sementara dan DATABASE_URL mengarah ke file SQLite baru tanpa menjalankan server pengembangan. Ulangi pada build yang sama dengan salinan database proyek yang memiliki skema tetapi tanpa tulisan.

| Rute | SQLite baru | Skema tersedia |
| --- | --- | --- |
| / | 500 | 200 |
| /profil/ | 200 | 200 |
| /karya/ | 200 | 200 |
| /tulisan/ | 500 | 200 |

Log server menunjukkan `SQLITE_ERROR: no such table: posts`. Jadikan migrasi awal dan pengujian empat rute dari database baru syarat rilis. Jangan mengandalkan database pengembang untuk deployment.

Hasil konsisten di Chromium 360 px tanpa JavaScript dan 1280 px dengan JavaScript. Dengan skema tersedia, setiap halaman memiliki satu h1 dan tidak meluap horizontal. Tautan karya pertama dari Beranda memindahkan fokus dan :target ke ID yang sama. Pertahankan perilaku ini saat migrasi.

Tanpa NEXT_PUBLIC_SITE_URL, canonical mengarah ke novelti.example. Daftar Tulisan tidak memiliki canonical dan [sitemap](../src/app/sitemap.ts) hanya berisi tiga rute. Tambahkan daftar serta artikel terbit dan periksa ulang setelah publikasi atau penarikan artikel.

Audit ini tidak mengulang login emulator, uji artikel berisi media, pemulihan cadangan lengkap, pengukuran performa lapangan, pengujian pembaca layar atau uji bersama Ibu. Hasil browser berasal dari pemeriksaan sementara di luar suite repo.
