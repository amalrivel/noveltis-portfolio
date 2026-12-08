# Plan 05 — Pengujian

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
| 8 Desember 2026, konfigurasi lokal | Detektor Impeccable, Windows | `hooks status` menunjukkan `enabled`. Simulasi `PostToolUse` berhasil memindai `src/app/page.tsx`. | Lulus untuk uji langsung | Pengelola meninjau izin hook di Codex sebelum memverifikasi pemanggilan otomatis. |
| 8 Desember 2026, ekspor Next.js 16.5.1 | F01–F05, Brave/Windows | Ketiga halaman diuji pada viewport 320, 360, 390, 768, 1024 dan 1440 px tanpa luapan horizontal. Menu aktif, fokus keyboard, tautan lewati isi, tiga jangkar kategori dan sorotan entri karya setelah navigasi dan muat ulang lulus. Target sentuh header dan aksi Beranda setinggi 44 px. | Lulus untuk skenario yang diuji | Server statis lokal mengembalikan 404 pada beberapa permintaan prefetch segmen. Periksa di hosting. Uji pembaca, browser kedua, zoom 200%, pembaca layar dan cetak A4 masih terbuka. |
| 8 Desember 2026, ekspor Next.js 16.5.1 | Pemeriksaan kode dan hasil ekspor | Lint sumber, TypeScript, build, pemindaian Impeccable, kontras warna teks, serta asersi pengurutan, label tahun, ID pilihan dan aset ekspor lulus. | Lulus untuk skenario yang diuji | `bun test` tidak menemukan suite. Audit privasi, Lighthouse serta varian foto dan email yang sudah disetujui masih terbuka. |

Gunakan status lulus, gagal, terhambat atau belum diuji. Hentikan rilis untuk data bocor, kesalahan identitas, fungsi utama gagal atau build bermasalah. Perbaiki, uji ulang kasus yang gagal dan jalur terkait. Teruskan bukti ke [Plan 06](PLAN-06-launch.md).
