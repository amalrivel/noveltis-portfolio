import { randomBytes } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Payload } from "payload";
import rawPortfolio from "../src/data/portfolio.json";
import type { PortfolioData } from "../src/types/portfolio";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, "..");

const summarize = (data: PortfolioData) => ({
  profile: {
    fullName: data.profile.fullName,
    expertise: data.profile.expertise.length,
    hasPhoto: Boolean(data.profile.photo),
  },
  contact: {
    email: data.contact.email ?? null,
    academicLinks: data.contact.academicLinks?.length ?? 0,
  },
  education: data.education.length,
  career: data.career.length,
  training: data.training.length,
  research: data.research.length,
  books: data.books.length,
  copyrights: data.copyrights.length,
  awards: data.awards?.length ?? 0,
  featuredWorkIds: data.featuredWorkIds,
});

const normalizeDatabasePath = (value: string): string => {
  if (value.startsWith("file://")) return fileURLToPath(value);
  if (value.startsWith("file:")) return path.resolve(projectRoot, value.slice("file:".length));
  return path.resolve(projectRoot, value);
};

async function main() {
  const args = process.argv.slice(2);
  let databaseArg: string | undefined;
  let mediaDirArg: string | undefined;
  let sourceArg: string | undefined;
  let write = false;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--write") {
      write = true;
      continue;
    }
    if (arg === "--database" || arg === "--media-dir" || arg === "--source") {
      const value = args[index + 1];
      if (!value || value.startsWith("--")) throw new Error(`Missing value for ${arg}.`);
      if (arg === "--database") databaseArg = value;
      else if (arg === "--media-dir") mediaDirArg = value;
      else sourceArg = value;
      index += 1;
      continue;
    }
    throw new Error(`Unknown argument: ${arg}`);
  }

  const databaseValue = databaseArg ?? process.env.PORTFOLIO_IMPORT_DATABASE;
  if (!databaseValue) {
    throw new Error(
      "Usage: bun scripts/import-portfolio.ts --database <temporary-sqlite-file> [--media-dir <directory>] [--source <json-file>] [--write]",
    );
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to run the import script in production.");
  }

  const databasePath = normalizeDatabasePath(databaseValue);
  const projectDatabasePath = path.resolve(projectRoot, "portfolio.db");
  const resolvedDatabasePath = await realpath(databasePath).catch(() => databasePath);
  const resolvedProjectDatabasePath = await realpath(projectDatabasePath).catch(() => projectDatabasePath);
  if (resolvedDatabasePath === resolvedProjectDatabasePath) {
    throw new Error("Refusing to target the project database. Use an explicit temporary database copy.");
  }
  const databaseInfo = await stat(databasePath).catch(() => null);
  if (!databaseInfo || !databaseInfo.isFile() || databaseInfo.size === 0) {
    throw new Error(
      `Target database not found or empty: ${databasePath}. Prepare a temporary copy with schema first.`,
    );
  }

  const mediaDir = mediaDirArg
    ? path.resolve(projectRoot, mediaDirArg)
    : path.join(path.dirname(databasePath), `${path.basename(databasePath, path.extname(databasePath))}-media`);
  const projectMediaDir = path.resolve(projectRoot, "media");
  const resolvedMediaDir = await realpath(mediaDir).catch(() => mediaDir);
  const resolvedProjectMediaDir = await realpath(projectMediaDir).catch(() => projectMediaDir);
  if (resolvedMediaDir === resolvedProjectMediaDir) {
    throw new Error("Refusing to use the project media directory. Pass --media-dir with a temporary directory.");
  }
  const mediaInfo = await stat(mediaDir).catch((error: unknown) => {
    if ((error as { code?: unknown }).code === "ENOENT") return null;
    throw error;
  });
  if (mediaInfo && !mediaInfo.isDirectory()) {
    throw new Error(`Target media path is not a directory: ${mediaDir}. Pass --media-dir with a temporary directory.`);
  }

  // Payload reads these values at import time. Never inherit the developer database or schema push.
  Object.assign(process.env, {
    DATABASE_URL: pathToFileURL(databasePath).href,
    PAYLOAD_SECRET: process.env.PAYLOAD_SECRET || randomBytes(32).toString("hex"),
    PAYLOAD_MEDIA_DIR: mediaDir,
    PORTFOLIO_IMPORT_TRANSACTIONS: "1",
    NODE_ENV: "development",
    CMS_SKIP_SCHEMA_PUSH: "1",
    PAYLOAD_MIGRATING: "false",
    PAYLOAD_DROP_DATABASE: "false",
  });

  const { BasePayload } = await import("payload");
  const { default: config } = await import("../src/payload.config");
  const schema = await config;
  schema.typescript.autoGenerate = false;

  const {
    getPortfolioImportTargetState,
    importPortfolio,
    PORTFOLIO_IMPORT_MARKER_KEY,
    validatePortfolioSource,
  } = await import("../src/lib/portfolio-import");
  const { readPortfolio } = await import("../src/lib/portfolio");

  let source: PortfolioData;
  if (sourceArg) {
    const sourcePath = path.resolve(projectRoot, sourceArg);
    source = JSON.parse(await readFile(sourcePath, "utf8")) as PortfolioData;
  } else {
    source = rawPortfolio;
  }

  let payload: Payload | null = null;
  try {
    payload = await new BasePayload().init({ config: schema });

    if (!write) {
      console.log("Mode: simulation (default; pass --write to import)");
      console.log("Target database:", databasePath);
      console.log("Target media directory:", mediaDir);

      let validationError: string | null = null;
      try {
        await validatePortfolioSource(source);
      } catch (error) {
        validationError = error instanceof Error ? error.message : String(error);
      }
      console.log("Source summary:");
      try {
        console.log(JSON.stringify(summarize(source), null, 2));
      } catch {
        console.log("(unavailable: source structure is invalid)");
      }
      console.log(`Validation: ${validationError ? `failed - ${validationError}` : "ok"}`);

      const state = await getPortfolioImportTargetState(payload);
      console.log(`Import marker (${PORTFOLIO_IMPORT_MARKER_KEY}): ${state.marked ? "present" : "absent"}`);
      console.log(`Destination portfolio data: ${state.hasPortfolioData ? "present" : "none"}`);
      if (validationError) {
        console.log("Readiness: blocked - source validation failed.");
      } else if (state.marked) {
        console.log("Readiness: already imported; a real run would be skipped.");
      } else if (state.hasPortfolioData) {
        console.log("Readiness: blocked - destination already contains portfolio data without an import marker.");
      } else {
        console.log("Readiness: ready for a one-time import.");
      }
      console.log("Simulation only: no database, schema, or media changes were made.");
      if (validationError || (!state.marked && state.hasPortfolioData)) process.exitCode = 1;
      return;
    }

    let result: "imported" | "skipped";
    try {
      result = await importPortfolio(payload, source);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(message);
      if (/commit could not be confirmed/i.test(message)) {
        console.error("Do not repeat --write until the import marker and media files are checked or restored from backup.");
      } else {
        console.error("Import stopped before the commit step. Database rollback could not be confirmed; check the import marker, target database contents, and media files before running --write again.");
      }
      process.exitCode = 1;
      return;
    }
    if (result === "skipped") {
      console.log("Import skipped: import marker already present.");
      return;
    }
    console.log("Import completed.");
    let readback: PortfolioData;
    try {
      readback = await readPortfolio(payload);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Import committed successfully, but reading it back failed: ${message}`);
      console.error("Do not run --write again; the import marker is already stored. Inspect the test database or restore from backup.");
      process.exitCode = 1;
      return;
    }
    console.log("Readback summary:");
    console.log(JSON.stringify(summarize(readback), null, 2));
  } finally {
    if (payload) await payload.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
