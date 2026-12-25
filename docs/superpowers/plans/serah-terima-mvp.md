# Serah terima manual MVP

Amal dan pendamping menentukan arah. Pendamping menulis dokumen, meninjau alur, diff dan bukti, lalu menyiapkan rekomendasi. Amal memilih worker, mengirim tugas, menjalankan verifikasi dan memutuskan penerimaan. Worker hanya mengimplementasikan paket yang dikirim. Tidak ada delegasi otomatis.

## Prompt siap salin untuk satu worker di dev

```text
Kerjakan paket 01–04 MVP noveltis-portfolio sebagai satu penugasan di branch dev. Saya (Amal) menangani verifikasi dan penerimaan. Kerjakan berurutan 01 → 02 → 03 → 04 dalam satu sesi. Jangan membuat branch, worktree, atau memanggil agent lain.

Baca AGENTS.md, docs/STATUS.md, jalankan git status --short --branch dan periksa perubahan terkait. Jika branch bukan dev, laporkan sebelum mengedit. Baca PRODUCT.md, DESIGN.md, panduan Next.js lokal yang relevan di node_modules/next/dist/docs/ dan kedua dokumen berikut.
- docs/superpowers/specs/2026-12-26-mvp-profil-karya-design.md
- docs/superpowers/plans/2026-12-26-mvp-profil-karya.md

Gunakan superpowers:executing-plans untuk paket 01–04 saja. Ikuti kontrak, lokasi berkas dan kriteria tes dalam rencana. Pertahankan desain publik dan gunakan kontrol bawaan Payload dengan label dan bantuan berbahasa Indonesia.

01 — Sembunyikan Tulisan dari Beranda, navigasi, dashboard, metadata, sitemap dan API publik termasuk versi. Daftar dan detail harus merespons HTTP 404. Hentikan kueri Tulisan di halaman publik. Pertahankan kode, data dan akses internal admin. Uji dengan artikel terbit di database sementara.

02 — Tambahkan peran owner (Pemilik). Hanya admin dan owner dengan UID Google terdaftar dan terverifikasi boleh masuk. Tolak sesi lama author tanpa menghapus atau mempromosikan akunnya. Lindungi akun, peran, media dan Tulisan di server serta API. Perbarui skrip pemberian akses dan panduan lokal.

03 — Buat global profile untuk seluruh data profil, kontak, daftar riwayat terurut dan foto. Pemilik dapat menambah, mengedit, mengosongkan dan menghapus. Batasi unggahan profil ke gambar dengan teks alternatif. Lindungi media lama dan berkas yang masih dirujuk.

04 — Buat koleksi works untuk penelitian, publikasi mandiri, buku, hak cipta dan penghargaan. Tambahkan pilihan Beranda terurut pada profile. Validasi judul, tahun dan URL HTTP(S) opsional. Jaga ID publik tetap unik dan stabil, cegah pilihan ganda dan bersihkan referensi saat karya dihapus. Simpan langsung tanpa draf. Pastikan penghapusan bisa dibatalkan dan kesalahan tidak menghilangkan masukan.

Tulis tes sebelum implementasi setiap paket. Saya menjalankan perintah verifikasi dan generator. Siapkan perintah, prasyarat, efek dan hasil yang diharapkan. Gabungkan pemeriksaan yang berulang jika memungkinkan. Lanjutkan pekerjaan yang tidak bergantung pada hasil saya. Jika benar-benar terblokir, jelaskan kebutuhan spesifiknya. Jangan mengklaim tes lulus tanpa bukti.

Jangan kerjakan 05–07. Profil dan karya publik tetap membaca JSON sampai paket 06. Jangan mengimpor data, mengubah stack, menyentuh database nyata, kredensial, compose.yaml, deployment atau konfigurasi layanan. Jangan commit atau push. Pertahankan perubahan lain di workspace.

Setelah 04, berhenti dan serahkan satu laporan dengan rincian per paket mengikuti docs/superpowers/plans/serah-terima-mvp.md. Sertakan berkas bersama, risiko regresi, tes yang belum dijalankan, urutan perintah untuk saya dan langkah uji manual dashboard. Jangan lanjut ke 05.
```

## Untuk paket berikutnya

Salin pesan di bawah setelah mengganti bagian dalam kurung siku. Kirim hanya setelah meninjau hasil paket sebelumnya. Untuk checkout lain, lampirkan tiga dokumen ini jika belum tersedia dan pastikan worker memiliki perubahan prasyarat yang telah diterima.

```text
Kerjakan hanya paket [nomor dan nama] dari docs/superpowers/plans/2026-12-26-mvp-profil-karya.md. Prasyarat yang sudah diterima [paket dan revisi]. Catatan peninjauan [catatan atau kosong].
Baca dan ikuti AGENTS.md, panduan Next.js lokal, docs/superpowers/specs/2026-12-26-mvp-profil-karya-design.md dan ketentuan umum rencana. Gunakan superpowers:executing-plans untuk paket ini saja. Tulis tes sebelum implementasi. Serahkan seluruh perintah verifikasi kepada saya (Amal). Jangan delegasikan, commit, push, deploy, mengganti stack atau menyentuh data nyata. Laporkan hasil sesuai docs/superpowers/plans/serah-terima-mvp.md lalu berhenti.
```

## Format laporan worker

```text
Paket dan revisi awal:
Ringkasan perubahan yang terlihat pengguna:
Berkas diubah, ditambah atau dihapus beserta alasannya:
Kriteria penerimaan → lokasi implementasi → nama tes → bukti atau belum diverifikasi:
Perintah untuk Amal beserta direktori, prasyarat, efek dan hasil yang diharapkan:
Hasil yang sudah diterima dari Amal:
Risiko, penyimpangan dari rencana dan cara membatalkan perubahan paket ini:
Keputusan yang diperlukan dari Amal:
```

## Kembali ke percakapan ini

Kirim laporan worker dan keluaran verifikasi yang sudah disamarkan. Jika worker bekerja di direktori yang sama, pendamping dapat membaca perubahan langsung. Jika terpisah, sertakan diff lengkap termasuk isi berkas baru atau referensi revisi yang bisa diakses. Jangan kirim token, kredensial, CV mentah atau database.

Pendamping memeriksa cakupan, perilaku, perubahan di luar tugas, risiko regresi dan kesesuaian bukti. Hasilnya berupa rekomendasi **terima**, **perlu perbaikan** atau **menunggu bukti**, dengan lokasi berkas dan langkah reproduksi bila relevan. Amal memutuskan. Jika perlu perbaikan, pendamping menyiapkan pesan koreksi untuk worker yang sama.

## Sebelum peluncuran

Amal memastikan izin publikasi situs, kontak dan foto, cadangan serta latihan pemulihan, pemetaan UID produksi, login dan logout nyata, penolakan akun asing, serta persistensi data dan foto setelah restart. Lakukan satu alur bersama Ibu dengan data yang boleh dipublikasikan. Ubah profil, tambah karya, lihat hasil dari sesi terpisah, batalkan penghapusan, lalu hapus entri uji. Pastikan Tulisan tetap tertutup. Catat hasil per langkah. Keputusan peluncuran berada pada Amal.
