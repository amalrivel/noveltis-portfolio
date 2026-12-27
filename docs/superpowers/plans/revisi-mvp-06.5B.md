# Revisi pertama 06.5B · Menu ponsel dan fokus

Kerjakan hanya revisi B2 di branch dev pada repositori noveltis-portfolio. Baca AGENTS.md, docs/STATUS.md, DESIGN.md, [rancangan](../specs/penyesuaian-payload-admin.md), [rencana 06.5B](2026-12-27-payload-admin.md) dan panduan Next.js lokal yang relevan. Periksa git status --short --branch. Pertahankan perubahan lokal 06.5A dan 06.5B, termasuk berkas baru. Mulai dengan menambah skenario penerimaan di bagian B docs/UJI-MANUAL-MVP.md.

## 1. Batasi Escape pada menu

Di src/app/(payload)/admin/admin-header-nav.tsx baris 103–115, listener dokumen menangani semua Escape ketika menu terbuka. Pengguna masih dapat berpindah ke formulir. Jika Escape dipakai untuk menutup daftar Jenis karya, handler header juga dapat menutup menu dan mengambil fokus. Periksa juga dialog perubahan belum disimpan.

- Tangani Escape saat fokus berada pada tombol Menu atau daftar navigasi ringkas. Hormati peristiwa yang sudah ditangani. Kembalikan fokus ke tombol ketika pengguna menutup navigasi dari dalamnya. Jangan merebut fokus dari formulir atau dialog. Tidak perlu mengunci fokus di navigasi.
- Pada lebar 360 px, buka Menu lalu tekan Escape dari salah satu tautan. Pastikan menu tertutup dan fokus kembali ke pemicu. Buka lagi, pindah ke Jenis karya, buka pilihan lalu tekan Escape. Fokus harus tetap di kolom. Ulangi dengan dialog perubahan belum disimpan dan pastikan pembatalan mempertahankan isian.

## 2. Perbaiki Lihat situs pada menu ringkas

Di berkas yang sama baris 192–201, Link dari @payloadcms/ui menerima target="_blank" dan onClick untuk menutup menu. Di node_modules/@payloadcms/ui/dist/elements/Link/index.js baris 11–16 dan 34–40, target ini menyebabkan fungsi kembali sebelum memanggil onClick. Tab baru dapat terbuka tetapi callback penutup menu dilewati.

- Gunakan mekanisme yang menangani aktivasi tab baru, misalnya Link dari next/link khusus untuk Lihat situs. Pertahankan href="/", target="_blank", rel="noopener noreferrer" dan prefetch={false}. Jangan mengganti navigasi internal atau logout Payload. Gunakan pola pengembalian fokus di src/components/layout/site-nav.tsx sebagai referensi.
- Saat isian belum disimpan, aktifkan Lihat situs dengan klik dan Enter. Beranda harus terbuka satu kali di tab baru tanpa dialog meninggalkan halaman. Saat kembali, menu tertutup, fokus dapat dilanjutkan dari tombol Menu dan isian tetap utuh. Bedakan skenario ini dari navigasi dalam tab yang sama atau Keluar, yang harus memunculkan peringatan.

## Batas dan laporan

Batasi perubahan pada admin-header-nav.tsx, docs/UJI-MANUAL-MVP.md dan docs/STATUS.md. Pertahankan gaya, Dasbor, situs publik, autentikasi, izin, formulir dan dependensi. Jangan mengedit berkas hasil generator, menjalankan generator, lint, typecheck, tes, build, server, emulator, simulasi, impor atau perintah database. Jangan memanggil agen lain, membuat branch atau worktree, commit, push, deploy atau memulai paket C. Laporkan perubahan per temuan, risiko dan perintah verifikasi untuk Amal. Berhenti untuk review.
