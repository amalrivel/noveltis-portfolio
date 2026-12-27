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

## A. Bahasa dan identitas visual (06.5A)

Lakukan setelah server dev dan emulator berjalan seperti langkah 1–2. Gunakan akun Pemilik dan data latihan. Buka admin di jendela privat baru agar preferensi dari sesi lama tidak memengaruhi pemeriksaan bahasa. Buka situs publik di jendela lain tanpa sesi admin.

- [ ] **Browser berbahasa Inggris** — Atur bahasa browser menjadi English (misalnya `en-US`), buka `/admin/` di jendela privat baru, lalu masuk. Pastikan layar masuk, Dasbor, daftar Karya, formulir Profil, tombol, petunjuk, dialog konfirmasi, validasi dan pemberitahuan memakai bahasa Indonesia. Tidak boleh muncul **Save**, **Cancel**, **Delete**, **Edit**, **Dashboard** atau **Logout**; tindakan utama harus membaca **Simpan**, **Batal**, **Hapus**, **Ubah** dan **Keluar**. Saat mengubah tata letak Dasbor lalu membatalkan perubahan, pesan konfirmasi harus menyebut **Dasbor**, bukan **dashboard**. Jika kontrol tata letak tidak tersedia untuk peran yang diuji, catat hal itu dan andalkan tes `dashboard:discardMessage`.
- [ ] **Tema terang** — Pada pengaturan sistem yang sama, aktifkan preferensi gelap (`prefers-color-scheme: dark`) dan muat ulang dashboard. Payload Admin harus tetap terang dengan latar gading dan aksen marun, bukan tema gelap.
- [ ] **Identitas visual desktop (1280 px)** — Periksa layar masuk, daftar Karya dan formulir Profil/Karya. Latar gading `#FAF8F3`, permukaan sekunder `#F3EFE6`, teks `#252522`, tombol utama marun `#792E38` dengan teks putih, dan tautan marun bergaris bawah. Di DevTools, pastikan judul benar-benar dirender dengan **Source Serif 4** dan isi dengan **Source Sans 3** (Computed/Rendered Fonts); tab Network harus menunjukkan berkas `.woff2` lokal dari origin yang sama berstatus 200/304, tanpa permintaan ke Google Fonts.
- [ ] **Batas kontrol dan fokus** — Periksa input teks, textarea dan dropdown **Jenis karya** yang dapat diedit, tanpa galat. Batas normal `#8F8476` harus jelas terhadap kedua permukaan (minimal 3 banding 1). Arahkan penunjuk sebelum memberi fokus untuk melihat batas `#7D7265`. Tekan Tab untuk melihat fokus marun. Pada **Profil → Karier → Masih berjalan**, cek keterbacaan batas checkbox, fokus keyboard dan tanda centang saat menekan Spasi. Periksa radio jika tersedia. Kedua kontrol ini memakai penanda di bagian dalam saat diarahkan penunjuk. Garis dekoratif kartu, tabel dan dialog tetap lembut.
- [ ] **Tab Profil** — Buka **Profil → Identitas**, lalu periksa tab **Kontak** dan **Pendidikan** saat tab lain terbuka. Tab yang belum dipilih tidak boleh tampak pudar dan harus terbaca (kontras teks minimal 4,5:1). Pertahankan garis bawah marun pada tab aktif, warna hover/fokus, dan penanda merah pada tab yang mengandung galat.
- [ ] **Kontrol nonaktif dan hanya baca** — Buka **Media → Tujuan**. Pastikan latar `#EAE4D8` dan teks redup tetap terbaca. Pastikan pilihan tidak dapat diubah dengan mouse maupun keyboard. Catat bentuk kursor secara terpisah karena React Select dapat mengabaikan peristiwa penunjuk saat nonaktif. Periksa juga kolom hanya baca lain bila tersedia. Pada **Karya → Jenis karya**, ketik untuk mencari pilihan. Pastikan fokus terlihat pada bingkai luar tanpa bingkai kedua di sekitar teks pencarian.
- [ ] **Pemberitahuan status** — Simpan perubahan untuk memicu pemberitahuan berhasil, lalu picu kegagalan simpan/validasi untuk pemberitahuan gagal; bila pemberitahuan peringatan dapat dipicu, periksa juga. Warna latar, teks, ikon dan tombol tutup harus berbeda dan terbaca untuk setiap status (hijau, merah, kuning), bukan seragam. Catat bila pemberitahuan peringatan belum dapat direproduksi di alur Pemilik.
- [ ] **Ponsel (360 px) dan zoom 200%** — Ulangi pemeriksaan layar masuk, daftar, formulir, tab dan dialog. Tidak ada gulir horizontal, teks dan kontrol tetap terbaca, tombol Simpan/Batal/Hapus dapat dijangkau, dan fokus keyboard terlihat.
- [ ] **Isolasi situs publik** — Setelah memeriksa admin, buka Beranda, Profil dan Karya di jendela tanpa sesi admin. Pastikan latar, font, tautan, fokus dan tata letak tetap sama seperti sebelumnya.

Presentasi login Google (logo, nama situs, tombol) diperiksa pada bagian B; bagian A hanya memastikan bahasa dan gaya kontrolnya konsisten.

## B. Login, navigasi horizontal dan Dasbor (06.5B)

Lakukan setelah server dev dan emulator berjalan seperti langkah 1–2. Siapkan tiga akun simulasi: **Pemilik** (`owner`), **Administrator** (`admin`), dan akun Google yang belum diberi akses. Buka dashboard di jendela privat baru dan situs publik di jendela lain tanpa sesi admin. Catat hasil setiap langkah sebelum melanjutkan.

### Login dan identitas

- [ ] **Tampilan masuk** — Buka `/admin/` tanpa sesi. Halaman masuk harus memakai latar gading, garis atas marun, nama situs **Dr. Novelti, M.Hum.** dengan Source Serif 4, teks pengantar berbahasa Indonesia, dan tombol **Masuk dengan Google** berwarna marun. Tidak boleh ada logo Payload bawaan atau teks teknis CMS.
- [ ] **Alur Google tetap sama** — Klik **Masuk dengan Google**, selesaikan popup emulator, dan pastikan tombol menampilkan **Memproses…** selama menunggu, sesi dibuat, lalu diarahkan ke `/admin/`. Uji akun yang belum diberi akses: pesan penolakan harus tampil dan dashboard tidak terbuka. Uji kegagalan popup atau emulator mati: pesan kegagalan harus tampil dan tombol dapat dicoba lagi.
- [ ] **Identitas header** — Setelah masuk sebagai Pemilik, header menampilkan nama dari **Profil → Identitas → Nama lengkap**, bukan alamat email. Ganti nama menjadi nama sementara, simpan, muat ulang halaman lain, dan pastikan header mengikuti nama baru. Kosongkan nama dan simpan: header harus memakai nama situs **Dr. Novelti, M.Hum.** tanpa galat. Isi nama yang sangat panjang (lebih dari 80 karakter) dan simpan: nama tetap terlihat utuh, tombol **Menu** muncul, dan tidak ada gulir horizontal. Kembalikan nama semula setelah selesai.
- [ ] **Hak akses** — Akun tanpa akses tidak boleh melihat Dasbor, navigasi, atau pintasan apa pun meskipun membuka URL admin secara langsung. Tulisan tetap tidak muncul untuk Pemilik maupun Administrator.

### Dasbor dan pintasan

- [ ] **Dasbor Pemilik** — Sapaan harus **“Selamat datang, Ibu.”** Tampilkan tepat dua kelompok tugas: **Profil saya** dengan tombol **Ubah profil** menuju `/admin/globals/profile/`, dan **Penelitian dan karya** dengan **Tambah karya** menuju `/admin/collections/works/create/` serta **Lihat daftar karya** menuju `/admin/collections/works/`. Tidak boleh ada daftar koleksi bawaan Payload, statistik, widget teknis, atau pintasan **Akun**/**Media**.
- [ ] **Dasbor Administrator** — Sapaan harus netral, yaitu **“Selamat datang, Administrator.”** Kedua kelompok tugas tetap tersedia. Pintasan **Akun** menuju `/admin/collections/users/` dan **Media** menuju `/admin/collections/media/` hanya tampil untuk Administrator yang memiliki izin server. Pastikan **Tulisan** tidak tampil.
- [ ] **Formulir baru** — Klik **Tambah karya** dan pastikan langsung terbuka formulir pembuatan karya baru (bukan daftar). Klik **Ubah profil** dan pastikan formulir Profil terbuka. Pastikan catatan bahwa situs publik hanya menampilkan perubahan yang sudah disimpan terbaca di Dasbor.
- [ ] **Susunan visual** — Pada desktop 1280 px, kedua kartu tugas tersusun berdampingan dengan hierarki judul, penjelasan dan tombol yang jelas. Pada ponsel 360 px dan zoom 200%, keduanya tersusun vertikal, tombol dapat ditekan, dan tidak ada teks atau tombol yang terpotong.

### Navigasi horizontal, keyboard dan perubahan belum disimpan

- [ ] **Tujuan navigasi** — Periksa setiap tautan di header desktop: nama menuju `/admin/`, **Dasbor** menuju `/admin/`, **Profil** menuju `/admin/globals/profile/`, **Karya** menuju `/admin/collections/works/`, **Lihat situs** membuka Beranda `/` di tab baru, dan **Keluar** mengakhiri sesi lalu kembali ke halaman masuk. Pastikan tidak ada sidebar, tombol pembuka sidebar, atau ruang kosong di kiri konten.
- [ ] **Navigasi aktif** — Buka Dasbor, Profil, daftar Karya, formulir tambah Karya, dan formulir ubah Karya langsung melalui URL. Tautan yang sesuai harus memiliki garis bawah, teks tebal, warna marun, dan `aria-current="page"`. **Karya** harus tetap aktif pada rute tambah dan ubah, sedangkan rute lain seperti `/admin/collections/works-old` atau `/admin/account` tidak boleh menandai menu yang salah.
- [ ] **Satu navigasi utama** — Periksa urutan Tab dari awal halaman: hanya ada satu navigasi utama yang dapat menerima fokus keyboard, ditambah breadcrumb dokumen dan tombol dokumen yang memang diperlukan. Pastikan tombol **Menu** tidak muncul bersamaan dengan navigasi desktop. Periksa di DevTools bahwa tautan **Keluar** tidak melakukan prefetch.
- [ ] **Perubahan belum disimpan** — Buka formulir Profil atau Karya, ubah satu kolom tanpa menyimpan, lalu klik tautan navigasi atau **Keluar**. Peringatan meninggalkan perubahan yang belum disimpan harus muncul; pilih batal untuk tetap di formulir dan pastikan isian tidak hilang. Ulangi dan pilih keluar untuk memastikan navigasi berlanjut. Tombol **Simpan**, tindakan formulir, hapus, dan peringatan bawaan harus tetap berfungsi seperti sebelumnya.
- [ ] **Menu ponsel dan nama panjang** — Pada lebar 360 px atau saat nama sangat panjang, header menampilkan nama dan tombol **Menu**. Tekan Enter atau Spasi untuk membuka: pilihan muncul di bawah header, mendorong isi halaman ke bawah, dan `aria-expanded` berubah menjadi `true`. Telusuri semua pilihan dengan Tab, tutup dengan **Escape** dan pastikan fokus kembali ke tombol **Menu**. Pastikan tidak ada elemen bertumpuk atau gulir horizontal saat menu terbuka maupun tertutup.
- [ ] **Escape hanya untuk menu** — Pada lebar 360 px, buka **Menu**, pindahkan fokus ke salah satu tautan, lalu tekan **Escape**: menu harus tertutup dan fokus kembali ke tombol **Menu**. Buka lagi, lalu pindahkan fokus ke formulir (misalnya **Karya → Jenis karya**), buka pilihan dropdown dan tekan **Escape**: fokus harus tetap pada kolom atau dropdown, bukan berpindah ke tombol Menu; menu tidak boleh menutup paksa atau merebut fokus. Ulangi saat formulir memiliki perubahan belum disimpan: buka Menu, aktifkan tautan internal sehingga dialog perubahan belum disimpan muncul, lalu tekan **Escape** atau pilih **Batal**. Dialog tertutup tanpa header mengambil fokus dan isian formulir tetap utuh. Pastikan Tab tetap dapat keluar dari menu; fokus tidak boleh terkunci di dalamnya.
- [ ] **Lihat situs dari menu ponsel** — Dengan perubahan belum disimpan pada formulir, pada lebar 360 px buka **Menu**, lalu aktifkan **Lihat situs** dengan klik dan ulangi dengan **Enter**. Beranda publik harus terbuka tepat satu kali di tab baru tanpa dialog peringatan meninggalkan halaman. Kembali ke tab dashboard: menu harus sudah tertutup, fokus dapat dilanjutkan dari tombol **Menu**, dan isian formulir tetap utuh. Bedakan dengan tautan internal atau **Keluar** yang harus menampilkan peringatan perubahan belum disimpan.
- [ ] **Situs publik tidak berubah** — Setelah memeriksa admin, buka Beranda, Profil dan Karya di jendela tanpa sesi admin. Latar, font, navigasi, fokus dan tata letak harus sama seperti sebelumnya; gaya admin tidak boleh bocor ke situs publik.

### Evaluasi pengalaman pengguna

Minta Ibu atau satu penguji yang belum melihat implementasi mengerjakan tugas berikut tanpa petunjuk letak tombol: “Tolong ubah profil Anda dan tambahkan satu karya baru.” Amati dan catat:

- apakah penguji langsung menemukan **Ubah profil** dan **Tambah karya** dari Dasbor;
- apakah penguji memahami perbedaan **Profil saya** dan **Penelitian dan karya** tanpa penjelasan;
- apakah penguji menemukan cara kembali ke Dasbor dari halaman formulir;
- apakah penguji menyadari bahwa perubahan baru terlihat di situs setelah disimpan;
- berapa kali penguji ragu, salah klik, atau bertanya selama tugas.

Tugas dianggap berhasil bila penguji dapat menyelesaikan keduanya tanpa bantuan dan dapat menjelaskan cara mengulanginya. Catat hambatan bahasa atau tata letak untuk ditinjau pada paket 06.5C atau setelahnya.

## C. Formulir Profil, Karya dan foto (06.5C)

Lakukan setelah server dev dan emulator berjalan seperti langkah 1–2, menggunakan database dan media latihan. Siapkan akun **Pemilik** (`owner`) dan **Administrator** (`admin`). Buka situs publik di jendela tanpa sesi admin untuk memeriksa hasil setelah menyimpan dan memuat ulang. Jangan menggunakan data atau media nyata.

### C1 · Formulir dan daftar Karya

- [ ] **Urutan dan kolom minimum** — Masuk sebagai Pemilik lalu buka **Tambah karya**. Dua kolom pertama yang terlihat harus **Jenis karya** dan **Judul**. Kolom **ID publik** tidak boleh terlihat bagi Pemilik. Pilih **Buku**, isi judul saja, lalu simpan tanpa mengisi kolom lain. Karya harus tersimpan dengan ID publik otomatis dan dapat dibaca di situs publik.
- [ ] **Lima jenis karya** — Buat atau ubah satu karya untuk **Penelitian**, **Publikasi mandiri**, **Buku**, **Hak cipta** dan **Penghargaan**. Setelah jenis dipilih, periksa kolom yang tampil: penelitian/publikasi menampilkan kolom penerbitan dan rincian terbitan; buku menampilkan penulis, penerbit, kota dan ISBN; hak cipta menampilkan pencatatan hak cipta; penghargaan menampilkan pemberi, tahun dan keterangan. Kolom bibliografi yang tidak relevan tidak boleh memenuhi formulir sekaligus. Rincian terbitan boleh dilipat dan dibuka kembali.
- [ ] **Tahun kegiatan dan tahun terbit** — Pada karya penelitian, publikasi atau buku, pastikan label **Tahun kegiatan** dan **Tahun terbit** dibedakan dengan petunjuk singkat. Isi nilai berbeda, simpan, muat ulang, dan pastikan keduanya tersimpan terpisah. Kosongkan salah satunya dan pastikan nilai kosong diterima.
- [ ] **Data lama saat jenis berubah** — Buat karya penelitian dengan beberapa kolom penerbitan terisi, simpan, lalu ubah **Jenis karya** menjadi **Buku** dan simpan. Kembalikan jenis ke **Penelitian** atau periksa datanya kembali: nilai kolom lama tidak boleh terhapus otomatis karena kolom disembunyikan.
- [ ] **ID publik dan tautan stabil** — Sebagai Administrator, buka formulir karya yang sama dan pastikan **ID publik** terlihat serta dapat diisi saat membuat karya baru. Sebagai Pemilik, pastikan ID tidak tampil dan tidak dapat diubah. Buat buku latihan, pilih buku itu di **Profil → Karya pilihan**, lalu catat tautan/fragmen publiknya. Ubah judul buku, simpan, lalu buka kembali tautan publik lama: harus tetap menuju buku yang sama. ID publik tidak boleh berubah ketika judul diubah.
- [ ] **Pencarian dan tindakan daftar** — Buka **Karya**, cari buku latihan dengan judul barunya. Judul dan jenis karya harus mudah dikenali. Buka formulir ubah dari hasil pencarian, lalu hapus karya latihan melalui mekanisme bawaan. Pastikan karya hilang dari daftar dan dari pilihan Beranda.
- [ ] **Validasi tetap bekerja** — Coba simpan tanpa judul, tahun tidak empat digit, dan tautan eksternal yang bukan HTTP/HTTPS. Galat harus menunjuk kolom yang tepat dan isian lain tetap ada. Kosongkan kolom opsional seperti tahun, ISBN, volume atau tautan lalu simpan: harus berhasil.

### C2 · Profil, karya pilihan dan foto

- [ ] **Enam tab Profil** — Buka **Profil** sebagai Pemilik dan Administrator. Pastikan enam tab tetap tersedia: **Identitas**, **Kontak**, **Pendidikan**, **Karier**, **Pelatihan** dan **Karya pilihan**. Periksa label dan petunjuk singkat terbaca serta urutan kolom mudah diikuti.
- [ ] **Kontak dapat dikosongkan** — Pada tab **Kontak**, kosongkan email dan hapus semua baris tautan akademik (Nama tautan dan Tautan wajib selama baris ada), lalu simpan. Buka Beranda di jendela pengunjung: bagian Kontak harus tersembunyi atau tidak menampilkan data kosong. Isi kembali email dan tautan, simpan, muat ulang, dan pastikan bagian Kontak muncul kembali.
- [ ] **Daftar pendidikan, karier, pelatihan dan kepakaran** — Pada setiap daftar, tambahkan entri, ubah entri, seret untuk mengatur urutan, lalu simpan. Nama baris harus memakai informasi yang mudah dikenali, bukan hanya nomor baris. Hapus semua entri sampai daftar kosong, simpan, lalu isi kembali dari keadaan kosong dan pastikan urutan tersimpan. Periksa urutan bidang kepakaran tampil di Beranda.
- [ ] **Pembimbing dengan gelar berkoma** — Di **Profil → Pendidikan**, tambahkan satu entri pendidikan. Pada **Pembimbing**, ketik nama pertama yang memuat koma, misalnya `Dr. Siti, M.Hum.`, lalu tekan **Enter** atau **Tab**. Tambahkan nama kedua, misalnya `Prof. Ahmad, M.Pd.`, dengan cara yang sama. Simpan, muat ulang halaman admin dan halaman Profil publik: harus tersimpan sebagai dua entri pembimbing terpisah, bukan dipecah pada tanda koma.
- [ ] **Karya pilihan Beranda** — Pilih tiga karya berbeda, lalu coba tambahkan karya keempat. Pastikan ada batas atau penolakan yang jelas. Seret untuk mengatur urutan, simpan dan periksa urutan di Beranda. Keluarkan satu pilihan dan simpan. Pastikan karya tetap ada di **Karya** dan hilang dari Beranda. Kosongkan pilihan, simpan dan pastikan bagian Karya pilihan hilang. Pilih kembali satu karya latihan, simpan dan pastikan karya itu tampil di Beranda. Hapus karya latihan tersebut dari koleksi **Karya**, lalu periksa bahwa referensinya hilang dari Profil dan Beranda.
- [ ] **Memilih dan mengunggah foto** — Di **Profil → Identitas → Foto profil**, pilih gambar lama yang sudah ada melalui kontrol pemilih gambar. Lalu unggah gambar baru, isi **Teks alternatif** wajib, simpan, dan pastikan foto tampil di Beranda (halaman Profil publik tidak menampilkan foto). Untuk mengganti foto, lepas foto lama dengan ikon ×, pilih atau unggah gambar pengganti, lalu simpan Profil; ikon pensil membuka data media. Muat ulang dan pastikan foto baru tampil di Beranda. Lepas foto dari kolom Profil dan simpan: Beranda menampilkan inisial **N**, sedangkan berkas media tetap tersedia dan tidak terhapus otomatis.
- [ ] **Jalur pengelolaan berkas dari Profil** — Dengan data latihan: (1) unggah foto latihan sebagai Pemilik dan simpan Profil; (2) coba hapus berkas saat masih aktif sebagai foto profil, misalnya dari tautan pengelolaan Media atau ikon ubah foto: penghapusan harus ditolak; (3) lepas foto dari Profil dan simpan, lalu pastikan Beranda menampilkan inisial **N** dan berkas masih ada di Media; (4) dari bagian **Foto profil**, klik tautan **Buka pengelolaan Media** (tanpa mengetik URL dan tanpa memilih ulang foto sebagai foto aktif; Administrator juga dapat memakai pintasan Media di Dasbor); (5) hapus berkas latihan yang sudah bebas referensi dan memang boleh dihapus Pemilik, lalu pastikan berkas hilang; (6) ulangi dengan media lama yang tidak bertujuan Foto profil serta berkas bersama yang masih dipakai Profil, Tulisan, draf atau riwayat versi: penghapusan atau penggantian yang merusak harus ditolak; (7) ubah satu isian Profil tanpa menyimpan lalu klik tautan pengelolaan Media: dialog perubahan belum disimpan harus muncul dan isian tetap utuh bila memilih batal.
- [ ] **Batas dan perlindungan media** — Sebagai Pemilik, coba ubah atau hapus media tanpa Tujuan Foto profil. Pastikan keduanya ditolak. Coba unggah berkas selain gambar dan pastikan unggahan ditolak. Ubah teks alternatif foto latihan yang bertujuan Foto profil dan pastikan perubahan tersimpan. Sebagai Administrator, periksa bahwa media lama dapat dikelola sesuai izin. Untuk kedua peran, pastikan foto tanpa teks alternatif dan berkas selain gambar tidak dapat dipasang sebagai foto profil. Pastikan penghapusan berkas yang masih dipakai Profil, Tulisan, draf atau riwayat versi ditolak. Periksa bahwa Dasbor Pemilik tetap tanpa pintasan Media.
- [ ] **Hasil publik dan tampilan** — Setelah setiap perubahan penting, simpan lalu muat ulang Beranda, Profil dan Karya di jendela tanpa sesi admin. Periksa desktop 1280 px, ponsel 360 px dan zoom 200%: label terbaca, petunjuk tidak bertumpuk, kolom dapat dijangkau dengan keyboard, fokus terlihat, galat jelas, serta tombol Simpan/Batal/Hapus tetap dapat digunakan. Tidak boleh ada perubahan pada situs publik di luar data yang disimpan.

Catat hasil pengujian data melalui Local API secara terpisah dari pemeriksaan antarmuka browser di atas.
