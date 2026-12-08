# Plan 02 — Desain dan navigasi

[PRD dan urutan kerja](PRD.md)

Gunakan [rancangan awal](../DESIGN.md) dan judul karya terpanjang dari CV.

- [x] Susun tampilan 390 dan 1440 piksel untuk ketiga halaman. Prioritaskan foto resmi bila tersedia. Selama foto kosong, tampilkan inisial N. Gunakan teks “Email belum tersedia” tanpa tautan di pratinjau saat alamat kosong. (Bukti: [DESIGN.md](../DESIGN.md) §6 dan pratinjau HTML interaktif `plan-02-design-preview.html`)
- [x] Periksa keterbacaan, navigasi aktif, fokus keyboard, tampilan cetak dan kontras warna. (Bukti: uji rasio kontras WCAG 2.2 dengan Bun: `foreground/background` 14,48:1, `primary/background` 8,75:1, `primary-foreground/primary` 9,29:1, `muted-foreground/background` 6,07:1; fokus `2px solid #792E38`, `aria-current="page"`, tautan lewati navigasi, dan aturan `@media print`)
- [x] Periksa komponen lokal, lalu cari contoh shadcn/ui melalui MCP. Pertimbangkan Button untuk aksi dan Sheet hanya bila navigasi tidak muat. (Catatan: [button.tsx](../src/components/ui/button.tsx) dan [components.json](../components.json) diperiksa; server MCP shadcn belum terpasang pada sesi ini; keputusan komponen dicatat di [DESIGN.md](../DESIGN.md) §7 tanpa `Sheet` dan tanpa komponen mandiri baru)
- [ ] Catat hasil review dan keputusan visual. Minta persetujuan sebelum membuat komponen mandiri dari awal. (Keputusan visual awal sudah dicatat di [DESIGN.md](../DESIGN.md); menunggu hasil review pengguna)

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

Ikuti [aturan proyek](../AGENTS.md). Periksa komponen lokal terlebih dahulu. Bila belum ada, cari di [registry shadcn/ui](https://ui.shadcn.com/docs/components) dan periksa contoh melalui MCP setelah konfigurasi tersedia. Nilai komponen berdasarkan semantik dan perilaku keyboard.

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
- [x] Tindak lanjuti tiga anotasi Beranda pada 9 Desember 2026. Gunakan Sheet di bawah 768 px, kelompokkan monogram dengan peran dan afiliasi, lalu terapkan radius 14 px pada Card Karya pilihan. Bukti uji ada di [Plan 05](PLAN-05-quality.md).
- [ ] Minta pembaca mengamati beranda selama 10 detik lalu menyebut nama dan kepakaran tanpa petunjuk.
- [ ] Minta pembaca menemukan ISBN dan periode rektor dari ponsel. Catat klik, kesalahan dan teks yang membingungkan.
- [ ] Simpan rancangan final tiga halaman pada dua lebar, daftar komponen terpilih dan keputusan revisi. Perbarui DESIGN.md sebelum [Plan 03](PLAN-03-foundation.md).

