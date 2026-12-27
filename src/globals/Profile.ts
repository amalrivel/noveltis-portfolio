import type { GlobalConfig, UploadFieldSingleValidation } from "payload";
import { getSafeExternalUrl } from "../lib/academic-works";
import { canManagePortfolio } from "../collections/Users";

const relationId = (value: unknown): string | null => {
  if (typeof value === "number" || typeof value === "string") return String(value);
  if (value && typeof value === "object" && "id" in value) {
    const id = (value as { id?: unknown }).id;
    return typeof id === "number" || typeof id === "string" ? String(id) : null;
  }
  return null;
};

const optionalFourDigitYear = (value: unknown) => {
  if (value === null || value === undefined || value === "") return true;
  const year = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(year) || year < 1000 || year > 9999) {
    return "Tahun harus berupa empat digit angka.";
  }
  return true;
};

const requiredHttpUrl = (value: unknown) => {
  if (!value) return "Tautan wajib diisi.";
  return getSafeExternalUrl(String(value)) ? true : "Tautan harus berupa URL HTTP atau HTTPS yang valid.";
};

const validateProfilePhoto: UploadFieldSingleValidation = async (value, { req }) => {
  const id = relationId(value);
  if (!id) return true;
  const media = await req.payload.findByID({
    collection: "media",
    id,
    depth: 0,
    overrideAccess: true,
    req,
  }).catch(() => null) as { mimeType?: string | null; alt?: string | null } | null;
  if (!media) return "Media foto profil tidak ditemukan.";
  if (!media.mimeType?.startsWith("image/")) return "Foto profil harus berupa gambar.";
  if (!media.alt?.trim()) return "Media foto profil wajib memiliki teks alternatif.";
  return true;
};

export const Profile: GlobalConfig = {
  slug: "profile",
  label: "Profil",
  admin: {
    group: "Konten",
    description: "Perubahan yang disimpan langsung tampil di situs publik.",
  },
  access: {
    read: () => true,
    update: canManagePortfolio,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Identitas",
          fields: [
            {
              name: "profile",
              type: "group",
              label: "Identitas dan foto",
              admin: {
                description: "Isi data yang ingin ditampilkan. Kolom yang dikosongkan tidak ditampilkan di situs publik.",
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "fullName",
                      label: "Nama lengkap",
                      type: "text",
                      admin: { description: "Kosongkan bila ingin memakai nama situs." },
                    },
                    {
                      name: "role",
                      label: "Jabatan",
                      type: "text",
                      admin: { description: "Opsional. Contoh: Dosen." },
                    },
                  ],
                },
                {
                  name: "affiliation",
                  label: "Afiliasi",
                  type: "text",
                  admin: { description: "Opsional. Instansi atau universitas tempat Anda bekerja." },
                },
                {
                  name: "shortBio",
                  label: "Biografi singkat",
                  type: "textarea",
                  admin: { description: "Opsional. Tampil di Beranda. Kosongkan bila belum ingin ditampilkan." },
                },
                {
                  name: "fullBio",
                  label: "Biografi lengkap",
                  type: "textarea",
                  admin: { description: "Opsional. Tampil di halaman Profil. Kosongkan bila belum ingin ditampilkan." },
                },
                {
                  type: "row",
                  fields: [
                    {
                      name: "academicRank",
                      label: "Jabatan akademik",
                      type: "text",
                      admin: { description: "Opsional. Contoh: Lektor Kepala." },
                    },
                    {
                      name: "rankEffectiveDate",
                      label: "Berlaku sejak",
                      type: "date",
                      admin: { description: "Opsional. Tanggal mulai berlaku jabatan akademik." },
                    },
                  ],
                },
                {
                  name: "occupation",
                  label: "Pekerjaan",
                  type: "text",
                  admin: { description: "Opsional. Pekerjaan atau kegiatan utama." },
                },
                {
                  type: "row",
                  fields: [
                    {
                      name: "studyProgram",
                      label: "Program studi",
                      type: "text",
                      admin: { description: "Opsional. Program studi." },
                    },
                    {
                      name: "concentration",
                      label: "Konsentrasi",
                      type: "text",
                      admin: { description: "Opsional. Konsentrasi keilmuan." },
                    },
                  ],
                },
                {
                  name: "expertise",
                  label: "Bidang kepakaran",
                  labels: { singular: "Bidang kepakaran", plural: "Bidang kepakaran" },
                  type: "array",
                  admin: {
                    description: "Tambahkan bidang kepakaran. Ubah atau hapus melalui tombol pada baris. Seret baris untuk mengatur urutan tampil di Beranda. Kosongkan daftar bila belum ada.",
                    components: {
                      RowLabel: "/app/(payload)/admin/form-helpers#FieldRowLabel",
                    },
                  },
                  fields: [
                    {
                      name: "label",
                      label: "Nama bidang",
                      type: "text",
                      required: true,
                      admin: { description: "Wajib diisi. Contoh: Linguistik." },
                    },
                    {
                      name: "description",
                      label: "Uraian",
                      type: "textarea",
                      admin: { description: "Opsional. Penjelasan singkat bidang." },
                    },
                  ],
                },
                {
                  name: "photo",
                  label: "Foto profil",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    description: "Pilih gambar lama melalui \"Pilih dari yang sudah ada\" atau unggah gambar baru melalui \"Buat Baru\"/seret berkas. Untuk mengganti foto, lepas foto lama dengan ikon ×, pilih atau unggah gambar pengganti, lalu simpan Profil. Ikon pensil membuka data media. Melepas foto tidak menghapus berkas media. Teks alternatif wajib diisi. Pemilik hanya dapat mengubah atau menghapus media dengan Tujuan Foto profil sesuai perlindungan yang berlaku; Administrator memiliki kewenangan berbeda.",
                    components: {
                      afterInput: ["/app/(payload)/admin/form-helpers#MediaManagementLink"],
                    },
                  },
                  validate: validateProfilePhoto,
                },
              ],
            },
          ],
        },
        {
          label: "Kontak",
          fields: [
            {
              name: "contact",
              type: "group",
              label: "Kontak",
              admin: {
                description: "Kosongkan email atau hapus baris tautan yang ingin disembunyikan. Kontak di Beranda akan hilang jika keduanya kosong.",
              },
              fields: [
                {
                  name: "email",
                  label: "Email",
                  type: "email",
                  admin: { description: "Kosongkan bila email belum ingin ditampilkan di Beranda." },
                },
                {
                  name: "academicLinks",
                  label: "Tautan akademik",
                  labels: { singular: "Tautan akademik", plural: "Tautan akademik" },
                  type: "array",
                  admin: {
                    description: "Tambahkan tautan profil akademik seperti Google Scholar, SINTA, atau LinkedIn. Ubah atau hapus melalui tombol pada baris. Untuk menghilangkan tautan, hapus baris tautan tersebut; Nama tautan dan Tautan wajib diisi selama baris masih ada. Seret baris untuk mengatur urutan.",
                    components: {
                      RowLabel: "/app/(payload)/admin/form-helpers#FieldRowLabel",
                    },
                  },
                  fields: [
                    {
                      name: "label",
                      label: "Nama tautan",
                      type: "text",
                      required: true,
                      admin: { description: "Wajib diisi. Contoh: Google Scholar." },
                    },
                    {
                      name: "url",
                      label: "Tautan",
                      type: "text",
                      required: true,
                      validate: requiredHttpUrl,
                      admin: { description: "Wajib diisi. Harus diawali http:// atau https://." },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Pendidikan",
          fields: [
            {
              name: "education",
              label: "Pendidikan",
              labels: { singular: "Pendidikan", plural: "Pendidikan" },
              type: "array",
              admin: {
                description: "Tambahkan riwayat pendidikan. Ubah atau hapus melalui tombol pada baris. Seret baris untuk mengatur urutan. Kosongkan daftar bila belum ada.",
                components: {
                  RowLabel: "/app/(payload)/admin/form-helpers#FieldRowLabel",
                },
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "degree",
                      label: "Jenjang atau gelar",
                      type: "text",
                      required: true,
                      admin: { description: "Wajib diisi. Contoh: S1, S2, S3." },
                    },
                    {
                      name: "institution",
                      label: "Institusi",
                      type: "text",
                      required: true,
                      admin: { description: "Wajib diisi. Nama universitas atau institusi." },
                    },
                  ],
                },
                {
                  name: "field",
                  label: "Bidang",
                  type: "text",
                  admin: { description: "Opsional. Bidang studi." },
                },
                {
                  name: "thesis",
                  label: "Karya akhir",
                  type: "textarea",
                  admin: { description: "Opsional. Judul skripsi, tesis, atau disertasi." },
                },
                {
                  name: "advisors",
                  label: "Pembimbing",
                  type: "text",
                  hasMany: true,
                  admin: { description: "Opsional. Ketik satu nama, lalu tekan Enter atau Tab untuk menambahkannya. Ulangi untuk pembimbing lain. Koma boleh menjadi bagian dari nama atau gelar." },
                },
                {
                  type: "row",
                  fields: [
                    {
                      name: "startYear",
                      label: "Tahun mulai",
                      type: "number",
                      validate: optionalFourDigitYear,
                      admin: { description: "Opsional. Empat digit angka." },
                    },
                    {
                      name: "endYear",
                      label: "Tahun selesai",
                      type: "number",
                      validate: optionalFourDigitYear,
                      admin: { description: "Opsional. Empat digit angka." },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Karier",
          fields: [
            {
              name: "career",
              label: "Karier",
              labels: { singular: "Karier", plural: "Karier" },
              type: "array",
              admin: {
                description: "Tambahkan riwayat karier. Ubah atau hapus melalui tombol pada baris. Seret baris untuk mengatur urutan. Kosongkan daftar bila belum ada.",
                components: {
                  RowLabel: "/app/(payload)/admin/form-helpers#FieldRowLabel",
                },
              },
              fields: [
                {
                  name: "role",
                  label: "Posisi atau jabatan",
                  type: "text",
                  required: true,
                  admin: { description: "Wajib diisi. Contoh: Dosen atau Rektor." },
                },
                {
                  name: "institution",
                  label: "Institusi",
                  type: "text",
                  admin: { description: "Opsional. Nama institusi." },
                },
                {
                  type: "row",
                  fields: [
                    {
                      name: "startYear",
                      label: "Tahun mulai",
                      type: "number",
                      validate: optionalFourDigitYear,
                      admin: { description: "Opsional. Empat digit angka." },
                    },
                    {
                      name: "endYear",
                      label: "Tahun selesai",
                      type: "number",
                      validate: optionalFourDigitYear,
                      admin: { description: "Opsional. Empat digit angka." },
                    },
                  ],
                },
                {
                  name: "isCurrent",
                  label: "Masih berjalan",
                  type: "checkbox",
                  admin: { description: "Centang bila posisi ini masih berjalan." },
                },
                {
                  name: "note",
                  label: "Catatan",
                  type: "textarea",
                  admin: { description: "Opsional. Catatan tambahan." },
                },
              ],
            },
          ],
        },
        {
          label: "Pelatihan",
          fields: [
            {
              name: "training",
              label: "Pelatihan",
              labels: { singular: "Pelatihan", plural: "Pelatihan" },
              type: "array",
              admin: {
                description: "Tambahkan riwayat pelatihan. Ubah atau hapus melalui tombol pada baris. Seret baris untuk mengatur urutan. Kosongkan daftar bila belum ada.",
                components: {
                  RowLabel: "/app/(payload)/admin/form-helpers#FieldRowLabel",
                },
              },
              fields: [
                {
                  name: "title",
                  label: "Nama pelatihan",
                  type: "text",
                  required: true,
                  admin: { description: "Wajib diisi. Nama pelatihan yang diikuti." },
                },
                {
                  name: "organizer",
                  label: "Penyelenggara",
                  type: "text",
                  admin: { description: "Opsional. Nama penyelenggara." },
                },
                {
                  name: "year",
                  label: "Tahun",
                  type: "number",
                  validate: optionalFourDigitYear,
                  admin: { description: "Opsional. Empat digit angka." },
                },
              ],
            },
          ],
        },
        {
          label: "Karya pilihan",
          fields: [
            {
              name: "featuredWorks",
              label: "Karya pilihan Beranda",
              type: "relationship",
              relationTo: "works",
              hasMany: true,
              maxRows: 3,
              admin: {
                isSortable: true,
                description: "Pilih hingga tiga karya untuk ditampilkan di Beranda. Seret baris untuk mengatur urutan. Untuk mengeluarkan karya dari Beranda, hapus barisnya di sini; karya tetap tersimpan di daftar Karya. Kosongkan daftar bila tidak ingin menampilkan karya pilihan.",
              },
              validate: async (value, { req }) => {
                if (!Array.isArray(value) || value.length === 0) return true;
                const ids = value.map(relationId);
                if (ids.some((id) => id === null)) return "Karya pilihan tidak valid.";
                if (ids.length > 3) return "Pilih paling banyak tiga karya.";
                if (new Set(ids).size !== ids.length) return "Karya pilihan tidak boleh sama.";
                const numericIds = ids.map((id) => Number(id));
                if (numericIds.some((id) => !Number.isInteger(id))) return "Karya pilihan tidak valid.";
                const found = await req.payload.find({
                  collection: "works",
                  where: { id: { in: numericIds } },
                  limit: ids.length,
                  depth: 0,
                  overrideAccess: true,
                  req,
                });
                return found.totalDocs === ids.length ? true : "Karya pilihan tidak ditemukan.";
              },
            },
          ],
        },
      ],
    },
  ],
};
