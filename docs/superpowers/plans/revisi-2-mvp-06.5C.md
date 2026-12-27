# Revisi kedua 06.5C · Tes Pembimbing dan petunjuk formulir

Kerjakan hanya revisi kecil ini di branch dev. Ikuti AGENTS.md, baca docs/STATUS.md, periksa git status --short --branch dan pertahankan seluruh perubahan lokal A–C. Baca panduan Next.js lokal yang relevan sebelum mengedit. Amal menjalankan verifikasi sendiri.

## 1. Perbaiki asersi Pembimbing

Di src/globals/Profile.test.ts baris 993, advisorsDescription.includes("koma") membedakan huruf besar dan kecil. Petunjuk di src/globals/Profile.ts baris 290 menggunakan “Koma” pada awal kalimat. Gunakan pencocokan tanpa membedakan kapitalisasi, misalnya assert.match(advisorsDescription, /koma/i). Pertahankan asersi Enter dan Tab serta kalimat yang benar. Jangan menghapus pengujian.

## 2. Selaraskan petunjuk Kontak dan Foto profil

- Di src/globals/Profile.ts baris 197, bedakan mengosongkan email dari menghapus baris tautan. Contoh kalimat yang sesuai adalah “Kosongkan email atau hapus baris tautan yang ingin disembunyikan. Kontak di Beranda akan hilang jika keduanya kosong.” Pertahankan kedua kolom wajib pada setiap baris tautan.
- Di src/globals/Profile.ts baris 178, jelaskan langkah mengganti gambar dengan gambar lain. Lepas foto dengan ikon ×, pilih atau unggah pengganti, lalu simpan Profil. Ikon pensil membuka data media. Melepas foto tidak menghapus berkas. Tetap sebutkan teks alternatif wajib.
- Selaraskan petunjuk di src/globals/Profile.ts, src/collections/Media.ts baris 300 dan src/app/(payload)/admin/form-helpers.tsx baris 70–71 dengan batas peran. Pemilik hanya bisa mengubah atau menghapus media bertujuan Foto profil sesuai perlindungan yang berlaku. Batas ini tidak berlaku sama untuk Administrator. Hindari menyebut kepemilikan per akun karena pemeriksaan yang ada menggunakan peran dan tujuan media. Pertahankan tautan pengelolaan Media saat foto kosong maupun terpasang.
- Jaga petunjuk ringkas dan cocokkan dengan skenario bagian C docs/UJI-MANUAL-MVP.md. Pertahankan pemeriksaan regresi dan perbarui skenario bila perlu.

Jangan mengubah izin, hook, validasi, skema, situs publik, navigasi, Dasbor atau dependensi. Jangan mengedit berkas hasil generator secara manual. Jangan menjalankan generator, tes, lint, typecheck, build, server, emulator, simulasi, impor atau perintah database. Jangan memanggil agen lain, membuat branch atau worktree, commit, push, deploy atau melanjutkan ke 06.5D. Perbarui docs/STATUS.md dan laporkan perubahan, risiko serta perintah verifikasi untuk Amal. Berhenti untuk review.
