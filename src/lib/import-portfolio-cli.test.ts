import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { BasePayload, buildConfig, type CollectionConfig } from "payload";
import { Media } from "../collections/Media";
import { Posts } from "../collections/Posts";
import { Users } from "../collections/Users";
import { Works } from "../collections/Works";
import { Profile } from "../globals/Profile";
import { getValidatedPortfolio } from "./academic-works";
import { withForcedSchemaPush } from "./test-schema-push";
import type { PortfolioData } from "../types/portfolio";

const projectRoot = resolve(fileURLToPath(new URL("../..", import.meta.url)));

interface CliResult {
  code: number | null;
  stdout: string;
  stderr: string;
}

const runCli = (args: string[], env: Record<string, string | undefined> = {}) =>
  new Promise<CliResult>((resolveResult, reject) => {
    const child = spawn("bun", ["scripts/import-portfolio.ts", ...args], {
      cwd: projectRoot,
      env: {
        ...process.env,
        NODE_ENV: "development",
        PAYLOAD_SECRET: "local-cli-test-secret",
        ...env,
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout?.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr?.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => resolveResult({ code, stdout, stderr }));
  });

// pushDevSchema caches the last schema in-process; force a push while a new temporary database inits.
async function createSchemaDatabase(dbPath: string, mediaDir: string) {
  const TestMedia = {
    ...Media,
    upload: { staticDir: mediaDir },
  } satisfies CollectionConfig;
  const payload = new BasePayload();
  try {
    await withForcedSchemaPush(() => payload.init({
      config: buildConfig({
        secret: "local-cli-schema",
        db: sqliteAdapter({ push: true, client: { url: pathToFileURL(dbPath).href } }),
        editor: lexicalEditor(),
        collections: [Users, TestMedia, Posts, Works],
        globals: [Profile],
        typescript: { autoGenerate: false },
      }),
    }));
    return payload;
  } catch (error) {
    await payload.destroy().catch(() => {});
    throw error;
  }
}

const snapshotMedia = async (dir: string): Promise<Array<readonly [string, Buffer]>> => {
  try {
    const names = (await readdir(dir)).sort();
    return Promise.all(names.map(async (name) => [name, await readFile(join(dir, name))] as const));
  } catch (error) {
    if ((error as { code?: string }).code === "ENOENT") return [];
    throw error;
  }
};

async function createTempWorkspace() {
  const root = await mkdtemp(join(tmpdir(), "noveltis-cli-test-"));
  const dbPath = join(root, "portfolio.db");
  const mediaDir = join(root, "portfolio-media");
  await mkdir(mediaDir, { recursive: true });
  const payload = await createSchemaDatabase(dbPath, mediaDir);
  await payload.destroy();
  return { root, dbPath, mediaDir };
}

test("CLI simulation reports a broken source as blocked without modifying the target", async () => {
  const { root, dbPath, mediaDir } = await createTempWorkspace();
  try {
    const sourcePath = join(root, "broken-source.json");
    const broken = structuredClone(getValidatedPortfolio()) as unknown as PortfolioData;
    broken.contact.email = "bukan-email";
    await writeFile(sourcePath, JSON.stringify(broken));
    await writeFile(join(mediaDir, "keep.png"), Buffer.from("keep"));

    const dbBefore = await readFile(dbPath);
    const mediaBefore = await snapshotMedia(mediaDir);

    const result = await runCli(["--database", dbPath, "--source", sourcePath]);
    assert.equal(result.code, 1);
    assert.match(result.stdout, /Validation: failed - Invalid contact\.email/);
    assert.match(result.stdout, /Readiness: blocked - source validation failed\./);
    assert.doesNotMatch(result.stdout, /Readiness: ready/);
    assert.deepEqual(await readFile(dbPath), dbBefore);
    assert.deepEqual(await snapshotMedia(mediaDir), mediaBefore);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI simulation reports a conflicting destination without modifying the target", async () => {
  const { root, dbPath, mediaDir } = await createTempWorkspace();
  try {
    const seedPayload = await createSchemaDatabase(dbPath, mediaDir);
    try {
      await seedPayload.create({
        collection: "works",
        data: { kind: "research", title: "Karya manual", publicId: "manual-1" },
        overrideAccess: true,
      });
    } finally {
      await seedPayload.destroy();
    }
    await writeFile(join(mediaDir, "keep.png"), Buffer.from("keep"));

    const dbBefore = await readFile(dbPath);
    const mediaBefore = await snapshotMedia(mediaDir);

    const result = await runCli(["--database", dbPath]);
    assert.equal(result.code, 1);
    assert.match(result.stdout, /Validation: ok/);
    assert.match(result.stdout, /Destination portfolio data: present/);
    assert.match(result.stdout, /Readiness: blocked - destination already contains portfolio data without an import marker\./);
    assert.doesNotMatch(result.stdout, /Readiness: ready/);
    assert.deepEqual(await readFile(dbPath), dbBefore);
    assert.deepEqual(await snapshotMedia(mediaDir), mediaBefore);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI refuses project targets and production mode before opening Payload", async () => {
  const { root, dbPath } = await createTempWorkspace();
  try {
    const projectDatabase = await runCli(["--database", "portfolio.db"]);
    assert.equal(projectDatabase.code, 1);
    assert.match(projectDatabase.stderr, /Refusing to target the project database/);
    assert.doesNotMatch(projectDatabase.stdout, /Mode: simulation/);

    const projectMedia = await runCli(["--database", dbPath, "--media-dir", "media"]);
    assert.equal(projectMedia.code, 1);
    assert.match(projectMedia.stderr, /Refusing to use the project media directory/);
    assert.doesNotMatch(projectMedia.stdout, /Mode: simulation/);

    const production = await runCli(["--database", dbPath], { NODE_ENV: "production" });
    assert.equal(production.code, 1);
    assert.match(production.stderr, /Refusing to run the import script in production/);
    assert.doesNotMatch(production.stdout, /Mode: simulation/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI write failure before commit reports rollback and does not change the target", async () => {
  const { root, dbPath, mediaDir } = await createTempWorkspace();
  try {
    const sourcePath = join(root, "broken-source.json");
    const broken = structuredClone(getValidatedPortfolio()) as unknown as PortfolioData;
    broken.profile.rankEffectiveDate = "2011-04-31";
    await writeFile(sourcePath, JSON.stringify(broken));

    const dbBefore = await readFile(dbPath);
    const mediaBefore = await snapshotMedia(mediaDir);

    const result = await runCli(["--database", dbPath, "--source", sourcePath, "--write"]);
    assert.equal(result.code, 1);
    assert.match(result.stderr, /rankEffectiveDate/);
    assert.match(result.stderr, /Import stopped before the commit step\./);
    assert.match(result.stderr, /rollback could not be confirmed; check the import marker, target database contents, and media files/i);
    assert.doesNotMatch(result.stderr, /rolled back/i);
    assert.doesNotMatch(result.stderr, /Do not repeat --write/);
    assert.doesNotMatch(result.stdout, /Import completed/);
    assert.deepEqual(await readFile(dbPath), dbBefore);
    assert.deepEqual(await snapshotMedia(mediaDir), mediaBefore);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

const invalidSourceCases: Array<{ name: string; mutate: (data: PortfolioData) => void; pattern: RegExp }> = [
  {
    name: "featured-string",
    mutate: (data) => { (data as unknown as { featuredWorkIds: unknown }).featuredWorkIds = ""; },
    pattern: /Validation: failed - Invalid featuredWorkIds: expected an array\./,
  },
  {
    name: "expertise-string",
    mutate: (data) => { (data as unknown as { profile: { expertise: unknown } }).profile.expertise = ""; },
    pattern: /Validation: failed - Invalid profile\.expertise: expected an array\./,
  },
  {
    name: "links-string",
    mutate: (data) => { (data as unknown as { contact: { academicLinks: unknown } }).contact.academicLinks = ""; },
    pattern: /Validation: failed - Invalid contact\.academicLinks: expected an array\./,
  },
  {
    name: "education-object",
    mutate: (data) => { (data as unknown as { education: unknown }).education = {}; },
    pattern: /Validation: failed - Invalid education: expected an array\./,
  },
  {
    name: "padded-featured",
    mutate: (data) => {
      const id = data.featuredWorkIds[0];
      assert.ok(id);
      data.featuredWorkIds[0] = ` ${id} `;
    },
    pattern: /Validation: failed - Invalid featuredWorkIds entry: surrounding whitespace is not allowed\./,
  },
  {
    name: "blank-work-id",
    mutate: (data) => {
      const entry = data.research[0];
      assert.ok(entry);
      entry.id = "   ";
    },
    pattern: /Validation: failed - Missing required research id\./,
  },
];

for (const { name, mutate, pattern } of invalidSourceCases) {
  test(`CLI simulation rejects invalid source (${name}) without modifying the target`, async () => {
    const { root, dbPath, mediaDir } = await createTempWorkspace();
    try {
      const sourcePath = join(root, `${name}.json`);
      const invalid = structuredClone(getValidatedPortfolio()) as unknown as PortfolioData;
      mutate(invalid);
      await writeFile(sourcePath, JSON.stringify(invalid));
      await writeFile(join(mediaDir, "keep.png"), Buffer.from("keep"));

      const dbBefore = await readFile(dbPath);
      const mediaBefore = await snapshotMedia(mediaDir);

      const result = await runCli(["--database", dbPath, "--source", sourcePath]);
      assert.equal(result.code, 1, name);
      assert.match(result.stdout, pattern);
      assert.doesNotMatch(result.stdout, /Readiness: ready/);
      assert.deepEqual(await readFile(dbPath), dbBefore);
      assert.deepEqual(await snapshotMedia(mediaDir), mediaBefore);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
}

test("CLI simulation rejects a regular file as media path without modifying the target", async () => {
  const { root, dbPath, mediaDir } = await createTempWorkspace();
  try {
    await writeFile(join(mediaDir, "keep.png"), Buffer.from("keep"));
    const mediaFile = join(root, "not-a-directory");
    const mediaBytes = Buffer.from("regular file at media path");
    await writeFile(mediaFile, mediaBytes);

    const dbBefore = await readFile(dbPath);
    const mediaBefore = await snapshotMedia(mediaDir);

    const result = await runCli(["--database", dbPath, "--media-dir", mediaFile]);
    assert.equal(result.code, 1);
    assert.match(result.stderr, /Target media path is not a directory/);
    assert.doesNotMatch(result.stdout, /Readiness: ready/);
    assert.deepEqual(await readFile(mediaFile), mediaBytes);
    assert.deepEqual(await readFile(dbPath), dbBefore);
    assert.deepEqual(await snapshotMedia(mediaDir), mediaBefore);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI simulation allows a missing media directory without creating it", async () => {
  const { root, dbPath } = await createTempWorkspace();
  try {
    const missingMediaDir = join(root, "missing-media");
    const dbBefore = await readFile(dbPath);
    const result = await runCli(["--database", dbPath, "--media-dir", missingMediaDir]);
    assert.equal(result.code, 0);
    assert.match(result.stdout, /Readiness: ready for a one-time import\./);
    assert.deepEqual(await readFile(dbPath), dbBefore);
    await assert.rejects(() => readdir(missingMediaDir), /ENOENT/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI writes once to a temporary database and a second call is skipped", async () => {
  const { root, dbPath } = await createTempWorkspace();
  try {
    const first = await runCli(["--database", dbPath, "--write"]);
    assert.equal(first.code, 0);
    assert.match(first.stdout, /Import completed\./);
    assert.match(first.stdout, /Readback summary:/);

    const second = await runCli(["--database", dbPath, "--write"]);
    assert.equal(second.code, 0);
    assert.match(second.stdout, /Import skipped: import marker already present\./);
    assert.doesNotMatch(second.stdout, /Import completed/);

    const simulation = await runCli(["--database", dbPath]);
    assert.equal(simulation.code, 0);
    assert.match(simulation.stdout, /Import marker .*: present/);
    assert.match(simulation.stdout, /already imported/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI simulation succeeds on an empty target without changing database, schema, or media", async () => {
  const { root, dbPath, mediaDir } = await createTempWorkspace();
  try {
    await writeFile(join(mediaDir, "keep.png"), Buffer.from("keep"));

    const dbBefore = await readFile(dbPath);
    const mediaBefore = await snapshotMedia(mediaDir);

    const result = await runCli(["--database", dbPath]);
    assert.equal(result.code, 0);
    assert.match(result.stdout, /Validation: ok/);
    assert.match(result.stdout, /Readiness: ready for a one-time import\./);
    assert.match(result.stdout, /Simulation only: no database, schema, or media changes were made\./);
    assert.doesNotMatch(result.stdout, /Import completed/);
    assert.equal(result.stderr, "");
    assert.deepEqual(await readFile(dbPath), dbBefore);
    assert.deepEqual(await snapshotMedia(mediaDir), mediaBefore);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
