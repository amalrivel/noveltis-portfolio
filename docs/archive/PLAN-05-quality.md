# Plan 05 — Pengujian

> **Arsip Desember 2026.** Dokumen ini merekam rencana dan hasil saat itu. Untuk pekerjaan baru, lihat [arah produk](../../PRODUCT.md) dan [status terkini](../STATUS.md).

[PRD dan urutan kerja](PRD.md)

Catat tanggal, versi build, hasil aktual dan temuan untuk setiap pemeriksaan.

- [ ] Jalankan lint, pemeriksaan TypeScript, bun test dan build. Uji pengurutan lintas tahun, tahun kosong, entri setahun dan ID pilihan yang hilang.
- [ ] Uji hasil ekspor pada 360, 390, 768, 1024 dan 1440 px. Periksa judul panjang, zoom 200%, navigasi keyboard, fokus, kontras dan pengurangan gerak sesuai WCAG 2.2 AA.
- [ ] Periksa semua tautan, anchor langsung, kontak kosong, konsistensi jumlah entri serta pratinjau cetak A4/PDF.
- [ ] Audit HTML, aset dan data keluaran untuk memastikan tidak ada data privat atau catatan internal. Periksa duplikasi dan dependensi tak terpakai.
- [ ] Jalankan Lighthouse pada build produksi yang boleh diindeks. Target Performance ≥90, Accessibility ≥95 dan SEO ≥95. Periksa ulang SEO setelah domain aktif.

## Kriteria selesai
Tidak ada error build, tautan rusak atau kebocoran data. Target terpenuhi dan pemeriksaan aksesibilitas manual tercatat.

## Matriks penerimaan

Gunakan build statis yang sama untuk seluruh pemeriksaan. Lakukan pengujian dengan data contoh sementara untuk kondisi kosong. Jangan mengubah data produksi demi pengujian.

| ID | Langkah | Hasil yang diharapkan |
|---|---|---|
| F01 | Gunakan Tab, Shift+Tab dan Enter dari awal pada setiap URL, lalu ulangi tanpa JavaScript. | Tautan lewati isi bekerja, urutan logis, fokus terlihat, tidak ada kendali yang menjebak pengguna. |
| F02 | Tampilkan beranda 10 detik, lalu minta pembaca menyebutkan identitas dan bidang. Buka setiap karya pilihan. | Jawaban cocok dengan profil dan tiap tautan mencapai judul yang sama. |
| F03 | Cari periode rektor dan bandingkan dua jabatan bertumpang tindih dengan CV. | Tahun serta institusi cocok. Entri terbuka tidak dinyatakan aktif tanpa konfirmasi. |
| F04 | Uji dua entri setahun, satu tahun kosong dan judul terpanjang. | Urutan stabil, entri tanpa tahun di akhir, judul penuh terbaca di 360 px. |
| F05 | Dari beranda buka tiap kategori. Salin URL, buka tab baru lalu muat ulang. | Maksimal dua klik. Judul tujuan terlihat dan tidak tertutup navigasi. |
| F06 | Bangun versi dengan dan tanpa foto dan email. | Alamat yang diizinkan bisa disalin. Tanpa data tidak ada gambar rusak, tautan mati atau ruang kosong. |
| F07 | Cetak Profil dan Karya melalui pratinjau PDF A4. Periksa setiap halaman. | Teks dapat dipilih. Judul, tahun, ISBN dan nomor pencatatan terbaca. Tidak ada menu atau baris hilang. |
| F08 | Ubah judul pilihan pada salinan data uji. Ulangi dengan ID ganda dan referensi hilang. | Perubahan tampil konsisten. Data rusak terdeteksi sebelum rilis. |
| F09 | Buka sumber HTML dan metadata setiap URL. Bandingkan preview dan produksi. | Judul unik, URL final benar, data Person cocok dengan profil. Preview privat tidak menjadi canonical. |

## Metode dan bukti

1. **Otomatis.** Catat hasil bun run lint, bunx tsc --noEmit, bun test dan bun run build. Jalankan pengujian logika tanpa memasang framework tambahan jika Bun mencukupi.
2. **Visual.** Periksa ketiga URL pada lima lebar di atas, lalu uji reflow pada 320 CSS px. Paling sedikit periksa satu mesin browser lain bila tersedia. Catat perangkat yang belum diuji.
3. **Aksesibilitas.** Periksa heading dan landmark, bahasa, nama tautan, kontras, urutan fokus, pembesaran teks, serta satu alur dengan pembaca layar. Gunakan [WCAG 2.2](https://www.w3.org/TR/WCAG22/) sebagai acuan. Skor otomatis tidak membuktikan kepatuhan penuh.
4. **Performa.** Jalankan Lighthouse tiga kali per URL dengan profil mobile yang sama dan catat median tiap kategori. Laporkan pengaruh proteksi preview pada SEO secara terpisah. Setelah rilis, bila data lapangan cukup, periksa [Core Web Vitals](https://web.dev/articles/vitals) persentil ke-75 untuk LCP ≤2,5 detik, INP ≤200 ms dan CLS ≤0,1. Jangan menyamakan data lab dengan data pengunjung.
5. **Privasi.** Periksa isi HTML, JSON, payload halaman dan berkas publik. Cari catatan transkripsi, nama berkas CV, alamat pribadi dan data yang ditahan. Jangan menyalin temuan sensitif ke laporan publik.

## Catatan pengujian

| Tanggal dan build | ID dan perangkat | Hasil aktual | Status | Bukti dan tindak lanjut |
|---|---|---|---|---|
| 9 Desember 2026, audit Plan 02 | F01–F07 · Chromium lokal, 320/390/1440 px dan PDF A4 | Tiga halaman tanpa luapan horizontal. Menu, tautan lewati isi, fokus dan Escape diperiksa. Jalur Telusuri karya → Buku memperlihatkan ISBN. Rektor dan Pj. Rektor memiliki baris terpisah. Daftar isi memiliki area sentuh minimal 44 × 44 px. Varian uji menampilkan monogram, email contoh, dan buku tanpa tahun di urutan terakhir. Seluruh 3 halaman PDF Profil dan 4 halaman PDF Karya diperiksa. Judul bagian dan entri pertama tetap bersama, termasuk judul buku yang sebelumnya terpotong. | Lulus untuk skenario yang diuji | Lint sumber, TypeScript, tiga uji data, dan ekspor lulus. Build memakai pengaturan worker lokal sementara. Uji pembaca dan persetujuan desain masih terbuka. |
| 9 Desember 2026, audit Plan 01 | F02–F06, F08 · Bun dan HTML ekspor | Lint sumber, TypeScript, dan tiga uji data lulus. Asersi HTML memeriksa inventaris 41 entri, lima label kepakaran, tiga tautan karya pilihan, rincian sitasi yang baru dilengkapi, dan kontak kosong. | Lulus untuk skenario yang diuji | Lint seluruh repositori melaporkan 93 peringatan dari skrip Impeccable. Build standar gagal pada loopback Turbopack. Ekspor lulus dengan satu worker dan worker threads sementara. Konfigurasi proyek dipulihkan. Pembandingan dengan CV asli dan uji visual baru belum dilakukan pada audit ini. |
| 9 Desember 2026, audit markup Next.js 16.5.1 | F01, F02, F05, F09 · Chromium bawaan Codex | Enter pada tautan Profil membuka URL kanonis dan menandai halaman aktif. Menu ponsel tertutup setelah membuka arsip. Uji pembanding `Link` pada karya pilihan menggulir ke entri, tetapi fokus tetap di `body` dan `:target` tidak aktif. Pada hasil akhir, tautan penelitian pilihan dan tautan entri buku memfokuskan dan menyorot entri. HTML ekspor memuat URL berakhiran garis miring, fragmen lokal, dan JSON-LD yang dapat diparse. | Lulus untuk hasil akhir | [Konvensi App Router](PLAN-04-development.md#konvensi-nextjs-app-router). Build kembali memakai worker threads sementara. |
| 9 Desember 2026, ekspor lampiran lengkap | F02–F06, F08, Chromium bawaan Codex | Asersi mencocokkan 41 entri dari enam kategori, lima tema, metadata tanggal, urutan penelitian, dan tiga tautan pilihan dengan HTML statis. Ketiga halaman diperiksa pada lebar 320, 390, 768, dan 1440 px tanpa luapan horizontal. Enter membuka tautan pilihan dan mengarahkan fokus ke penelitian pilihan atau kategori Buku. URL hak cipta tetap membawa pembaca ke kategori setelah muat ulang. Lint, TypeScript, dan ekspor lulus. HTML tiga halaman tidak memuat alamat email atau nama berkas CV asli. | Lulus untuk skenario yang diuji | Build standar terhalang oleh loopback Turbopack. Ekspor berhasil dengan worker threads sementara dan konfigurasi proyek dipulihkan. `bun test` belum menemukan suite. Cetak A4, pembaca layar, Lighthouse, dan uji hosting masih terbuka. |
| 9 Desember 2026, perbaikan P2 | F2–F6 kritik, browser lokal | Judul buku pilihan terlihat pada viewport awal 390 × 844 dan 1440 × 900. Kategori kosong memberi tautan ke Buku. Enter pada daftar isi memindahkan fokus ke bagian dan judul bergaris bawah. Tautan entri memfokuskan baris buku. Kembali ke atas memfokuskan header. Lint, TypeScript dan build lulus. | Lulus untuk skenario yang diuji | F8 menunggu konfirmasi periode pendidikan dan jabatan. |
| 9 Desember 2026, metadata buku pilihan | F1 (P1 kritik), F02, F04, F08 | Beranda dan entri Buku menampilkan 2022, Deepublish, dan ISBN 978-623-02-5623-3 dari data yang sama. Tautan buku pilihan membuka entri yang disorot. Judul di entri arsip menaut ke katalog penerbit. Diperiksa di browser pada 390 dan 1440 px serta pada HTML hasil ekspor. | Lulus | [Katalog penerbit](https://deepublishstore.com/produk/buku-menulis-teks-eksposisi/) dan [Plan 01](PLAN-01-content.md#bukti-bibliografi). |
| 9 Desember 2026, navigasi lipat | F01, browser lokal dan ekspor statis | Panel mendorong isi halaman ke bawah. Enter dan Spasi membuka menu, Tab menuju tautan pertama, dan Escape mengembalikan fokus ke Menu. Memilih tautan aktif dan Profil menutup menu. Peralihan 767–768 px menutup panel dan menampilkan tautan desktop. Pada ekspor 320 px dengan JavaScript diblokir, menu dapat dibuka dan tautan Karya berfungsi dengan `aria-current="page"`. | Lulus untuk skenario yang diuji | Lint sumber, TypeScript, dan build lulus. Uji pembaca layar masih terbuka. |
| 9 Desember 2026, animasi esensial | F01–F02, browser lokal | Durasi panel 220 ms terukur pada 390 px. Escape mengembalikan fokus ke hamburger, dan memilih Profil menutup panel. Durasi transisi panah 150 ms terukur pada 1440 px. Lint, TypeScript, dan ekspor lulus. | Lulus untuk skenario yang diuji | Aturan pengurangan gerak terverifikasi di CSS hasil ekspor. Pengambilan frame dan pengujian mode pengurangan gerak di browser belum dilakukan. |
| 9 Desember 2026, revisi tata letak | F02, F05, F06, browser lokal | Potret berdampingan dengan judul dan daftar isi memuat tiga target sentuh 44 px tanpa luapan pada 320, 390, 590, 768, dan 1440 px. Ketiga jangkar bekerja via Enter. `#hak-cipta` tetap menjadi tujuan setelah muat ulang. | Lulus untuk skenario yang diuji | Uji pengguna tetap terbuka. |
| 9 Desember 2026, Next.js 16.5.1 | F06, potret Beranda | WebP 640 × 800 px termuat pada lebar 320, 390, 768 dan 1440 px tanpa luapan horizontal. Foto tampil di bawah aksi pada ponsel dan di kanan mulai 768 px. Ekspor memuat WebP tanpa JPEG sumber. | Lulus untuk skenario yang diuji | Persetujuan publikasi tetap mengikuti Plan 06. |
| 9 Desember 2026, Next.js 16.5.1 | F01, F02, F06, browser lokal | Beranda lulus pada 320, 390, 618, 767, 768 dan 1440 px tanpa luapan horizontal. Sheet menandai Profil sebagai aktif, menutup setelah navigasi, dengan Escape dan ketika viewport melewati breakpoint. Fokus kembali ke hamburger setelah Escape. Radius Card terukur 14 px. Build statis lulus. | Lulus untuk skenario yang diuji | Foto resmi dan mode tanpa JavaScript belum diuji di browser. |
| 8 Desember 2026, konfigurasi lokal | Detektor Impeccable, Windows | `hooks status` menunjukkan `enabled`. Simulasi `PostToolUse` berhasil memindai `src/app/page.tsx`. | Lulus untuk uji langsung | Pengelola meninjau izin hook di Codex sebelum memverifikasi pemanggilan otomatis. |
| 8 Desember 2026, ekspor Next.js 16.5.1 | F01–F05, Brave/Windows | Ketiga halaman diuji pada viewport 320, 360, 390, 768, 1024 dan 1440 px tanpa luapan horizontal. Menu aktif, fokus keyboard, tautan lewati isi, tiga jangkar kategori dan sorotan entri karya setelah navigasi dan muat ulang lulus. Target sentuh header dan aksi Beranda setinggi 44 px. | Lulus untuk skenario yang diuji | Server statis lokal mengembalikan 404 pada beberapa permintaan prefetch segmen. Periksa di hosting. Uji pembaca, browser kedua, zoom 200%, pembaca layar dan cetak A4 masih terbuka. |
| 8 Desember 2026, ekspor Next.js 16.5.1 | Pemeriksaan kode dan hasil ekspor | Lint sumber, TypeScript, build, pemindaian Impeccable, kontras warna teks, serta asersi pengurutan, label tahun, ID pilihan dan aset ekspor lulus. | Lulus untuk skenario yang diuji | `bun test` tidak menemukan suite. Audit privasi, Lighthouse serta varian foto dan email yang sudah disetujui masih terbuka. |

Gunakan status lulus, gagal, terhambat atau belum diuji. Hentikan rilis untuk data bocor, kesalahan identitas, fungsi utama gagal atau build bermasalah. Perbaiki, uji ulang kasus yang gagal dan jalur terkait. Teruskan bukti ke [Plan 06](PLAN-06-launch.md).
