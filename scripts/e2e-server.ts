import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Payload } from "payload";
import {
  createE2ERunDir,
  e2eAlternatePhotoAlt,
  e2eAward,
  e2eBaselinePhotoAlt,
  e2eContact,
  e2eCopyright,
  e2eDatabasePath,
  e2eExpertise,
  e2eMediaDir,
  e2eProfile,
  e2ePublication,
  e2eRunIdEnv,
  e2eRuntimeFile,
  stripId,
  stripMeta,
  type E2ERuntime,
} from "./e2e-fixtures";

const port = process.argv[2] ?? "3210";
const runId = process.env[e2eRunIdEnv];
const shutdown = new AbortController();
process.once("SIGTERM", () => shutdown.abort());
process.once("SIGINT", () => shutdown.abort());

const relationId = (value: unknown): string | null => {
  if (typeof value === "number" || typeof value === "string") return String(value);
  if (value && typeof value === "object" && "id" in value) {
    const id = (value as { id?: unknown }).id;
    return typeof id === "number" || typeof id === "string" ? String(id) : null;
  }
  return null;
};

const mapRows = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value)
    ? value.map((entry) => ({ ...(entry as Record<string, unknown>) }))
    : [];

let payload: Payload | null = null;
let runDir: string | null = null;

try {
  if (!runId) throw new Error(`Missing ${e2eRunIdEnv}.`);
  runDir = await createE2ERunDir(runId);
  const mediaDir = e2eMediaDir(runDir);
  const runtimeFile = e2eRuntimeFile(runDir);
  const databasePath = e2eDatabasePath(runDir);

  // Payload reads these values at import time. Never inherit a developer database.
  const secret = randomBytes(32).toString("hex");
  const databaseUrl = pathToFileURL(databasePath).href;
  Object.assign(process.env, {
    DATABASE_URL: databaseUrl,
    PAYLOAD_SECRET: secret,
    PAYLOAD_MEDIA_DIR: mediaDir,
    PORTFOLIO_IMPORT_TRANSACTIONS: "1",
    NODE_ENV: "development",
    CMS_SKIP_SCHEMA_PUSH: "0",
    PAYLOAD_MIGRATING: "false",
    PAYLOAD_DROP_DATABASE: "false",
    DISABLE_PAYLOAD_HMR: "true",
  });
  await mkdir(mediaDir, { mode: 0o700 });

  const { getPayload } = await import("payload");
  const { default: config } = await import("../src/payload.config");
  // Push the application schema without regenerating tracked source files.
  const schema = await config;
  schema.typescript.autoGenerate = false;
  payload = await getPayload({ config: schema, disableOnInit: true });

  const { getValidatedPortfolio } = await import("../src/lib/academic-works");
  const { importPortfolio } = await import("../src/lib/portfolio-import");
  const imported = await importPortfolio(payload, getValidatedPortfolio());
  if (imported !== "imported") {
    throw new Error(`Expected the first e2e portfolio import to return "imported", received "${imported}".`);
  }

  // Seed one published article in the temporary database to prove routes and APIs stay closed.
  await payload.create({
    collection: "posts",
    draft: false,
    data: {
      title: "Judul arsip uji",
      slug: "arsip-uji",
      _status: "published",
      publishedAt: new Date().toISOString(),
      body: {
        root: {
          type: "root", format: "", indent: 0, direction: null, version: 1,
          children: [{
            type: "paragraph", version: 1,
            children: [{ type: "text", version: 1, text: "Isi arsip uji" }],
          }],
        },
      },
    },
  });

  const photoBytes = await readFile(fileURLToPath(new URL("../public/novelti.webp", import.meta.url)));
  const activePayload = payload;
  const createProfilePhoto = (name: string, alt: string) => activePayload.create({
    collection: "media",
    data: { alt, purpose: "profile" },
    file: {
      data: Buffer.from(photoBytes),
      mimetype: "image/webp",
      name,
      size: photoBytes.length,
    },
    overrideAccess: true,
  });
  const baselinePhoto = await createProfilePhoto("novelti-cms.webp", e2eBaselinePhotoAlt);
  const alternatePhoto = await createProfilePhoto("novelti-cms-alt.webp", e2eAlternatePhotoAlt);

  const publicationWork = await payload.create({
    collection: "works",
    data: e2ePublication as never,
    overrideAccess: true,
  });
  const awardWork = await payload.create({
    collection: "works",
    data: e2eAward as never,
    overrideAccess: true,
  });
  // Public ID equals the "buku" archive section ID so DOM ID collisions stay covered.
  await payload.create({
    collection: "works",
    data: e2eCopyright as never,
    overrideAccess: true,
  });

  const currentProfile = await payload.findGlobal({ slug: "profile", depth: 0, overrideAccess: true }) as unknown as {
    profile?: Record<string, unknown>;
    contact?: Record<string, unknown>;
    education?: unknown[];
    career?: unknown[];
    training?: unknown[];
  };
  await payload.updateGlobal({
    slug: "profile",
    depth: 0,
    overrideAccess: true,
    data: {
      profile: {
        ...(currentProfile.profile ?? {}),
        ...e2eProfile,
        expertise: e2eExpertise,
        photo: baselinePhoto.id,
      },
      contact: e2eContact,
      education: currentProfile.education ?? [],
      career: currentProfile.career ?? [],
      training: currentProfile.training ?? [],
      featuredWorks: [publicationWork.id, awardWork.id],
    } as never,
  });

  const profileDoc = await payload.findGlobal({ slug: "profile", depth: 0, overrideAccess: true }) as unknown as Record<string, unknown>;
  const profileGroup = stripId((profileDoc.profile ?? {}) as Record<string, unknown>);
  profileGroup.expertise = mapRows((profileDoc.profile as { expertise?: unknown } | undefined)?.expertise);
  const contactGroup = stripId((profileDoc.contact ?? {}) as Record<string, unknown>);
  contactGroup.academicLinks = mapRows((profileDoc.contact as { academicLinks?: unknown } | undefined)?.academicLinks);
  const featuredWorks = ((profileDoc.featuredWorks as unknown[]) ?? [])
    .map(relationId)
    .filter((id): id is string => Boolean(id));

  const worksResult = await payload.find({
    collection: "works",
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  });
  const baselineWorks = [...worksResult.docs]
    .sort((a, b) => Number(a.id) - Number(b.id))
    .map((doc) => ({
      sourceId: String(doc.id),
      data: stripMeta(doc as unknown as Record<string, unknown>),
    }));

  const runtime: E2ERuntime = {
    runId,
    secret,
    baselinePhotoId: String(baselinePhoto.id),
    alternatePhotoId: String(alternatePhoto.id),
    baselineProfile: {
      profile: profileGroup,
      contact: contactGroup,
      education: mapRows(profileDoc.education),
      career: mapRows(profileDoc.career),
      training: mapRows(profileDoc.training),
      featuredWorks,
    },
    baselineWorks,
  };
  await writeFile(runtimeFile, JSON.stringify(runtime), { mode: 0o600 });

  await payload.destroy();
  payload = null;

  // If Playwright stopped during setup, clean up without starting Next.
  shutdown.signal.throwIfAborted();
  const args = ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port];
  const server = spawn("node", args, {
    env: {
      ...process.env,
      NODE_ENV: "production",
      CMS_SKIP_SCHEMA_PUSH: "1",
      PORTFOLIO_IMPORT_TRANSACTIONS: "0",
    },
    stdio: "inherit",
  });
  shutdown.signal.addEventListener("abort", () => server.kill("SIGTERM"));
  const [code] = await once(server, "exit");
  process.exitCode = code ?? 1;
} finally {
  if (payload) await payload.destroy();
  if (runDir) await rm(runDir, { recursive: true, force: true });
}
