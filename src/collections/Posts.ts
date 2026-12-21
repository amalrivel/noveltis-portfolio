import { slugField, type CollectionConfig } from "payload";
import { isAdmin, isEditor } from "./Users";

export const Posts: CollectionConfig = {
  slug: "posts",
  labels: { singular: "Tulisan", plural: "Tulisan" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "_status", "publishedAt"],
  },
  access: {
    create: isEditor,
    update: isEditor,
    delete: isAdmin,
    read: (args) => isEditor(args) || { _status: { equals: "published" } },
    readVersions: isEditor,
  },
  versions: { drafts: true },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        if (data._status === "published" && !data.publishedAt) {
          data.publishedAt = originalDoc?.publishedAt ?? new Date().toISOString();
        }
        return data;
      },
    ],
  },
  fields: [
    { name: "title", label: "Judul", type: "text", required: true },
    slugField(),
    { name: "body", label: "Isi", type: "richText", required: true },
    {
      name: "publishedAt",
      label: "Tanggal terbit",
      type: "date",
      admin: { position: "sidebar", readOnly: true },
    },
  ],
};
