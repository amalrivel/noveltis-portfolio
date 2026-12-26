# Revisi paket 06 sebelum verifikasi Amal

Review statis pada cabang `dev` dengan paket 05 dan 06 di direktori kerja yang sama. Tes dan aplikasi belum dijalankan dalam review ini. Salin blok berikut ke worker.

```text
Kerjakan revisi paket 06 saja di dev. Baca AGENTS.md, docs/STATUS.md, docs/superpowers/plans/serah-terima-mvp-06.md dan panduan Next.js lokal yang relevan. Periksa git status --short --branch. Pertahankan perubahan lokal paket 05 dan 06, desain, kontrak impor, pembacaan per permintaan, aturan akses publik, JSON-LD, penutupan Tulisan dan tes yang sudah ada. Tulis kasus regresi sebelum perbaikan.

1. Isolasi target mutasi Playwright sebelum mengizinkan penghapusan.

scripts/e2e-fixtures.ts baris 6–16 memilih berkas runtime di direktori sementara hanya berdasarkan port. scripts/e2e-server.ts baris 175–191 menulis alamat database, media dan rahasia ke sana. scripts/e2e-mutate.ts baris 207–235 langsung mempercayai isinya. Operasi reset dan clear dapat menghapus data dengan overrideAccess. Berkas lama atau milik proses lain tidak boleh menentukan target.

Gunakan direktori sementara privat yang unik per eksekusi dan bagikan identitas eksekusi antara Playwright, server dan proses mutasi melalui mekanisme lokal yang tepercaya. Sesuaikan playwright.config.ts bila perlu. Turunkan lokasi test.db dan media dari direktori milik eksekusi aktif. Tolak target di luar direktori itu, tautan yang mengarah keluar, identitas tidak cocok atau data runtime tidak lengkap sebelum inisialisasi Payload. Hindari mengambil jalur database bebas dari JSON. Jaga rahasia uji tetap privat. Bersihkan hanya artefak eksekusi itu pada kegagalan maupun penghentian normal. Jangan membuat endpoint mutasi publik.

Tambahkan tes dengan dua direktori sementara untuk membuktikan operasi ditolak jika identitas atau lokasi tidak cocok dan data di direktori lain tetap utuh. Jangan menguji penolakan dengan menulis ke database proyek.

2. Perbaiki tes navigasi Kontak di tests/public.spec.ts baris 174. Tautan pertama di src/components/layout/site-nav.tsx berada di nav desktop yang tersembunyi di ponsel. Pada mobile-no-js, buka summary Menu melalui interaksi pengguna, pilih tautan Kontak di dalam details yang terbuka, lalu periksa navigasi ke /#kontak dan bagian tujuannya. Pada desktop gunakan navigasi yang terlihat. Pertahankan pemeriksaan saat kontak kosong. Jangan sekadar menghapus asersi visibilitas.

3. Hormati urutan daftar yang disimpan Ibu. src/globals/Profile.ts menyediakan pengurutan manual untuk pendidikan, karier dan pelatihan. src/app/(site)/profil/page.tsx baris 30–32 menyortir kembali berdasarkan tahun. Gunakan urutan dari readPortfolio untuk ketiga daftar ini. Pertahankan aturan tahun untuk arsip Karya dan penghargaan. Uji dua entri berbeda tahun yang sengaja disusun berlawanan dengan urutan tahun lalu tukar posisi melalui Payload. Pastikan sesi pengunjung melihat urutan terbaru setelah muat ulang. Jangan mengubah JSON atau urutan yang tersimpan saat impor.

4. Lengkapi perilaku karya pilihan dan pengujiannya. Di src/app/(site)/karya/page.tsx baris 203–207, beri entri hak cipta kemampuan menerima fokus yang sama dengan buku dan penelitian. Uji hak cipta pilihan dari Beranda, termasuk :target, fokus dan sorotan pada kedua proyek Playwright. Pastikan publicId yang sama dengan ID bagian halaman, misalnya buku, tidak membuat dua sasaran DOM. Pertahankan fragmen lama yang sudah berfungsi dan gunakan pemetaan yang sama untuk href serta id jika terjadi benturan.

Di tests/public.spec.ts gunakan operasi delete-work yang sudah tersedia untuk menghapus satu karya yang masih dipilih tanpa mengatur ulang featuredWorks secara manual. Pastikan entri serta tautannya hilang setelah muat ulang dan pilihan lain tetap ada dalam urutan yang benar. Skenario clear saja tidak membuktikan ini karena juga mengosongkan featuredWorks secara eksplisit. Periksa pula bahwa foto awal dan pengganti benar-benar dapat dimuat dari media uji, misalnya dengan naturalWidth > 0 sesudah gambar dimuat. Pertahankan pemulihan data uji dalam finally.

Jangan menjalankan generator, lint, typecheck, tes, build, server, simulasi atau impor. Verifikasi dijalankan Amal. Jangan menyentuh data atau kredensial nyata, mengubah stack, memulai paket 07, menyelidiki kegagalan lama di luar cakupan, commit, push, deploy atau memanggil agen lain.

Perbarui docs/STATUS.md secara singkat. Laporkan per poin berkas, perilaku sebelum dan sesudah, tes regresi, risiko tersisa serta urutan verifikasi untuk Amal. Tandai semua yang belum diuji dan berhenti untuk review.
```
