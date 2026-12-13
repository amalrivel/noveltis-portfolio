# Plan 02 — Desain dan navigasi

> **Arsip Desember 2026.** Dokumen ini merekam rencana dan hasil saat itu. Untuk pekerjaan baru, lihat [arah produk](../../PRODUCT.md) dan [status terkini](../STATUS.md).

[PRD dan urutan kerja](PRD.md)

Gunakan [rancangan awal](../../DESIGN.md) dan judul karya terpanjang dari CV.

- [x] Susun tampilan 390 dan 1440 piksel untuk ketiga halaman. Tampilkan potret pratinjau bila tersedia, inisial N sebagai pengganti, dan kontak hanya bila alamat tersedia sesuai F06. [Spesifikasi](../../DESIGN.md#tata-letak)
- [x] Periksa keterbacaan, navigasi aktif, fokus keyboard, kontras warna, dan hasil cetak A4. [Bukti pengujian](PLAN-05-quality.md#catatan-pengujian)
- [x] Periksa Button, Card, dan Sheet lokal serta contoh Card dan Collapsible dari registry shadcn/ui melalui MCP. [Keputusan komponen](../../DESIGN.md#interaksi)
- [x] Catat hasil pemeriksaan teknis dan keputusan visual di [DESIGN.md](../../DESIGN.md). Perubahan memakai komponen yang sudah ada, CSS, dan markup halaman.
- [ ] Dapatkan persetujuan pengguna atas desain desktop dan ponsel.

## Kriteria selesai
Pengguna menyetujui desain desktop dan ponsel. Pengunjung dapat menemukan buku dari beranda dalam dua klik.

## Skenario rancangan

| Layar | Kondisi yang perlu digambar | Hal yang dinilai |
|---|---|---|
| Beranda | Dengan foto dan tanpa foto, dengan dan tanpa email | Identitas tetap jelas dan aksi utama tidak bergeser ke area sulit ditemukan |
| Profil | Dua jabatan tumpang tindih dan satu tahun akhir kosong | Pembaca dapat membedakan setiap jabatan beserta institusinya |
| Karya | Judul panjang berbahasa Inggris, buku tanpa tahun, tiga ciptaan bertanggal sama | Judul tetap utuh, tiap nomor terkait dengan entri yang benar |
| Cetak | Profil dan karya lebih dari satu halaman A4 | Judul bagian tidak terpisah dari entri pertama |

## Pemilihan komponen

Ikuti [aturan proyek](../../AGENTS.md). Periksa komponen lokal terlebih dahulu. Bila belum ada, cari di [registry shadcn/ui](https://ui.shadcn.com/docs/components) dan periksa contoh melalui MCP setelah konfigurasi tersedia. Nilai komponen berdasarkan semantik dan perilaku keyboard.

| Kebutuhan | Kandidat | Keputusan awal |
|---|---|---|
| Navigasi | Tautan langsung, Collapsible shadcn, `details` | Tautan langsung di desktop dan menu lipat HTML di bawah 768 px. |
| Aksi utama | Button | Pertahankan semantik tautan untuk perpindahan halaman. Hindari tombol bersarang di dalam tautan. |
| Pemisah | Separator | Gunakan border untuk garis dekoratif. |
| Kategori | Badge, Accordion | Mulai dengan teks dan heading biasa agar semua entri terbaca serta tercetak. |
| Foto | Aspect Ratio | Gunakan dimensi intrinsik jika cukup untuk menjaga ruang foto. |

Jika adaptasi dan komposisi tidak mencukupi, jelaskan fungsi, alternatif yang dicoba, keterbatasan dan beban pemeliharaan. Tunggu persetujuan pengguna sebelum membuat komponen UI mandiri dari awal.

## Review desain

- [x] Tindak lanjuti permintaan navigasi lipat. Menu membuka tautan langsung di bawah nama situs. Gunakan [Plan 05](PLAN-05-quality.md) untuk bukti navigasi dan fokus.
- [x] Tindak lanjuti anotasi pada lebar 590 px. Satukan potret dengan kelompok identitas dan tata tautan kategori sebagai daftar isi. Bukti ada di [Plan 05](PLAN-05-quality.md).
- [x] Tindak lanjuti tiga anotasi Beranda pada 9 Desember 2026. Sheet sempat dipakai di bawah 768 px. Implementasi saat ini memakai menu HTML `details` dan `summary` sesuai [desain navigasi](../../DESIGN.md). Kelompokkan monogram dengan peran dan afiliasi, lalu terapkan radius 14 px pada Card Karya pilihan. Bukti uji ada di [Plan 05](PLAN-05-quality.md).
- [ ] Minta pembaca mengamati beranda selama 10 detik lalu menyebut nama dan kepakaran tanpa petunjuk.
- [ ] Minta pembaca menemukan ISBN dan periode rektor dari ponsel. Catat klik, kesalahan dan teks yang membingungkan.
- [x] Simpan enam tangkapan layar 390 dan 1440 px serta dua pratinjau cetak A4 pada lampiran lokal tinjauan Plan 02. Daftar komponen dan keputusan revisi tersedia di [DESIGN.md](../../DESIGN.md).

