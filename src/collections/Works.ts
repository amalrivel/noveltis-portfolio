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

const bibliographic = (_data: unknown, siblingData: unknown) => {
  const kind = (siblingData as { kind?: string } | null)?.kind;
  return kind === "research" || kind === "publication";
};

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
    defaultColumns: ["title", "kind", "publicationYear", "updatedAt"],
    description: "Perubahan disimpan langsung ke CMS tanpa draf.",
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
      name: "publicId",
      label: "ID publik",
      type: "text",
      unique: true,
      index: true,
      admin: {
        description: "Kosongkan agar dibuat otomatis dari judul. ID publik tidak berubah saat judul diubah.",
      },
      validate: validatePublicId,
    },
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
    },
    {
      name: "authors",
      label: "Penulis",
      type: "text",
      admin: { condition: (_data, siblingData) => (siblingData as { kind?: string } | null)?.kind === "book" },
    },
    {
      name: "cvYear",
      label: "Tahun kegiatan (CV)",
      type: "number",
      validate: optionalFourDigitYear,
      admin: {
        condition: (_data, siblingData) => {
          const kind = (siblingData as { kind?: string } | null)?.kind;
          return kind === "research" || kind === "publication" || kind === "book";
        },
        description: "Tahun kegiatan menurut CV. Boleh kosong bila belum diketahui.",
      },
    },
    {
      name: "publicationYear",
      label: "Tahun terbit",
      type: "number",
      validate: optionalFourDigitYear,
      admin: {
        condition: (_data, siblingData) => {
          const kind = (siblingData as { kind?: string } | null)?.kind;
          return kind === "research" || kind === "publication" || kind === "book";
        },
      },
    },
    {
      name: "publicationDate",
      label: "Tanggal terbit",
      type: "date",
      admin: { condition: bibliographic },
    },
    {
      name: "venue",
      label: "Jurnal atau forum",
      type: "text",
      admin: { condition: bibliographic },
    },
    {
      name: "publisher",
      label: "Penerbit",
      type: "text",
      admin: {
        condition: (_data, siblingData) => {
          const kind = (siblingData as { kind?: string } | null)?.kind;
          return kind === "research" || kind === "publication" || kind === "book";
        },
      },
    },
    {
      name: "series",
      label: "Seri",
      type: "text",
      admin: { condition: bibliographic },
    },
    {
      name: "volume",
      label: "Volume",
      type: "text",
      admin: { condition: bibliographic },
    },
    {
      name: "issue",
      label: "Nomor",
      type: "text",
      admin: { condition: bibliographic },
    },
    {
      name: "pages",
      label: "Halaman",
      type: "text",
      admin: { condition: bibliographic },
    },
    {
      name: "issn",
      label: "ISSN",
      type: "text",
      admin: { condition: bibliographic },
    },
    {
      name: "electronicIssn",
      label: "e-ISSN",
      type: "text",
      admin: { condition: bibliographic },
    },
    {
      name: "printIssn",
      label: "p-ISSN",
      type: "text",
      admin: { condition: bibliographic },
    },
    {
      name: "isbn",
      label: "ISBN",
      type: "text",
      admin: {
        condition: (_data, siblingData) => {
          const kind = (siblingData as { kind?: string } | null)?.kind;
          return kind === "research" || kind === "publication" || kind === "book";
        },
      },
    },
    { name: "doi", label: "DOI", type: "text", admin: { condition: bibliographic } },
    { name: "city", label: "Kota penerbit", type: "text", admin: { condition: (_data, siblingData) => (siblingData as { kind?: string } | null)?.kind === "book" } },
    {
      name: "registrationNumber",
      label: "Nomor pencatatan",
      type: "text",
      admin: { condition: (_data, siblingData) => (siblingData as { kind?: string } | null)?.kind === "copyright" },
    },
    {
      name: "registrationDate",
      label: "Tanggal pencatatan",
      type: "date",
      admin: { condition: (_data, siblingData) => (siblingData as { kind?: string } | null)?.kind === "copyright" },
    },
    {
      name: "documentType",
      label: "Jenis dokumen",
      type: "text",
      admin: { condition: (_data, siblingData) => (siblingData as { kind?: string } | null)?.kind === "copyright" },
    },
    {
      name: "giver",
      label: "Pemberi penghargaan",
      type: "text",
      admin: { condition: (_data, siblingData) => (siblingData as { kind?: string } | null)?.kind === "award" },
    },
    {
      name: "year",
      label: "Tahun penghargaan",
      type: "number",
      validate: optionalFourDigitYear,
      admin: { condition: (_data, siblingData) => (siblingData as { kind?: string } | null)?.kind === "award" },
    },
    {
      name: "description",
      label: "Keterangan penghargaan",
      type: "textarea",
      admin: { condition: (_data, siblingData) => (siblingData as { kind?: string } | null)?.kind === "award" },
    },
    {
      name: "url",
      label: "Tautan eksternal",
      type: "text",
      validate: optionalHttpUrl,
      admin: { description: "Opsional. Harus berupa URL HTTP atau HTTPS." },
    },
    { name: "note", label: "Catatan", type: "textarea" },
  ],
};
