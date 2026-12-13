<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Alur kerja

Baca [status](docs/STATUS.md), jalankan `git status --short`, lalu periksa kode dan perubahan terkait. Baca [produk](PRODUCT.md) atau [desain](DESIGN.md) sesuai tugas. Abaikan `docs/archive/` kecuali untuk penelusuran riwayat.

Putuskan detail teknis sendiri. Diskusikan perubahan besar pada fitur, desain atau arsitektur dengan Amal. Sesuaikan pengujian dengan dampak perubahan. Perbarui status singkat jika ada kemajuan, keputusan atau hambatan baru.

## Kode

- Gunakan Tailwind dan shadcn/ui. Cari di `src/components/ui/`, komponen lain dan contoh pemakaiannya. Gunakan kembali, kombinasikan atau perluas varian yang ada.
- Sebelum menambah komponen, periksa registry resmi dan contoh shadcn melalui MCP. Untuk komponen UI mandiri buatan sendiri, jelaskan alasan, alternatif dan beban pemeliharaan, lalu minta persetujuan Amal. Komposisi halaman biasa boleh langsung dikerjakan.
- Gunakan `next/link` untuk navigasi antarrute dan `next/image` untuk gambar. Gunakan `<a>` untuk URL eksternal, `mailto:` dan fragmen lokal. Pertahankan `<a href="/karya/#…">` dari Beranda agar fokus dan sorotan `:target` bekerja. Uji keduanya sebelum mengganti pola ini.
- Tulis kode dan komentar dalam bahasa Inggris. Jelaskan tujuan fungsi inti, alasan keputusan dan penanganan kasus khusus agar mudah ditinjau manusia.
