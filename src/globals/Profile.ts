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
    description: "Perubahan disimpan langsung ke CMS tanpa draf.",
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
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "fullName", label: "Nama lengkap", type: "text" },
                    { name: "role", label: "Jabatan", type: "text" },
                  ],
                },
                { name: "affiliation", label: "Afiliasi", type: "text" },
                { name: "shortBio", label: "Biografi singkat", type: "textarea" },
                { name: "fullBio", label: "Biografi lengkap", type: "textarea" },
                {
                  type: "row",
                  fields: [
                    { name: "academicRank", label: "Jabatan akademik", type: "text" },
                    { name: "rankEffectiveDate", label: "Berlaku sejak", type: "date" },
                  ],
                },
                { name: "occupation", label: "Pekerjaan", type: "text" },
                {
                  type: "row",
                  fields: [
                    { name: "studyProgram", label: "Program studi", type: "text" },
                    { name: "concentration", label: "Konsentrasi", type: "text" },
                  ],
                },
                {
                  name: "expertise",
                  label: "Daftar bidang kepakaran",
                  labels: { singular: "Bidang kepakaran", plural: "Bidang kepakaran" },
                  type: "array",
                  admin: { description: "Tambah, ubah, hapus, dan seret baris untuk mengatur urutan tampil." },
                  fields: [
                    { name: "label", label: "Nama bidang", type: "text", required: true },
                    { name: "description", label: "Uraian", type: "textarea" },
                  ],
                },
                {
                  name: "photo",
                  label: "Foto profil",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    description: "Batasi pada gambar. Isi teks alternatif pada media foto profil.",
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
              fields: [
                {
                  name: "email",
                  label: "Email",
                  type: "email",
                  admin: { description: "Kosongkan bila email belum ingin ditampilkan." },
                },
                {
                  name: "academicLinks",
                  label: "Daftar tautan akademik",
                  labels: { singular: "Tautan akademik", plural: "Tautan akademik" },
                  type: "array",
                  admin: { description: "Tautan ditampilkan di Kontak Beranda dan footer. Seret baris untuk mengatur urutan." },
                  fields: [
                    { name: "label", label: "Label", type: "text", required: true },
                    { name: "url", label: "Tautan", type: "text", required: true, validate: requiredHttpUrl },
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
              label: "Daftar pendidikan",
              labels: { singular: "Pendidikan", plural: "Pendidikan" },
              type: "array",
              admin: { description: "Tambah, ubah, hapus, dan seret baris untuk mengatur urutan." },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "degree", label: "Jenjang atau gelar", type: "text", required: true },
                    { name: "institution", label: "Institusi", type: "text", required: true },
                  ],
                },
                { name: "field", label: "Bidang", type: "text" },
                { name: "thesis", label: "Karya akhir", type: "textarea" },
                { name: "advisors", label: "Pembimbing", type: "text", hasMany: true },
                {
                  type: "row",
                  fields: [
                    { name: "startYear", label: "Tahun mulai", type: "number", validate: optionalFourDigitYear },
                    { name: "endYear", label: "Tahun selesai", type: "number", validate: optionalFourDigitYear },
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
              label: "Daftar karier",
              labels: { singular: "Karier", plural: "Karier" },
              type: "array",
              admin: { description: "Tambah, ubah, hapus, dan seret baris untuk mengatur urutan." },
              fields: [
                { name: "role", label: "Posisi", type: "text", required: true },
                { name: "institution", label: "Institusi", type: "text" },
                {
                  type: "row",
                  fields: [
                    { name: "startYear", label: "Tahun mulai", type: "number", validate: optionalFourDigitYear },
                    { name: "endYear", label: "Tahun selesai", type: "number", validate: optionalFourDigitYear },
                  ],
                },
                { name: "isCurrent", label: "Masih berjalan", type: "checkbox" },
                { name: "note", label: "Catatan", type: "textarea" },
              ],
            },
          ],
        },
        {
          label: "Pelatihan",
          fields: [
            {
              name: "training",
              label: "Daftar pelatihan",
              labels: { singular: "Pelatihan", plural: "Pelatihan" },
              type: "array",
              admin: { description: "Tambah, ubah, hapus, dan seret baris untuk mengatur urutan." },
              fields: [
                { name: "title", label: "Nama pelatihan", type: "text", required: true },
                { name: "organizer", label: "Penyelenggara", type: "text" },
                { name: "year", label: "Tahun", type: "number", validate: optionalFourDigitYear },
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
                description: "Pilih hingga tiga karya. Seret baris untuk mengatur urutan tampil di Beranda.",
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
