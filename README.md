# Portofolio Dr. Novelti, M.Hum.

Next.js menyajikan situs publik dan dashboard headless Payload dalam satu aplikasi. Firebase Auth menangani login Google di emulator lokal. SQLite menyimpan akun dan peran CMS, tulisan, serta metadata media.

## Mulai di komputer lokal

Gunakan Node.js 26 dan Bun 1.4.5. Dari direktori proyek, pasang dependensi sesuai `bun.lock`. Jika belum memiliki `.env`, jalankan juga perintah kedua untuk membuatnya dari [.env.example](.env.example) dengan rahasia Payload acak. Opsi `wx` mencegah penimpaan berkas.

```sh
bun install --frozen-lockfile
node -e 'const fs = require("node:fs"); fs.writeFileSync(".env", fs.readFileSync(".env.example", "utf8").replace("PAYLOAD_SECRET=", "PAYLOAD_SECRET=" + require("node:crypto").randomBytes(32).toString("hex")), {flag:"wx", mode:0o600})'
```

- `PAYLOAD_SECRET` harus tetap privat dan konsisten antarproses. `DATABASE_URL` menunjuk ke berkas SQLite lokal.
- `FIREBASE_AUTH_EMULATOR_HOST` digunakan server. Samakan port `NEXT_PUBLIC_FIREBASE_AUTH_PORT` di peramban dengan port emulator.
- `NEXT_PUBLIC_SITE_URL` menentukan alamat dasar metadata dan peta situs. Sesuaikan sebelum build. Nilai berawalan `NEXT_PUBLIC_` dapat terlihat oleh pengunjung.

Untuk database baru, jalankan `bun run dev --hostname 127.0.0.1` dan buka [dashboard](http://127.0.0.1:3000/admin/) agar Payload membuat tabel. Cadangkan database yang sudah berisi data sebelum menjalankan server pengembangan. Menjalankan `bun run start` langsung pada SQLite kosong dapat membuat dashboard gagal memuat tabel.

## Login dashboard lokal

1. Jalankan `bun run firebase:init` saat data emulator belum ada. Untuk menjalankan ulang dengan data tersimpan, gunakan `bun run firebase:auth`. Hentikan emulator dengan Ctrl+C agar data diekspor ke `.firebase-data`.
2. Dengan server pengembangan tetap berjalan di terminal lain, buka [dashboard](http://127.0.0.1:3000/admin/). Sesuaikan port dengan keluaran terminal.
3. Klik **Masuk dengan Google**, lalu tambah akun Google simulasi di popup emulator. Percobaan pertama akan menampilkan bahwa akun belum diberi akses. Salin UID akun dari bagian Authentication di [UI emulator](http://127.0.0.1:4000/).
4. Jalankan `bun run cms:grant <uid-amal> admin`, lalu masuk kembali. Ulangi alur untuk akun Ibu dengan `bun run cms:grant <uid-ibu> owner`. Hanya Administrator dan Pemilik yang dapat masuk ke dashboard. Akun Penulis lama tetap tersimpan, tetapi tidak lagi memiliki akses dashboard MVP. Administrator juga bisa mengubah peran melalui koleksi Users.

Gunakan akun simulasi selama pengembangan. Login dashboard ini tersedia pada server pengembangan lokal. Sesi berakhir mengikuti masa berlaku token Firebase, lalu pengguna masuk kembali. Emulasi OAuth dan penyimpanan lokal memerlukan konfigurasi tersendiri sebelum peluncuran.

## Mengelola isi

- **Profil** dikelola Pemilik dan Administrator melalui global Profil di dashboard: identitas, biografi, bidang kepakaran, pendidikan, karier, pelatihan, kontak, karya pilihan Beranda, dan foto profil. Perubahan langsung disimpan tanpa draf.
- **Karya** dikelola Pemilik dan Administrator melalui koleksi Karya untuk penelitian, publikasi mandiri, buku, hak cipta, dan penghargaan. ID publik dibuat otomatis dari judul dan tidak berubah saat judul disunting.
- **Media** foto profil dibatasi untuk gambar dengan teks alternatif. Pemilik hanya dapat mengubah dan menghapus foto profil; media yang masih dirujuk konten dilindungi.
- **Tulisan** disembunyikan dari dashboard, navigasi, Beranda, dan peta situs selama MVP. Daftar dan detail Tulisan mengembalikan HTTP 404, dan API publik tidak dapat membacanya. Kode dan data lama tetap disimpan untuk pengembangan berikutnya.
- **Akun dan penghapusan** dikelola Administrator. Akses CMS ditentukan oleh UID Firebase dan peran di koleksi Users.
- **Situs publik** membaca profil dan karya langsung dari Payload melalui `getPortfolio` dan `readPortfolio`. Perubahan yang berhasil disimpan melalui dashboard tampil pada permintaan pengunjung berikutnya tanpa build ulang atau restart. Halaman publik tidak memakai [portfolio.json](src/data/portfolio.json) sebagai cadangan; berkas JSON tetap dipakai untuk impor awal dan pengujian. Bila data CMS dikosongkan, situs menampilkan keadaan kosong (nama situs dan inisial) sampai data diisi kembali.

## Impor data awal ke CMS

Skrip [import-portfolio.ts](scripts/import-portfolio.ts) memvalidasi [portfolio.json](src/data/portfolio.json) lalu menulis profil, karya, foto profil, dan karya pilihan ke database Payload. Impor hanya berjalan sekali; penanda impor persisten disimpan di tabel `payload-kv` dengan kunci `noveltis:portfolio-import:v1`. Situs publik membaca database Payload, jadi siapkan skema dan jalankan impor pada target sementara sebelum membuka situs lokal. Database dengan skema kosong tidak otomatis memuat kembali JSON.

### Cadangan database dan media

Jangan menjalankan impor terhadap `portfolio.db` proyek atau database produksi. Hentikan aplikasi, lalu cadangkan database SQLite, folder media, data emulator, dan rahasia lokal secara privat. Periksa bahwa setiap perintah cadangan selesai tanpa galat; jangan lanjutkan bila salah satu gagal.

```sh
mkdir -p .local-backups
cp portfolio.db ".local-backups/portfolio-$(date +%Y%m%d-%H%M%S).db"
cp -a media ".local-backups/media-$(date +%Y%m%d-%H%M%S)"
```

Jika folder `media` belum ada, periksa apakah memang belum ada unggahan sebelum melewati perintah kedua. Jangan mengabaikan kegagalan `cp` atau `mkdir`.

### Menyiapkan target uji baru dan skema

Gunakan direktori target baru setiap latihan agar tidak menimpa hasil latihan sebelumnya dan tidak memakai database proyek. Ada dua pilihan; jangan mencampur keduanya.

**Pilihan A — database uji kosong (disarankan untuk impor bersih).** Buat direktori baru, arahkan server pengembangan ke database dan direktori media terisolasi, buka `/admin/` sekali agar Payload membuat tabel, lalu hentikan server.

```sh
TEST_DIR=".local-backups/import-test-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$TEST_DIR"
DATABASE_URL="file:./$TEST_DIR/portfolio.db" PAYLOAD_MEDIA_DIR="$TEST_DIR/portfolio-media" bun run dev --hostname 127.0.0.1
```

**Pilihan B — salinan cadangan.** Bila ingin memeriksa data yang sudah ada, salin pasangan cadangan database dan media ke direktori target baru. Jika salinan sudah berisi profil atau karya tanpa penanda impor, impor akan ditolak; gunakan Pilihan A untuk impor bersih.

```sh
TEST_DIR=".local-backups/import-test-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$TEST_DIR"
cp ".local-backups/portfolio-<stempel-waktu>.db" "$TEST_DIR/portfolio.db"
cp -a ".local-backups/media-<stempel-waktu>" "$TEST_DIR/portfolio-media"
```

Jalankan contoh simulasi, impor, dan pemeriksaan dashboard di terminal yang sama setelah `TEST_DIR` dibuat, atau tetapkan ulang `TEST_DIR` ke direktori latihan tersebut. Sebelum memakai dashboard untuk target uji, pastikan tidak ada server lain yang membuka database uji yang sama.

Skrip impor memakai `CMS_SKIP_SCHEMA_PUSH=1`, sehingga tidak membuat atau mengubah skema; database target harus sudah memiliki skema. Direktori media uji ditentukan oleh `--media-dir` atau default `<nama-database>-media` di sebelah database. Pada contoh di atas nama database `portfolio.db`, sehingga defaultnya `$TEST_DIR/portfolio-media`, sama dengan `PAYLOAD_MEDIA_DIR` dashboard uji. Jika memakai `--media-dir` lain, arahkan `PAYLOAD_MEDIA_DIR` dashboard ke direktori yang sama persis agar unggahan uji tidak masuk ke folder `media` proyek.

Setelah skema siap, jalankan simulasi lalu impor pada target sementara tersebut, baru buka situs lokal dengan `DATABASE_URL` dan `PAYLOAD_MEDIA_DIR` yang sama. Database berskema kosong tidak akan mengisi dirinya dari `portfolio.json`; situs akan menampilkan keadaan kosong sampai impor atau pengisian lewat dashboard dilakukan.

### Mode simulasi

Mode simulasi adalah perilaku bawaan dan tidak mengubah database, skema, maupun media.

```sh
bun scripts/import-portfolio.ts --database "$TEST_DIR/portfolio.db"
```

Keluaran menampilkan ringkasan dan status validasi sumber, status penanda impor, serta kesiapan tujuan. Kesiapan hanya dicetak `ready` bila validasi sumber lulus (termasuk bentuk semua array, ID karya tanpa spasi tepi, dan rujukan karya pilihan) serta tujuan belum berisi data maupun penanda. Skrip keluar dengan status bukan nol bila sumber gagal validasi atau tujuan konflik. Opsi `--source <berkas-json>` dapat dipakai untuk menguji sumber lain pada latihan simulasi. Skrip menolak `portfolio.db` proyek, direktori `media` proyek, `NODE_ENV=production`, target yang tidak ada atau kosong, jalur media yang berupa berkas biasa, dan argumen yang tidak dikenal. Direktori media yang belum ada tetap diterima pada simulasi dan tidak dibuat oleh simulasi.

### Pelaksanaan impor

Gunakan opsi tulis eksplisit hanya setelah simulasi menyatakan tujuan siap dan Anda yakin target adalah direktori uji baru.

```sh
bun scripts/import-portfolio.ts --database "$TEST_DIR/portfolio.db" --write
```

Tambahkan `--media-dir <direktori>` bila media uji tidak berada di lokasi default. Hasil `imported` mencetak ringkasan pembacaan ulang dari CMS. Jalankan simulasi lagi untuk memastikan penanda impor terdeteksi dan status menjadi sudah diimpor. Impor berjalan dalam satu transaksi database; transaksi adapter hanya diaktifkan untuk proses skrip impor, bukan untuk server pengembangan.

### Verifikasi hasil impor

Periksa Profil dan Karya melalui dashboard yang diarahkan ke database uji dan direktori media yang sama persis. Hentikan server lain yang memakai target itu, lalu jalankan:

```sh
DATABASE_URL="file:./$TEST_DIR/portfolio.db" PAYLOAD_MEDIA_DIR="$TEST_DIR/portfolio-media" bun run dev --hostname 127.0.0.1
```

Unggahan foto uji dari dashboard masuk ke `$TEST_DIR/portfolio-media`, bukan `media` proyek. Atau jalankan pengujian integrasi mandiri yang memakai SQLite dan direktori media sementara.

```sh
bun test src/lib/portfolio-import.test.ts src/lib/import-portfolio-cli.test.ts
```

Halaman publik memakai `getPortfolio` di [portfolio.ts](src/lib/portfolio.ts), yang membaca data setiap permintaan melalui aturan akses publik `readPortfolio` dan menyatukan pembacaan berulang dalam satu permintaan. Galat baca diteruskan sebagai galat, sedangkan CMS kosong menghasilkan data kosong; keduanya tidak memunculkan kembali data JSON. Tanggal kalender dikembalikan sebagai `YYYY-MM-DD` dari nilai UTC yang disimpan Payload.

### Kegagalan, pemulihan, dan impor ulang

- Validasi sumber, termasuk bentuk array, batas tiga karya pilihan, ID karya tanpa spasi tepi, format email, dan tanggal kalender, berjalan sebelum penulisan. Penulisan data dan penanda impor berada dalam satu transaksi database; bila gagal sebelum commit, skrip mencoba rollback dan hanya menghapus berkas media yang tercatat dibuat oleh percobaan itu dan isinya masih cocok dengan berkas yang diunggah. Foto sumber, file lama, unggahan lain, dan berkas yang menempati jalur sama tetapi isinya berbeda tetap dipertahankan; berkas yang kepemilikannya tidak dapat dipastikan dilaporkan untuk diperiksa.
- Jika impor gagal sebelum commit, perbaiki penyebabnya lalu periksa penanda impor, isi database uji, dan berkas media di direktori target. Rollback tidak dijamin berhasil karena Payload menelan galat rollback; ulangi simulasi dan `--write` hanya setelah pemeriksaan menunjukkan target memang masih bersih.
- Jika status commit tidak dapat dipastikan, jangan mengulang `--write` secara buta. Media dari percobaan itu sengaja dipertahankan demi keselamatan berkas; periksa penanda impor, isi database, dan berkas media di direktori target, lalu pulihkan dari cadangan bila perlu.
- Jika impor sudah berhasil di-commit tetapi pembacaan ulang gagal, skrip melaporkan kegagalan baca terpisah dan tidak menyarankan mengulang penulisan; penanda impor sudah tersimpan. Periksa database uji atau pulihkan dari cadangan, jangan menjalankan `--write` lagi.
- Untuk memulihkan database dan media, hentikan aplikasi lalu salin kembali berkas SQLite dan folder media dari cadangan ke lokasi semula. Periksa bahwa salinan pemulihan selesai tanpa galat.
- Setelah impor berhasil, impor ulang mengembalikan `skipped` tanpa memerlukan foto sumber; suntingan dan penghapusan melalui CMS dipertahankan, dan data yang dihapus tidak muncul kembali. Untuk latihan impor bersih, gunakan direktori target baru atau pulihkan cadangan sebelum impor; jangan menghapus penanda secara manual.

Cadangkan SQLite saat aplikasi berhenti, folder media, data emulator, dan rahasia lokal secara privat.

## Pemeriksaan dan kriteria selesai

Jalankan urutan berikut setelah instalasi. Hentikan server pengembangan agar build dapat memakai direktori `.next`. Di Linux, gunakan `--with-deps` saat memasang Chromium jika pustaka sistem belum tersedia.

```sh
bun run check
bun run playwright install chromium
bun run build
bun run test:e2e
```

Perubahan siap ditinjau jika instalasi terkunci berhasil dari salinan bersih dan semua pemeriksaan berikut lulus.

- `check` menjalankan lint, membuat tipe rute dengan `next typegen` sebelum pemeriksaan TypeScript, lalu menjalankan tes termasuk integrasi CMS.
- Build produksi berhasil. Di Chromium desktop dan simulasi ponsel tanpa JavaScript, Beranda, Profil, dan Penelitian & Karya harus mengembalikan HTTP 200 serta menampilkan judul yang sesuai. Tulisan harus mengembalikan HTTP 404.
- Tautan karya pilihan dari Beranda memindahkan fokus ke entri yang cocok dengan `:target`; penghargaan pilihan mengarah ke entrinya di Profil.
- Perubahan dan pengosongan data CMS terlihat pada sesi pengunjung terpisah setelah muat ulang tanpa build ulang atau restart.

Playwright memerlukan port 3210 yang kosong. Skrip tes membuat skema SQLite dan direktori media sementara, rahasia acak, menjalankan impor awal paket 05, lalu menambahkan data pembeda khusus uji melalui Payload. Tes halaman publik tidak memakai database pribadi atau emulator Firebase. Berkas bantu `scripts/e2e-fixtures.ts` dan `scripts/e2e-mutate.ts` hanya dipakai oleh sarana uji ini.

[CI](.github/workflows/playwright.yml) menjalankan pemeriksaan ini pada setiap push dan pull request dengan pengaturan build sementara. Proyek memakai satu lockfile Bun karena skrip dan tes sudah menggunakan Bun. Migrasi produksi dijadwalkan pada Fase 02. Lihat [keputusan fondasi](docs/superpowers/specs/2026-12-21-foundation-design.md).

Setelah mengubah [konfigurasi CMS](src/payload.config.ts), buat ulang tipe dan import map.

```sh
bun node_modules/payload/bin.js generate:types --disable-transpile
bun node_modules/payload/bin.js generate:importmap --disable-transpile
```

[Arah produk](PRODUCT.md) · [Desain](DESIGN.md) · [Status](docs/STATUS.md)
