import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor, LinkFeature } from "@payloadcms/richtext-lexical";
import path from "path";
import { buildConfig } from "payload";
import { fileURLToPath } from "url";
import sharp from "sharp";

import { Users } from "./collections/Users";
import { Posts } from "./collections/Posts";
import { Media } from "./collections/Media";
import { Works } from "./collections/Works";
import { Profile } from "./globals/Profile";
import { adminI18n } from "./lib/admin-language";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const projectRoot = path.resolve(dirname, "..");

// The one-time import script opts into adapter transactions; dev server requests keep the default no-op.
const portfolioImportTransactions = process.env.PORTFOLIO_IMPORT_TRANSACTIONS === "1";
const mediaDir = process.env.PAYLOAD_MEDIA_DIR;
const mediaCollection = mediaDir
  ? {
      ...Media,
      upload: {
        ...(typeof Media.upload === "object" && Media.upload !== null ? Media.upload : {}),
        staticDir: path.resolve(projectRoot, mediaDir),
      },
    }
  : Media;

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: "light",
    components: {
      beforeLogin: ["/app/(payload)/admin/admin-login#AdminLoginIntro"],
      afterLogin: ["/app/(payload)/admin/google-login#GoogleLogin"],
      graphics: {
        Logo: "/app/(payload)/admin/admin-login#AdminLogo",
      },
      header: ["/app/(payload)/admin/admin-header#AdminHeader"],
      Nav: "/app/(payload)/admin/admin-header#AdminNav",
      views: {
        dashboard: {
          Component: "/app/(payload)/admin/admin-dashboard#AdminDashboard",
        },
      },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, mediaCollection, Works, Posts],
  globals: [Profile],
  i18n: adminI18n,
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter(({ key }) => key !== "link"),
      LinkFeature({ enabledCollections: [] }),
    ],
  }),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: sqliteAdapter({
    push: process.env.CMS_SKIP_SCHEMA_PUSH !== "1",
    client: {
      url: process.env.DATABASE_URL || "",
    },
    ...(portfolioImportTransactions ? { transactionOptions: { behavior: "immediate" as const } } : {}),
  }),
  sharp,
  plugins: [],
});
