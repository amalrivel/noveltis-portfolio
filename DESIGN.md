# Arah desain · Akademik hangat

**Status** — Arah Akademik hangat diterapkan pada tiga halaman dan diperiksa ulang pada 9 Desember 2026. Uji pembaca dan persetujuan desain masih terbuka. Bukti teknis ada di [Plan 05](docs/PLAN-05-quality.md).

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
- `muted-foreground` (`#625E58`) pada `card` (`#F3EFE6`): **5,61:1** (lulus AA)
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
Nama lengkap                       Tombol menu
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

Ketiga kolom di atas menunjukkan tiga layar terpisah. Di bawah 768 px, tombol Menu membuka daftar tautan di bawah baris nama dan mendorong konten ke bawah. Mulai 768 px, tautan tampil langsung di header. Menu lipat memakai elemen HTML `details` dan `summary` sehingga tetap dapat dibuka tanpa JavaScript. Foto resmi diutamakan bila sudah disetujui.

## 5. Interaksi dan aksesibilitas

- Navigasi utama menggunakan tautan, aria-current pada halaman aktif dan garis bawah sebagai petunjuk tambahan. Sediakan tautan lewati navigasi.
- Tautan daftar isi memindahkan fokus ke kategori yang dipilih. Judul tujuan menjadi marun dan bergaris bawah. Entri karya tujuan menampilkan latar kertas sedikit lebih gelap dan garis marun tipis di tepi kiri. Semua kategori tetap terbaca lewat pencarian peramban dan cetak.
- Tautan biasa memiliki penanda selain warna. Fokus tidak tertutup dan urutan Tab mengikuti urutan isi. Target sentuh 44 × 44 px bila memungkinkan.
- Rasio kontras minimal 4,5 banding 1 untuk teks biasa dan 3 banding 1 untuk teks besar serta penanda kontrol yang bermakna. Periksa [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- Ikon dekoratif diabaikan pembaca layar. Gunakan teks alternatif foto yang menambahkan informasi. Jika foto mengulang identitas di sampingnya, gunakan alt kosong.
- Chevron pada tombol Menu berputar selama 150 ms untuk menandai keadaan terbuka. Panah “Telusuri karya” bergeser 2 px saat diarahkan kursor. Tombol memberi umpan balik singkat saat ditekan dan indikator fokus tampil langsung. Preferensi pengurangan gerak meniadakan transisi. Pada cetak, gunakan teks gelap di kertas putih, hilangkan navigasi, pertahankan konteks judul dan cegah pemisahan entri pendek antarhalaman.

## 6. Spesifikasi skenario Plan 02 (390 px & 1440 px)

| Layar | Keputusan tata letak 1440 px & 390 px | Penanganan kondisi batas |
|---|---|---|
| **Beranda (`/`)** | Potret 4:5 berada di kanan identitas. Pada ponsel, potret mengecil agar nama, peran, dan afiliasi tetap satu kelompok. Biografi dan aksi memakai seluruh lebar di bawah identitas. Karya pilihan tampil sebelum Bidang kepakaran dan memakai Card shadcn dengan garis tipis dan radius 14 px. | **Tanpa foto:** monogram `N` berada di kiri peran dan afiliasi pada ponsel. **Tanpa email:** bagian kontak disembunyikan sesuai F06. |
| **Profil (`/profil`)** | Judul “Profil akademik” membedakan halaman dari Beranda. Nama dan afiliasi tetap terbaca dalam biografi. Daftar kronologis memakai kolom tahun `10.5rem` dan kolom rincian pada desktop. Pada ponsel, tahun tampil di atas entri. | **Jabatan tumpang tindih:** tiap jabatan tampil pada baris tersendiri bersama institusinya. **Tahun akhir kosong:** gunakan `Mulai <tahun>` sampai periode dikonfirmasi. |
| **Penelitian & Karya (`/karya`)** | Daftar isi ringkas setelah pengantar menaut ke `#penelitian`, `#buku` dan `#hak-cipta`. Panel mengikuti lebar isi dan dapat membungkus di layar sempit. Lebar kolom tahun atau tanggal mengikuti Profil. | **Judul panjang:** tampil utuh dengan pembungkusan teks. **Buku tanpa tahun pasti:** diletakkan di akhir kategori dengan label “Tahun belum dikonfirmasi”. **Tiga ciptaan bertanggal sama:** tiap baris menampilkan tanggal, judul lengkap dan nomor pencatatan sebagai satu kesatuan. |
| **Cetak (A4)** | Margin 15 mm, konten selebar area cetak, latar putih dan teks gelap. Gunakan kolom tanggal 7 rem di kiri rincian. | Sembunyikan kontrol navigasi, tautan entri, dan tombol salin. Alirkan baris sebagai blok dan hindari pemenggalan di dalam entri. Judul bagian mengikuti entri pertama saat halaman berpindah. |

## 7. Pemilihan komponen (Plan 02)

Pemeriksaan mencakup `components.json` berjenis `base-rhea`, Button dan Card lokal, serta contoh Card dan Collapsible di registry shadcn/ui melalui MCP. Menu tetap memakai `details` agar berfungsi tanpa JavaScript.

| Kebutuhan | Kandidat | Keputusan | Alasan |
|---|---|---|---|
| **Navigasi utama** | Tautan langsung, Collapsible shadcn, `details` | **Menu lipat HTML pada layar sempit** | Tombol dan tautan setinggi minimal 44 px. Dengan JavaScript, memilih tautan atau beralih ke desktop menutup menu. Escape menutup menu dari dalam panel dan mengembalikan fokus ke tombol Menu. |
| **Aksi utama** | `Button` (`button.tsx` lokal) | **Gunakan `buttonVariants` pada `<Link>` / `<a>`** | Mempertahankan semantik tautan untuk perpindahan halaman tanpa tombol bersarang di dalam tautan. `Button` dipakai bila ada aksi non-navigasi (mis. salin email jika tersedia). |
| **Karya pilihan** | Card lokal | **Card dengan radius 14 px** | Mengelompokkan tiga karya dan memberi jalur langsung ke entri arsip. |
| **Pemisah bagian** | `Separator` | **Utilitas `border-b border-border`** | Cukup dengan border semantik Tailwind, tidak perlu dependensi komponen tambahan. |
| **Daftar & kategori** | `Badge`, `Accordion` | **Heading + daftar HTML semantik (`<section>`, `<ol>`/`<ul>`)** | Semua entri harus langsung terbaca oleh pencarian halaman (`Ctrl+F`) dan tercetak utuh pada A4 (F04, F07). |
| **Bingkai foto** | `AspectRatio` | **CSS `aspect-[4/5]` + dimensi eksplisit** | Cukup untuk menjaga ruang gambar tanpa wrapper klien. |
| **Komponen mandiri baru** | — | **Tidak dibuat** | Seluruh kebutuhan terpenuhi oleh HTML semantik, token Tailwind, dan `button.tsx` lokal. |
