# Revisi keempat paket 06 · Tes Kontak antarhalaman

Playwright melaporkan 43 lulus dan 1 gagal. Rekaman Chromium menunjukkan klik dari Profil mencapai `/#kontak`, elemen `#kontak` terlihat, dan gambar terakhir memperlihatkan judul Kontak di layar. Pemeriksaan `:target` gagal di tests/public.spec.ts baris 264 sebelum pemeriksaan posisi dan sebelum iterasi Karya. Proyek mobile-no-js lulus.

Dalam navigasi klien, Link dapat memperbarui riwayat dan menggulir ke fragmen tanpa mengaktifkan `:target`. Rujuk node_modules/next/dist/docs/app/api-reference/components/link.md, node_modules/next/dist/client/components/app-router.js baris 108–110 dan layout-router.js baris 153–159. Rancangan MVP mensyaratkan fokus dan sorotan pada karya dan penghargaan. Untuk Kontak antarhalaman, revisi ketiga meminta URL Beranda yang tepat dan bagian tujuan masuk area pandang.

## Penugasan worker

Kerjakan di dev, baca AGENTS.md dan docs/STATUS.md, lalu periksa git status --short --branch. Pertahankan seluruh perubahan lokal. Batasi perubahan pada tes Kontak antarhalaman di tests/public.spec.ts dan catatan singkat di docs/STATUS.md.

1. Jadikan /profil/ dan /karya/ dua tes mandiri dengan mendaftarkan test di dalam loop kedua path. Pertahankan awalan nama "contact link from other pages" dan cantumkan path asal agar laporan menunjukkan rute yang gagal. Dengan demikian kegagalan dari Profil tidak menghalangi pengujian dari Karya.
2. Untuk kedua proyek, pertahankan klik nyata pada tautan /#kontak yang terlihat. Pada mobile-no-js buka summary Menu dahulu. Periksa URL akhir secara tepat dengan baseUrlOf(testInfo) ditambah /#kontak. Pola akhiran lama juga bisa cocok dengan /profil/#kontak.
3. Pertahankan pemeriksaan visibilitas dan toBeInViewport() untuk #kontak. Pastikan heading bernama persis Kontak di dalam bagian itu terlihat dan masuk area pandang. Untuk skenario antarhalaman ini, periksa :target hanya pada mobile-no-js yang memakai navigasi bawaan browser. Jelaskan alasannya secara singkat dalam komentar bahasa Inggris.
4. Pertahankan seluruh asersi :target pada tautan lokal Beranda, serta fokus dan sorotan karya dan penghargaan. Jangan mengubah SiteNav, halaman atau gaya, menaikkan timeout, melewati tes, atau menambahkan scroll, reload, manipulasi hash maupun fokus buatan di tes.

Amal menjalankan verifikasi. Jangan menjalankan generator, lint, typecheck, tes, build, server, impor, commit, push, deployment atau memanggil agen lain. Laporkan perubahan dan berhenti untuk review.

## Verifikasi Amal

Jika hanya tes dan dokumentasi berubah, build yang dipakai saat kegagalan masih bisa digunakan. Pastikan port 3210 kosong.

```sh
bun run test:e2e --grep "contact link from other pages"
bun run test:e2e
```

Diharapkan empat kasus terfokus dan 46 kasus keseluruhan jika tidak ada perubahan jumlah tes lain.
