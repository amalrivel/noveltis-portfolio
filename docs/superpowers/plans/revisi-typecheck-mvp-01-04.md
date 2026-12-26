# Perbaikan TypeScript paket 01–04

Pada Node 26.15.0 dan Bun 1.4.5, pemeriksaan di dev menghasilkan 193 diagnostik TypeScript. Di salinan sementara dengan tipe Payload yang baru dibuat dari skema saat ini, tersisa 11 diagnostik di empat berkas. Generator import map tidak menemukan perubahan.

## Pesan untuk worker sebelumnya

```text
Perbaiki 11 diagnostik TypeScript berikut di dev pada paket 01–04. Baca AGENTS.md, status dan panduan Next.js lokal terkait notFound. Pertahankan semua perubahan lokal dan batas peran sebelumnya. Kerjakan langsung tanpa menunggu hasil tambahan. Amal menjalankan generator dan verifikasi. Jangan mendelegasikan, mengubah stack, mengedit src/payload-types.ts secara manual, mengakses data nyata, commit, push atau masuk paket 05.

1. src/app/(site)/tulisan/[slug]/page.tsx:54 — TS2322 dan TS2345. notFound() di awal fungsi menghentikan alur sehingga penjagaan post.publishedAt pada JSX lama tidak lagi mempersempit tipe. Pisahkan kode arsip dari entry point rute yang langsung menghasilkan 404. Lakukan konsisten untuk daftar, detail, dan generateMetadata. Pertahankan kode lama di modul non-rute, jaga pemanggilan getPost/getPublishedPosts tetap nonaktif, tanpa mengarang tanggal. Pertahankan tes 404, metadata dan artikel arsip.

2. src/collections/Posts.test.ts:148 — TS2345. Data create untuk tes penolakan izin hanya berisi title dan slug. Berikan data terbit yang lengkap dan valid termasuk body menggunakan contoh sukses dalam tes. Pertahankan overrideAccess:false dan asersi Forbidden 403 untuk masing-masing aktor. Jika menguji pembuatan draf, gunakan draft:true secara eksplisit.

3. src/collections/Works.ts:120,129,152 — enam diagnostik TS2322, TS7006 dan TS7031. Beri validator publicId dan title tipe TextFieldSingleValidation dari payload, misalnya lewat fungsi tersendiri. Biarkan id bersifat opsional saat create. Gunakan tipe req.payload.find yang terinferensi agar doc juga bertipe. Pertahankan penolakan duplikat, pengecualian dokumen sendiri dan judul kosong.

4. src/globals/Profile.ts:95 — TS7006 dan TS7031. Gunakan UploadFieldSingleValidation dari payload pada validator foto. Pertahankan penerimaan nilai kosong, pemeriksaan media, gambar dan alt. Hindari cast as never untuk ID jika relationId telah menghasilkan string yang valid.

Jangan gunakan any eksplisit, non-null assertion, @ts-ignore, penonaktifan typecheck atau pelemahan tes. Jangan memperbaiki ratusan error akibat tipe Payload lama secara manual. Perintah generator yang benar ada di README dan memakai --disable-transpile. Jangan menyarankan bunx --bun payload generate:types karena pemuat tsx gagal di lingkungan ini.

Berikan perubahan per lokasi dan risiko tersisa, lalu berhenti untuk tinjauan. Jangan mengklaim pemeriksaan sudah lulus.
```
