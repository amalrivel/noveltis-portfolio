import { slugField, type Access, type CollectionConfig, type GlobalConfig } from "payload";

const adminOnly: Access = ({ req }) => req.user?.role === "admin";
const signedIn: Access = ({ req }) => Boolean(req.user);

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Pengguna", plural: "Pengguna" },
  auth: true,
  admin: { useAsTitle: "email" },
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: ({ req: { user } }) => user?.role === "admin" || (user ? { id: { equals: user.id } } : false),
    update: adminOnly,
  },
  hooks: {
    beforeValidate: [
      ({ operation, req, data }) => {
        // Only Payload's first-user registration can create an account without an admin session.
        if (operation === "create" && !req.user) return { ...data, role: "admin" };
        return data;
      },
    ],
  },
  fields: [
    {
      name: "role", label: "Peran", type: "select", required: true, defaultValue: "author",
      options: [
        { label: "Administrator", value: "admin" },
        { label: "Penulis", value: "author" },
      ],
      admin: { condition: (_, __, { user }) => user?.role === "admin" },
    },
  ],
};

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Gambar", plural: "Media" },
  admin: { description: "Unggah hanya gambar yang boleh diakses publik, termasuk saat tulisan masih berupa draf." },
  access: { read: () => true, create: signedIn, update: signedIn, delete: adminOnly },
  upload: {
    staticDir: process.env.MEDIA_DIR || "media",
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
  },
  fields: [{ name: "alt", type: "text", label: "Deskripsi gambar", required: true }],
};

export const Posts: CollectionConfig = {
  slug: "posts",
  labels: { singular: "Tulisan", plural: "Tulisan" },
  admin: { useAsTitle: "title", defaultColumns: ["title", "_status", "publishedAt"] },
  versions: { drafts: true },
  access: {
    read: ({ req }) => req.user ? true : { _status: { equals: "published" } },
    create: signedIn,
    update: signedIn,
    delete: adminOnly,
    readVersions: signedIn,
  },
  fields: [
    { name: "title", type: "text", label: "Judul", required: true },
    slugField(),
    { name: "summary", type: "textarea", label: "Ringkasan", maxLength: 320 },
    { name: "cover", type: "upload", label: "Gambar sampul", relationTo: "media" },
    { name: "content", type: "richText", label: "Isi tulisan", required: true },
    {
      name: "publishedAt", type: "date", label: "Tanggal terbit",
      admin: { position: "sidebar", readOnly: true },
      hooks: {
        beforeChange: [({ data, originalDoc }) => {
          // Preserve the first publication date when an article is revised.
          return originalDoc?.publishedAt || (data?._status === "published" ? new Date().toISOString() : null);
        }],
      },
    },
  ],
};

export const Contact: GlobalConfig = {
  slug: "contact",
  label: "Kontak",
  admin: { description: "Isi hanya kanal yang boleh ditampilkan di Beranda. Kosongkan untuk menyembunyikannya." },
  access: { read: () => true, update: adminOnly },
  fields: [
    { name: "email", label: "Email profesional", type: "email" },
    { name: "linkedin", label: "LinkedIn", type: "text", validate: profileUrl("linkedin.com") },
    { name: "scholar", label: "Google Scholar", type: "text", validate: profileUrl("scholar.google.com", "scholar.google.co.id") },
    { name: "sinta", label: "SINTA", type: "text", validate: profileUrl("sinta.kemdiktisaintek.go.id", "sinta.kemdikbud.go.id") },
  ],
};

// Restrict each public link to the service named in its label.
function profileUrl(...hosts: string[]) {
  return (value?: string | null) => {
    if (!value) return true;
    const url = URL.parse(value);
    return (url?.protocol === "https:" && !url.username && !url.password &&
      hosts.includes(url.hostname.replace(/^www\./, ""))) || `Gunakan tautan https://${hosts[0]}/…`;
  };
}
