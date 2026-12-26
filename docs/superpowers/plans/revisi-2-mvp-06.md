# Revisi kedua paket 06

Tinjauan statis di `dev` menemukan dua kasus yang belum tercakup. Perbaikan menu Kontak, urutan Profil, fokus hak cipta, pengujian pemuatan foto dan penghapusan satu pilihan sudah sesuai secara statis. Amal menjalankan verifikasi setelah peninjauan.

## Prompt untuk worker

```text
Kerjakan revisi kedua paket 06 saja di dev. Ikuti AGENTS.md, docs/STATUS.md, docs/superpowers/plans/serah-terima-mvp-06.md dan panduan Next.js lokal yang relevan. Periksa git status --short --branch. Pertahankan seluruh perubahan lokal paket 05 dan 06. Tulis kasus regresi terlebih dahulu.

1. Pertahankan tujuan tautan karya saat isi CMS berubah.

Di src/lib/academic-works.ts baris 225–260, getArchiveWorkAnchors memilih akhiran berdasarkan semua ID yang ada saat ini. Jika semula hanya ada karya ber-ID buku, tautannya /karya/#karya-buku. Setelah karya lain ber-ID karya-buku ditambahkan, tautan yang sudah dibagikan menunjuk karya kedua. ID pertama kini mendapat karya-buku-2. Tes src/lib/portfolio.test.ts baris 68–86 hanya menguji setiap keadaan secara terpisah.

Gunakan aturan fragmen yang stabil untuk setiap publicId, terlepas dari penambahan, penghapusan atau pengurutan karya lain. Pertahankan tautan asli yang aman, khususnya seluruh ID dari portfolio.json. Salah satu pilihan adalah memetakan ID yang berbenturan ke ruang nama khusus dan menangani juga ID yang sudah memakai awalan khusus itu. Jangan mengubah publicId di database. Pertimbangkan ID tetap pada kedua halaman, termasuk awal-halaman dan konten-utama, serta daftar-isi-karya, judul-penelitian, judul-buku, judul-hak-cipta dan ketiga ID bagian Karya. Saat ini penghargaan langsung memakai item.id sehingga dapat berbenturan di Profil.

Gunakan pemetaan yang sama untuk href Beranda, id entri Karya dan penghargaan, serta tautan entri buku. Sesuaikan tes untuk memeriksa invariannya. Bandingkan URL karya pertama sebelum dan sesudah karya kedua ditambah dan dihapus. Uji pula benturan dengan ID tetap di Profil. Pastikan target unik, tepat pada entri yang dimaksud, dapat menerima fokus dan memiliki sorotan :target. Pertahankan kasus ID lama yang aman dan kedua proyek Playwright.

2. Pastikan skrip mutasi hanya menerima identitas eksekusi Playwright yang aktif.

Di scripts/e2e-mutate.ts baris 206–214, argumen CLI memilih direktori dan menjadi pembanding runId dalam runtime.json. Jika proses mewarisi NOVELTIS_E2E_RUN_ID=A tetapi argumennya B dan direktori B memiliki runtime B yang lengkap, pengecekan sekarang menerima B. Playwright sudah meneruskan ID melalui environment. Tolak ID environment yang hilang atau tidak valid dan perbedaan dengan argumen sebelum membuka target atau menginisialisasi Payload. Gunakan konstanta e2eRunIdEnv yang tersedia. Pertahankan pemeriksaan jalur, mode privat dan isi runtime.

Di src/lib/e2e-runtime.test.ts, teruskan ID environment secara eksplisit ke subprocess. Tambahkan kasus dua direktori A dan B yang masing-masing konsisten dengan runtime miliknya. Pastikan proses dengan environment A dan argumen B ditolak dengan pesan identitas spesifik dan kedua berkas tetap utuh. Pastikan tes lama untuk runtime tidak cocok dan symlink tetap mencapai pemeriksaan masing-masing. Gunakan target sementara saja.

Jangan melakukan refactor di luar dua poin ini, mengubah stack, menyentuh data nyata atau memperbaiki kegagalan paket lama. Jangan menjalankan generator, lint, typecheck, tes, build, server, simulasi atau impor. Jangan commit, push, deploy, memanggil agen lain atau memulai paket 07. Perbarui docs/STATUS.md singkat, laporkan perubahan dan tes per poin serta perintah verifikasi untuk Amal, lalu berhenti.
```
