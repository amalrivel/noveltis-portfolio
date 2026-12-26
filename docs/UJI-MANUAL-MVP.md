# Mencoba dashboard sebagai Ibu

Tujuan latihan ini adalah memastikan Ibu dapat masuk, mengubah profil, mengelola karya dan melihat hasilnya sebagai pengunjung. Gunakan akun Google simulasi dengan peran **Pemilik** (`owner`). Login Google sungguhan masuk paket 07.

Gunakan dua terminal di direktori proyek. Hentikan server Next.js atau emulator lama yang memakai port 3000, 4000 atau 9099. Panduan ini memakai `.env` dan data Auth Emulator yang sudah tersedia di komputer Amal. Untuk komputer baru, ikuti [persiapan lokal](../README.md#mulai-di-komputer-lokal) terlebih dahulu.

## 1. Jalankan emulator di terminal 1

```sh
bun run firebase:auth
```

Biarkan terminal ini berjalan. [Firebase Emulator UI](http://127.0.0.1:4000/) menyediakan menu **Authentication** untuk menyalin User UID. Perintah ini memuat akun simulasi dari `.firebase-data` dan menyimpan perubahan ke sana saat dihentikan dengan Ctrl+C. Gunakan `bun run firebase:init` hanya untuk komputer yang belum memiliki data emulator.

## 2. Siapkan dashboard di terminal 2

Jalankan blok ini dari direktori proyek. Ulangi blok yang sama saat membuka terminal baru untuk melanjutkan latihan. Folder `.local-backups/latihan-ibu` diabaikan Git dan dipakai kembali selama namanya sama. Untuk latihan baru yang kosong, pilih nama folder baru.

```sh
TEST_DIR="$PWD/.local-backups/latihan-ibu"
export DATABASE_URL="file://$TEST_DIR/portfolio.db"
export PAYLOAD_MEDIA_DIR="$TEST_DIR/portfolio-media"
export FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
export NEXT_PUBLIC_FIREBASE_AUTH_PORT=9099
mkdir -p "$PAYLOAD_MEDIA_DIR" && bun run dev --hostname 127.0.0.1 --port 3000
```

Buka [dashboard](http://127.0.0.1:3000/admin/) sekali. Tunggu sampai halaman login tampil agar Payload selesai membuat tabel. Bila sudah memiliki akses di database latihan ini, langsung masuk dan lanjut ke langkah 5.

Klik **Masuk dengan Google**. Pilih atau buat akun simulasi untuk Ibu di popup Google emulator. Gunakan alamat fiktif, misalnya `ibu.latihan@example.test`. Penolakan “Akun Google ini belum diberi akses ke dashboard” pada percobaan pertama menunjukkan pembatasan akses bekerja.

Salin **User UID** dari menu **Authentication** di emulator. Hentikan hanya server di terminal 2 dengan Ctrl+C. Biarkan emulator aktif dan gunakan terminal 2 yang sama untuk langkah berikutnya agar target database tetap benar.

## 3. Isi data portofolio awal sekali saja

Jika ingin mulai dengan profil dan karya kosong, lewati langkah ini. Untuk mencoba tampilan dengan data portofolio yang sudah ada, jalankan simulasi sebelum mengedit Profil atau Karya.

```sh
bun scripts/import-portfolio.ts --database "${TEST_DIR:?}/portfolio.db" --media-dir "${PAYLOAD_MEDIA_DIR:?}"
```

Periksa target yang dicetak. Database dan media harus berada di dalam direktori latihan. Hanya bila terlihat `Validation: ok` dan `Readiness: ready for a one-time import.`, jalankan penulisan berikut.

```sh
bun scripts/import-portfolio.ts --database "${TEST_DIR:?}/portfolio.db" --media-dir "${PAYLOAD_MEDIA_DIR:?}" --write
```

Harapkan `Import completed.` dan `Readback summary:`. Bila sudah diimpor, lewati penulisan. Jika muncul konflik atau status commit tidak pasti, hentikan impor dan ikuti [petunjuk pemulihan](../README.md#kegagalan-pemulihan-dan-impor-ulang). Jangan arahkan impor ke database proyek atau produksi.

## 4. Beri peran Pemilik dan masuk kembali

Ganti `UID_DARI_EMULATOR` dengan UID akun simulasi Ibu. Jalankan di terminal 2 yang sama. Periksa lokasi yang dicetak sebelum memberikan akses. Skrip pemberian akses membaca `DATABASE_URL` dari terminal ini.

```sh
echo "${DATABASE_URL:?}" "${PAYLOAD_MEDIA_DIR:?}"
```

Keduanya harus menunjuk ke direktori latihan. Selanjutnya jalankan

```sh
bun run cms:grant "UID_DARI_EMULATOR" owner
```

Setelah muncul `Granted CMS role: owner`, jalankan kembali server.

```sh
bun run dev --hostname 127.0.0.1 --port 3000
```

Buka [dashboard](http://127.0.0.1:3000/admin/) dan masuk dengan akun simulasi yang sama. Akun admin terpisah bersifat opsional. Jika ingin menguji admin, gunakan UID simulasi lain dengan peran `admin`. Memberi peran baru pada UID yang sama akan mengganti peran sebelumnya.

## 5. Coba pekerjaan sehari-hari

Gunakan jendela biasa untuk dashboard dan jendela privat untuk [Beranda](http://127.0.0.1:3000/), [Profil](http://127.0.0.1:3000/profil/) dan [Karya](http://127.0.0.1:3000/karya/). Setiap kali menyimpan, muat ulang halaman pengunjung tanpa memulai ulang server.

- [ ] Masuk sebagai Pemilik. Pastikan Profil dan Karya tersedia, sedangkan Akun dan Tulisan tersembunyi.
- [ ] Di **Profil → Identitas**, tambahkan “Uji dashboard” pada Biografi singkat. Simpan dan periksa Beranda.
- [ ] Ganti foto dengan gambar uji, isi **Teks alternatif**, lalu simpan Profil. Sistem mengisi tujuan **Foto profil** secara otomatis untuk unggahan baru Pemilik. Pastikan foto tampil dan dapat dilepas.
- [ ] Tambah, ubah, urutkan dan hapus satu entri pendidikan. Periksa hasil di Profil. Uji email dan tautan akademik di tab Kontak.
- [ ] Buat buku “Buku Latihan Ibu” di Karya. Kosongkan ID publik agar dibuat otomatis. Isi tahun terbit dan tautan eksternal. Simpan lalu ubah judulnya. Pastikan tujuan tautan tetap sama.
- [ ] Di **Profil → Karya pilihan**, masukkan buku tadi ke urutan pertama. Jika sudah ada tiga pilihan, keluarkan satu pilihan dahulu. Simpan dan klik buku dari Beranda.
- [ ] Hapus hanya buku latihan. Pastikan buku hilang dari daftar dan pilihan Beranda, sedangkan karya lain tetap ada.
- [ ] Keluar. Pastikan akun simulasi lain yang belum diberi akses tetap ditolak.
- [ ] Hentikan server dan emulator dengan Ctrl+C. Jalankan ulang langkah 1 dan 2 dengan folder yang sama. Masuk kembali dan periksa perubahan terakhir tanpa impor atau pemberian akses ulang.

Jika login gagal, pastikan emulator berjalan, popup diizinkan dan browser menggunakan `127.0.0.1` secara konsisten. Jika pemberian akses berhasil tetapi akun tetap ditolak, cocokkan UID dan database yang dipakai server dengan terminal pemberian akses. Gunakan `bun run dev` selama pengujian login lokal.

Saat selesai, hentikan kedua proses dengan Ctrl+C dan tutup terminal latihan agar pengaturan database sementara tidak terbawa ke sesi lain. Folder latihan tetap tersimpan. Payload dapat membuat ulang berkas tipe dan peta impor ketika server pengembangan berjalan. Periksa perubahan Git sebelum commit.
