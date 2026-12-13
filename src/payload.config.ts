import path from "node:path";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { HeadingFeature, LinkFeature, lexicalEditor } from "@payloadcms/richtext-lexical";
import { id } from "@payloadcms/translations/languages/id";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Contact, Media, Posts, Users } from "./cms/content.ts";

const secret = process.env.PAYLOAD_SECRET;
if (!secret) throw new Error("Set PAYLOAD_SECRET in .env before starting Payload.");

export default buildConfig({
  secret,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve("src") },
  },
  i18n: {
    supportedLanguages: { id },
    fallbackLanguage: "id",
    // Payload ships Indonesian admin labels, but Lexical lacks its own Indonesian catalog.
    translations: { id: { lexical: {
      general: {
        placeholder: "Mulai menulis atau tekan '/' untuk melihat perintah…",
        slashMenuBasicGroupLabel: "Dasar",
        slashMenuListGroupLabel: "Daftar",
        toolbarItemsActive: "{{count}} aktif",
      },
      align: {
        alignCenterLabel: "Rata tengah", alignJustifyLabel: "Rata kiri dan kanan",
        alignLeftLabel: "Rata kiri", alignRightLabel: "Rata kanan",
      },
      indent: { decreaseLabel: "Kurangi inden", increaseLabel: "Tambah inden" },
      paragraph: { label: "Paragraf", label2: "Teks biasa" },
      link: { label: "Tautan", loadingWithEllipsis: "Memuat…" },
      heading: { label: "Judul tingkat {{headingLevel}}" },
      horizontalRule: { label: "Garis pemisah" },
      upload: { label: "Unggah" },
      blockquote: { label: "Kutipan" },
      checklist: { label: "Daftar centang" },
      orderedList: { label: "Daftar bernomor" },
      unorderedList: { label: "Daftar berpoin" },
    } } },
  },
  collections: [Users, Posts, Media],
  globals: [Contact],
  editor: lexicalEditor({
    // Article titles already supply h1. Keep links URL-based and CMS records out of rich text.
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter(({ key }) => !["link", "relationship", "heading"].includes(key)),
      HeadingFeature({ enabledHeadingSizes: ["h2", "h3", "h4"] }),
      LinkFeature({ enabledCollections: [] }),
    ],
  }),
  db: sqliteAdapter({
    client: { url: process.env.DATABASE_URL || "file:portfolio.db" },
    busyTimeout: 5000,
  }),
  sharp,
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve("src/payload-types.ts") },
});
