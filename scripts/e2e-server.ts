import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const directory = await mkdtemp(join(tmpdir(), "noveltis-e2e-"));
const shutdown = new AbortController();
process.once("SIGTERM", () => shutdown.abort());
process.once("SIGINT", () => shutdown.abort());

try {
  // Payload reads these values at import time. Never inherit a developer database.
  Object.assign(process.env, {
    DATABASE_URL: pathToFileURL(join(directory, "test.db")).href,
    PAYLOAD_SECRET: randomBytes(32).toString("hex"),
    NODE_ENV: "development",
    CMS_SKIP_SCHEMA_PUSH: "0",
    PAYLOAD_MIGRATING: "false",
    PAYLOAD_DROP_DATABASE: "false",
  });

  const { getPayload } = await import("payload");
  const { default: config } = await import("../src/payload.config");
  // Push the application schema without regenerating tracked source files.
  const schema = await config;
  schema.typescript.autoGenerate = false;
  const payload = await getPayload({ config: schema, disableOnInit: true });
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
  await payload.destroy();

  // If Playwright stopped during setup, clean up without starting Next.
  shutdown.signal.throwIfAborted();
  const args = ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", process.argv[2]];
  const server = spawn("node", args, {
    env: { ...process.env, NODE_ENV: "production", CMS_SKIP_SCHEMA_PUSH: "1" },
    stdio: "inherit",
  });
  shutdown.signal.addEventListener("abort", () => server.kill("SIGTERM"));
  const [code] = await once(server, "exit");
  process.exitCode = code ?? 1;
} finally {
  await rm(directory, { recursive: true, force: true });
}
