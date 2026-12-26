# Revisi ketiga paket 06 · Navigasi Kontak

Kerjakan hanya perbaikan dua galat lint Kontak di branch dev. Ikuti AGENTS.md dan docs/STATUS.md. Periksa git status --short --branch dan pertahankan semua perubahan lokal paket 05 dan 06. Baca panduan Link di node_modules/next/dist/docs/app/api-reference/components/link.md.

1. Di tests/public.spec.ts, sesuaikan pengujian tautan Kontak di Beranda dengan href="#kontak" untuk navigasi desktop yang terlihat dan menu ponsel yang dibuka lewat summary. Pertahankan pemeriksaan URL akhir /#kontak, :target dan visibilitas bagian Kontak. Saat data kontak kosong, pastikan kedua bentuk href, "#kontak" dan "/#kontak", tidak ada, termasuk di menu tersembunyi.
2. Tambahkan pengujian klik Kontak dari /profil/ atau /karya/ pada chromium dan mobile-no-js. Pastikan tautan menuju /#kontak, URL akhir benar dan bagian Kontak masuk area pandang. Gunakan navigasi yang terlihat dan buka menu ponsel sebelum klik.
3. Di src/components/layout/site-nav.tsx, perbaiki kedua tautan Kontak dengan pathname yang sudah tersedia. Di Beranda gunakan <a href="#kontak"> untuk navigasi fragmen lokal. Dari rute lain gunakan <Link href="/#kontak"> dari next/link. Pada ponsel pertahankan onClick={closeMobileMenu} untuk fragmen lokal dan gunakan onNavigate={closeMobileMenu} untuk Link seperti item lain. Pertahankan showContact, gaya, aksesibilitas dan dukungan tanpa JavaScript.
4. Jangan menonaktifkan aturan ESLint, mengubah tautan karya atau penghargaan, melemahkan asersi, atau memperluas cakupan ke kegagalan lama.

Perbarui docs/STATUS.md singkat dan laporkan berkas yang diubah. Amal menjalankan verifikasi sendiri. Jangan menjalankan generator, lint, typecheck, tes, build, server atau impor. Jangan menyentuh data nyata, commit, push, deploy atau memanggil agen lain.
