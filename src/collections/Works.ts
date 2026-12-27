import { APIError, type CollectionConfig, type TextFieldSingleValidation } from "payload";
import { slugify } from "payload/shared";
import { canManagePortfolio } from "./Users";
import { getSafeExternalUrl } from "../lib/academic-works";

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

const optionalHttpUrl = (value: unknown) => {
  if (!value) return true;
  return getSafeExternalUrl(String(value)) ? true : "Tautan harus berupa URL HTTP atau HTTPS yang valid.";
};

const workKind = (siblingData: unknown) =>
  (siblingData as { kind?: string } | null)?.kind;

const isBook = (kind?: string) => kind === "book";
const isResearchOrPublication = (kind?: string) => kind === "research" || kind === "publication";
const isResearchPublicationOrBook = (kind?: string) =>
  isResearchOrPublication(kind) || isBook(kind);

const bibliographic = (_data: unknown, siblingData: unknown) =>
  isResearchOrPublication(workKind(siblingData));
const forBook = (_data: unknown, siblingData: unknown) =>
  isBook(workKind(siblingData));
const forResearchPublicationOrBook = (_data: unknown, siblingData: unknown) =>
  isResearchPublicationOrBook(workKind(siblingData));
const forCopyright = (_data: unknown, siblingData: unknown) =>
  workKind(siblingData) === "copyright";
const forAward = (_data: unknown, siblingData: unknown) =>
  workKind(siblingData) === "award";

const validatePublicId: TextFieldSingleValidation = async (value, { id, req }) => {
  if (!value) return true;
  const existing = await req.payload.find({
    collection: "works",
    where: { publicId: { equals: String(value) } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  });
  const conflict = existing.docs.some((doc) => String(doc.id) !== String(id));
  return conflict ? "ID publik sudah digunakan." : true;
};

const validateTitle: TextFieldSingleValidation = (value) =>
  typeof value === "string" && value.trim() ? true : "Judul wajib diisi.";

export const Works: CollectionConfig = {
  slug: "works",
  labels: { singular: "Karya", plural: "Karya" },
  admin: {
    group: "Konten",
    useAsTitle: "title",
    defaultColumns: ["title", "kind", "updatedAt"],
    listSearchableFields: ["title"],
    description: "Perubahan yang disimpan langsung tampil di situs publik.",
  },
  access: {
    read: () => true,
    create: canManagePortfolio,
    update: canManagePortfolio,
    delete: canManagePortfolio,
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, originalDoc, req }) => {
        if (!data) return data;

        if (operation === "update" && originalDoc) {
          const originalPublicId = String(originalDoc.publicId);
          if (data.publicId === undefined || data.publicId === null || data.publicId === "") {
            data.publicId = originalDoc.publicId;
          } else if (String(data.publicId) !== originalPublicId) {
            throw new APIError("ID publik tidak dapat diubah.", 400);
          }
          return data;
        }

        if (operation === "create") {
          const provided = typeof data.publicId === "string" ? data.publicId.trim() : "";
          if (provided) {
            data.publicId = provided;
            return data;
          }
          const base = slugify(typeof data.title === "string" ? data.title : "") || "karya";
          let candidate = base;
          let suffix = 2;
          for (;;) {
            const existing = await req.payload.find({
              collection: "works",
              where: { publicId: { equals: candidate } },
              limit: 1,
              depth: 0,
              overrideAccess: true,
              req,
            });
            if (existing.totalDocs === 0) break;
            candidate = `${base}-${suffix}`;
            suffix += 1;
          }
          data.publicId = candidate;
        }
        return data;
      },
    ],
    afterDelete: [
      async ({ id, req }) => {
        const profile = await req.payload.findGlobal({
          slug: "profile",
          depth: 0,
          overrideAccess: true,
          req,
        }) as { featuredWorks?: unknown[] };
        const current = profile.featuredWorks ?? [];
        const next = current.filter((item) => relationId(item) !== String(id));
        if (next.length !== current.length) {
          await req.payload.updateGlobal({
            slug: "profile",
            data: { featuredWorks: next as never },
            overrideAccess: true,
            req,
          });
        }
      },
    ],
  },
  fields: [
    {
      name: "kind",
      label: "Jenis karya",
      type: "select",
      required: true,
      options: [
        { label: "Penelitian", value: "research" },
        { label: "Publikasi mandiri", value: "publication" },
        { label: "Buku", value: "book" },
        { label: "Hak cipta", value: "copyright" },
        { label: "Penghargaan", value: "award" },
      ],
      admin: { description: "Pilih jenis agar kolom yang sesuai ditampilkan." },
    },
    {
      name: "title",
      label: "Judul",
      type: "text",
      required: true,
      validate: validateTitle,
      admin: { description: "Judul karya. Wajib diisi." },
    },
    {
      name: "publicId",
      label: "ID publik",
      type: "text",
      unique: true,
      index: true,
      admin: {
        components: {
          Field: "/app/(payload)/admin/form-helpers#AdminOnlyTextField",
        },
        description: "Kosongkan agar dibuat otomatis dari judul. ID publik tidak berubah saat judul diubah.",
      },
      validate: validatePublicId,
    },
    {
      name: "authors",
      label: "Penulis",
      type: "text",
      admin: {
        condition: forBook,
        description: "Opsional. Nama penulis buku.",
      },
    },
    {
      type: "collapsible",
      label: "Tahun kegiatan dan terbit",
      admin: {
        condition: forResearchPublicationOrBook,
        description: "Tahun kegiatan dan tahun terbit dapat berbeda. Keduanya boleh kosong.",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "cvYear",
              label: "Tahun kegiatan",
              type: "number",
              validate: optionalFourDigitYear,
              admin: {
                condition: forResearchPublicationOrBook,
                description: "Tahun kegiatan menurut CV, misalnya tahun penelitian atau penulisan. Boleh kosong.",
              },
            },
            {
              name: "publicationYear",
              label: "Tahun terbit",
              type: "number",
              validate: optionalFourDigitYear,
              admin: {
                condition: forResearchPublicationOrBook,
                description: "Tahun terbit atau publikasi. Boleh kosong. Berbeda dari tahun kegiatan.",
              },
            },
          ],
        },
      ],
    },
    {
      type: "collapsible",
      label: "Penerbitan",
      admin: {
        condition: forResearchPublicationOrBook,
        description: "Opsional. Isi informasi penerbitan bila sudah ada.",
      },
      fields: [
        {
          name: "venue",
          label: "Jurnal atau forum",
          type: "text",
          admin: {
            condition: bibliographic,
            description: "Opsional. Nama jurnal, prosiding, atau forum publikasi.",
          },
        },
        {
          name: "publicationDate",
          label: "Tanggal terbit",
          type: "date",
          admin: {
            condition: bibliographic,
            description: "Opsional. Tanggal publikasi bila diketahui.",
          },
        },
        {
          name: "publisher",
          label: "Penerbit",
          type: "text",
          admin: {
            condition: forResearchPublicationOrBook,
            description: "Opsional. Nama penerbit buku atau publikasi.",
          },
        },
        {
          name: "city",
          label: "Kota penerbit",
          type: "text",
          admin: {
            condition: forBook,
            description: "Opsional. Kota penerbitan buku.",
          },
        },
        {
          name: "isbn",
          label: "ISBN",
          type: "text",
          admin: {
            condition: forResearchPublicationOrBook,
            description: "Opsional. Nomor ISBN bila ada.",
          },
        },
      ],
    },
    {
      type: "collapsible",
      label: "Rincian terbitan",
      admin: {
        condition: bibliographic,
        initCollapsed: true,
        description: "Opsional. Buka bila ingin mengisi seri, nomor, halaman, ISSN, atau DOI.",
      },
      fields: [
        {
          name: "series",
          label: "Seri",
          type: "text",
          admin: {
            condition: bibliographic,
            description: "Opsional. Nama seri terbitan.",
          },
        },
        {
          type: "row",
          fields: [
            { name: "volume", label: "Volume", type: "text", admin: { condition: bibliographic } },
            { name: "issue", label: "Nomor", type: "text", admin: { condition: bibliographic } },
            { name: "pages", label: "Halaman", type: "text", admin: { condition: bibliographic } },
          ],
        },
        {
          type: "row",
          fields: [
            { name: "issn", label: "ISSN", type: "text", admin: { condition: bibliographic } },
            { name: "electronicIssn", label: "e-ISSN", type: "text", admin: { condition: bibliographic } },
            { name: "printIssn", label: "p-ISSN", type: "text", admin: { condition: bibliographic } },
          ],
        },
        { name: "doi", label: "DOI", type: "text", admin: { condition: bibliographic } },
      ],
    },
    {
      type: "collapsible",
      label: "Pencatatan hak cipta",
      admin: {
        condition: forCopyright,
        description: "Opsional. Isi nomor, tanggal, dan jenis dokumen pencatatan.",
      },
      fields: [
        {
          name: "registrationNumber",
          label: "Nomor pencatatan",
          type: "text",
          admin: {
            condition: forCopyright,
            description: "Opsional. Nomor pencatatan hak cipta.",
          },
        },
        {
          name: "registrationDate",
          label: "Tanggal pencatatan",
          type: "date",
          admin: {
            condition: forCopyright,
            description: "Opsional. Tanggal pencatatan hak cipta.",
          },
        },
        {
          name: "documentType",
          label: "Jenis dokumen",
          type: "text",
          admin: {
            condition: forCopyright,
            description: "Opsional. Contoh: Surat Pencatatan Ciptaan.",
          },
        },
      ],
    },
    {
      type: "collapsible",
      label: "Penghargaan",
      admin: {
        condition: forAward,
        description: "Opsional. Isi pemberi, tahun, dan keterangan penghargaan.",
      },
      fields: [
        {
          name: "giver",
          label: "Pemberi penghargaan",
          type: "text",
          admin: {
            condition: forAward,
            description: "Opsional. Nama lembaga atau orang yang memberi penghargaan.",
          },
        },
        {
          name: "year",
          label: "Tahun penghargaan",
          type: "number",
          validate: optionalFourDigitYear,
          admin: {
            condition: forAward,
            description: "Opsional. Tahun penghargaan diterima.",
          },
        },
        {
          name: "description",
          label: "Keterangan penghargaan",
          type: "textarea",
          admin: {
            condition: forAward,
            description: "Opsional. Penjelasan singkat tentang penghargaan.",
          },
        },
      ],
    },
    {
      name: "url",
      label: "Tautan eksternal",
      type: "text",
      validate: optionalHttpUrl,
      admin: { description: "Opsional. Tempel alamat lengkap yang diawali http:// atau https://." },
    },
    {
      name: "note",
      label: "Catatan",
      type: "textarea",
      admin: { description: "Opsional. Catatan tambahan untuk karya ini." },
    },
  ],
};
