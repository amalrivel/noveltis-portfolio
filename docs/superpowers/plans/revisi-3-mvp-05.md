# Revisi ketiga paket 05 · Validasi ID karya pilihan

Tinjauan statis menemukan satu penghambat sebelum verifikasi. Salin blok berikut ke worker.

```text
Kerjakan revisi ketiga paket 05 di branch dev. Ikuti AGENTS.md dan docs/STATUS.md. Periksa git status --short --branch dan pertahankan semua perubahan lokal.

Fokus hanya pada validasi featuredWorkIds dan tes regresinya. Di src/lib/portfolio-import.ts baris 159, prepareSource memakai assertArrayOfRecords untuk featuredWorkIds. Helper itu menolak semua string, sedangkan PortfolioData di src/types/portfolio.ts baris 121 dan data asli di src/data/portfolio.json baris 51–55 memakai string[]. Semua daftar berisi ID valid akhirnya ditolak sebelum mencapai assertWorkId.

1. Mulai dengan tes terfokus di src/lib/portfolio-import.test.ts. Pastikan validatePortfolioSource menerima tiga ID asli, satu ID valid dan array kosong. Pastikan string tunggal, elemen objek, angka, null, string kosong dan ID berspasi tepi ditolak. Gunakan kembali cakupan yang sudah ada untuk referensi hilang, duplikat dan batas tiga. Pertahankan asersi kesetaraan serta urutan ID setelah impor dan tes CLI untuk simulasi, tulis dan skipped. Jangan melemahkan asersi.
2. Periksa featuredWorkIds dengan Array.isArray dan pertahankan pesan "Invalid featuredWorkIds: expected an array." untuk nilai non-array sesuai tes CLI. Gunakan loop assertWorkId yang sudah ada untuk setiap elemen. Pertahankan getValidatedPortfolio untuk duplikat dan referensi, serta batas maksimal tiga pilihan. Tetap gunakan assertArrayOfRecords untuk daftar objek lainnya. Jangan mengubah kontrak data, JSON, foto, skema, transaksi, media, CLI atau halaman publik.
3. Perbarui docs/STATUS.md secara singkat. Laporkan berkas, perubahan, cakupan tes dan hal yang belum dijalankan. Jangan menjalankan generator, lint, typecheck, tes, build, simulasi atau impor. Jangan menyentuh database nyata, menangani 11 kegagalan lama, memulai paket 06–07, commit, push, deploy atau memanggil agen lain. Amal menjalankan verifikasi.
```
