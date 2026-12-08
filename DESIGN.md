# Arah desain · Akademik hangat

**Status** — Arah Akademik hangat diterapkan pada tiga halaman dan diperhalus pada 8 Desember 2026. Uji pembaca dan persetujuan rilis masih menunggu. Bukti teknis ada di [Plan 05](docs/PLAN-05-quality.md).

## 1. Identitas

Gunakan karakter halaman buku akademik. Nama dan judul karya menjadi penanda utama. Biarkan rentang tahun dan garis tipis memandu mata saat membaca arsip. Hindari carousel, angka prestasi dekoratif, deretan kartu seragam dan efek mengetik.

| Token semantik | Usulan | Pemakaian |
|---|---|---|
| background | #FAF8F3 | Kertas gading |
| foreground | #252522 | Judul dan isi utama |
| primary | #792E38 | Tautan, aksi dan penanda aktif |
| primary-foreground | #FFFFFF | Teks aksi utama |
| muted-foreground | #625E58 | Penerbit, afiliasi dan keterangan |
| border | #DCD6CC | Garis dekoratif, jangan dijadikan satu-satunya penanda kontrol |
| ring | #792E38 | Fokus pada latar terang |

Pemetaan menggunakan variabel CSS shadcn dan tema Tailwind. Hasil uji kontras WCAG 2.2 (perhitungan luminansi relatif):

- `foreground` (`#252522`) pada `background` (`#FAF8F3`): **14,48:1** (lulus AA/AAA)
- `primary` (`#792E38`) pada `background` (`#FAF8F3`): **8,75:1** (lulus AA/AAA)
- `primary-foreground` (`#FFFFFF`) pada `primary` (`#792E38`): **9,29:1** (lulus AA/AAA)
- `muted-foreground` (`#625E58`) pada `background` (`#FAF8F3`): **6,07:1** (lulus AA)
- `border` (`#DCD6CC`) pada `background` (`#FAF8F3`): **1,36:1** (hanya garis dekoratif, tidak dipakai sebagai satu-satunya penanda kontrol atau batas klik)

Gunakan indikator fokus `outline: 2px solid #792E38` dengan `outline-offset: 3px` agar tetap terlihat jelas pada latar terang maupun di sekitar tombol marun.

## 2. Tipografi dan ruang

| Elemen | Desktop | Ponsel |
|---|---|---|
| Judul halaman · Source Serif 4 | 48–60 px | 34–40 px |
| Judul bagian · Source Serif 4 | 30–36 px | 26–30 px |
| Judul karya · Source Serif 4 | 20–22 px | 18–20 px |
| Narasi · Source Sans 3 | 18 px | 17 px |
| Metadata · Source Sans 3 | 15–16 px | 15–16 px |

Gunakan ukuran relatif dan biarkan teks membesar. Lebar isi maksimal sekitar 1120 px, paragraf 60–75 karakter per baris, tinggi baris narasi 1,6. Margin ponsel 20 px dengan ruang antarbagian 40–48 px, desktop 56–80 px. Gunakan angka tabular pada kolom tahun.

## 3. Wireframe desktop

~~~text
BERANDA
Nama lengkap                   Beranda    Profil    Penelitian & Karya
──────────────────────────────────────────────────────────────────────
Peran dan nama                              Foto resmi bila disetujui
Afiliasi dan biografi singkat               atau ruang baca dipersempit
[Telusuri karya]    Lihat profil
──────────────────────────────────────────────────────────────────────
Bidang kepakaran yang disetujui
Karya pilihan                                          Semua karya →
Tahun · Kategori      Judul lengkap yang menaut ke entri
──────────────────────────────────────────────────────────────────────
Email profesional bila tersedia                       Kembali ke atas

PROFIL
Nama dan biografi
Pendidikan
2014–2018             S3 · Universitas Negeri Padang
Perjalanan karier
2015–2019             Rektor · Universitas Muhammadiyah Sumatera Barat
Pelatihan profesional
Tahun                 Nama pelatihan

PENELITIAN & KARYA
Penelitian      Buku      Hak cipta
Pengalaman penelitian
Tahun                 Judul lengkap
Buku
Tahun                 Judul lengkap
                      Penerbit · ISBN
Hak cipta
Tanggal               Judul ciptaan · Nomor pencatatan
~~~

## 4. Wireframe ponsel

~~~text
Nama lengkap
Beranda · Profil · Penelitian & Karya
────────────────────────────────────
Beranda             Profil              Karya
Nama dan peran      Biografi            Indeks kategori
Afiliasi            Pendidikan          Judul kategori
Biografi singkat    Tahun               Tahun
Telusuri karya      Jenjang dan kampus  Judul tanpa elipsis
Lihat profil        Karier              Metadata
Foto opsional       Pelatihan           Entri berikutnya
Kepakaran
Karya pilihan
~~~

Ketiga kolom di atas menunjukkan tiga layar terpisah. Tiap layar hanya satu kolom. Izinkan menu berpindah baris sebelum mempertimbangkan Sheet. Foto resmi diutamakan jika tersedia. Gravir Minangkabau hanya usulan dekoratif yang perlu ditinjau, tanpa fungsi sebagai pengganti potret.

## 5. Interaksi dan aksesibilitas

- Navigasi utama menggunakan tautan, aria-current pada halaman aktif dan garis bawah sebagai petunjuk tambahan. Sediakan tautan lewati navigasi.
- Pertahankan judul kategori terlihat sesudah navigasi fragmen. Judul kategori tujuan menjadi marun. Entri karya tujuan menampilkan latar kertas sedikit lebih gelap dan garis marun tipis di tepi kiri. Semua kategori tetap terbaca lewat pencarian peramban dan cetak.
- Tautan biasa memiliki penanda selain warna. Fokus tidak tertutup dan urutan Tab mengikuti urutan isi. Target sentuh 44 × 44 px bila memungkinkan.
- Rasio kontras minimal 4,5 banding 1 untuk teks biasa dan 3 banding 1 untuk teks besar serta penanda kontrol yang bermakna. Periksa [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- Ikon dekoratif diabaikan pembaca layar. Gunakan teks alternatif foto yang menambahkan informasi. Jika foto mengulang identitas di sampingnya, gunakan alt kosong.
- Transisi singkat pada warna tautan sudah cukup. Hormati prefers-reduced-motion. Pada cetak, gunakan teks gelap di kertas putih, hilangkan navigasi, pertahankan konteks judul dan cegah pemisahan entri pendek antarhalaman.

## 6. Spesifikasi skenario Plan 02 (390 px & 1440 px)

| Layar | Keputusan tata letak 1440 px & 390 px | Penanganan kondisi batas |
|---|---|---|
| **Beranda (`/`)** | Nama menjadi judul utama, diikuti peran dalam serif miring, afiliasi, biografi dan aksi. Desktop menempatkan bingkai potret 4:5 di kanan. Kepakaran disusun sebagai daftar bersekat garis tipis, dan karya pilihan berada di atas latar kertas yang sedikit lebih gelap. | **Tanpa foto:** monogram `N` memakai Source Serif 4 miring dan latar `#F3EFE6`. Pada ponsel, monogram mengecil dan berada di samping peran dan afiliasi. Bila tersedia, foto resmi tampil setelah aksi pada ponsel. **Tanpa email:** bagian kontak disembunyikan sesuai F06. |
| **Profil (`/profil`)** | Judul “Profil akademik” membedakan halaman dari Beranda. Nama dan afiliasi tetap terbaca dalam biografi. Daftar kronologis memakai kolom tahun `10.5rem` dan kolom rincian pada desktop. Pada ponsel, tahun tampil di atas entri. | **Jabatan tumpang tindih:** tiap jabatan tampil pada baris tersendiri bersama institusinya. **Tahun akhir kosong:** gunakan `Mulai <tahun>` sampai periode dikonfirmasi. |
| **Penelitian & Karya (`/karya`)** | Indeks kategori `#penelitian`, `#buku` dan `#hak-cipta` tampil di atas arsip. Lebar kolom tahun atau tanggal mengikuti Profil. | **Judul panjang:** tampil utuh dengan pembungkusan teks. **Buku tanpa tahun pasti:** diletakkan di akhir kategori dengan label “Tahun belum dikonfirmasi”. **Tiga ciptaan bertanggal sama:** tiap baris menampilkan tanggal, judul lengkap dan nomor pencatatan sebagai satu kesatuan. |
| **Cetak (A4)** | Kontainer melebar penuh (`max-width: 100%`), latar `#FFFFFF`, teks `#000000`/`#252522`. | Sembunyikan tautan lewati navigasi, header navigasi, subnavigasi jangkar, dan tombol "Kembali ke atas". Terapkan `break-after: avoid` pada `h1, h2, h3` agar judul bagian tidak terpisah dari entri pertama, serta `break-inside: avoid` pada setiap baris entri. |

## 7. Pemilihan komponen (Plan 02)

Pemeriksaan dilakukan pada berkas lokal (`components.json` berjenis `base-rhea` / Base UI + Tailwind 4, dan [button.tsx](src/components/ui/button.tsx)). Server MCP shadcn/ui belum terpasang pada sesi ini, sehingga evaluasi mengacu pada komponen lokal dan spesifikasi registry shadcn/ui:

| Kebutuhan | Kandidat | Keputusan | Alasan |
|---|---|---|---|
| **Navigasi utama** | `NavigationMenu`, `Sheet` | **HTML `<nav>` + `<a>` / `<Link>`** | Tiga tautan pendek (`Beranda`, `Profil`, `Penelitian & Karya`) muat pada 390 px dengan `flex-wrap` dan target sentuh `min-height: 44px`. `Sheet` tidak diperlukan dan menghindari JS klien tambahan. |
| **Aksi utama** | `Button` (`button.tsx` lokal) | **Gunakan `buttonVariants` pada `<Link>` / `<a>`** | Mempertahankan semantik tautan untuk perpindahan halaman tanpa tombol bersarang di dalam tautan. `Button` dipakai bila ada aksi non-navigasi (mis. salin email jika tersedia). |
| **Pemisah bagian** | `Separator` | **Utilitas `border-b border-border`** | Cukup dengan border semantik Tailwind, tidak perlu dependensi komponen tambahan. |
| **Daftar & kategori** | `Badge`, `Accordion` | **Heading + daftar HTML semantik (`<section>`, `<ol>`/`<ul>`)** | Semua entri harus langsung terbaca oleh pencarian halaman (`Ctrl+F`) dan tercetak utuh pada A4 (F04, F07). |
| **Bingkai foto** | `AspectRatio` | **CSS `aspect-[4/5]` + dimensi eksplisit** | Cukup untuk menjaga ruang gambar tanpa wrapper klien. |
| **Komponen mandiri baru** | — | **Tidak dibuat** | Seluruh kebutuhan terpenuhi oleh HTML semantik, token Tailwind, dan `button.tsx` lokal. |
