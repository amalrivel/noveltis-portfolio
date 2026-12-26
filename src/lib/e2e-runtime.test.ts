import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  e2eDatabasePath,
  e2eMediaDir,
  e2eRunDir,
  e2eRunIdEnv,
  e2eRuntimeFile,
  resolveE2ERuntime,
  type E2ERuntime,
} from "../../scripts/e2e-fixtures";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const newRunId = () => randomBytes(16).toString("hex");

const makeRuntime = (runId: string): E2ERuntime => ({
  runId,
  secret: "e2e-test-secret-".padEnd(64, "x"),
  baselinePhotoId: "1",
  alternatePhotoId: "2",
  baselineProfile: {
    profile: {},
    contact: {},
    education: [],
    career: [],
    training: [],
    featuredWorks: [],
  },
  baselineWorks: [],
});

const makeRunDir = async (runId: string, runtime = makeRuntime(runId)) => {
  const runDir = await e2eRunDir(runId);
  await mkdir(runDir, { mode: 0o700 });
  await mkdir(e2eMediaDir(runDir), { mode: 0o700 });
  await writeFile(e2eDatabasePath(runDir), "database-sentinel", { mode: 0o600 });
  await writeFile(e2eRuntimeFile(runDir), JSON.stringify(runtime), { mode: 0o600 });
  return runDir;
};

const runMutate = (runId: string, operation: string, envRunId?: string) =>
  new Promise<{ code: number | null; stderr: string }>((resolveResult, reject) => {
    const env = { ...process.env };
    if (envRunId === undefined) delete env[e2eRunIdEnv];
    else env[e2eRunIdEnv] = envRunId;
    const child = spawn("bun", [join(projectRoot, "scripts", "e2e-mutate.ts"), runId, operation], {
      cwd: projectRoot,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderr = "";
    child.stderr?.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => resolveResult({ code, stderr }));
  });

const removeRunDirs = async (runIds: string[]) => {
  for (const runId of runIds) {
    await rm(await e2eRunDir(runId), { recursive: true, force: true });
  }
};

test("e2e mutation target rejects a mismatched run identity and keeps other data intact", async () => {
  const runIdA = newRunId();
  const runIdB = newRunId();
  try {
    const dirA = await makeRunDir(runIdA);
    const dirB = await makeRunDir(runIdB, makeRuntime(runIdA));

    await assert.rejects(() => resolveE2ERuntime(runIdB), /identity/i);
    const result = await runMutate(runIdB, "clear", runIdB);
    assert.notEqual(result.code, 0);
    assert.match(result.stderr, /identity/i);

    assert.equal(await readFile(e2eDatabasePath(dirA), "utf8"), "database-sentinel");
    assert.equal(await readFile(e2eDatabasePath(dirB), "utf8"), "database-sentinel");
  } finally {
    await removeRunDirs([runIdA, runIdB]);
  }
});

test("e2e mutation target rejects an environment identity that differs from the argument", async () => {
  const runIdA = newRunId();
  const runIdB = newRunId();
  try {
    const dirA = await makeRunDir(runIdA);
    const dirB = await makeRunDir(runIdB);

    const result = await runMutate(runIdB, "clear", runIdA);
    assert.notEqual(result.code, 0);
    assert.match(result.stderr, /identity/i);

    assert.equal(await readFile(e2eDatabasePath(dirA), "utf8"), "database-sentinel");
    assert.equal(await readFile(e2eDatabasePath(dirB), "utf8"), "database-sentinel");
  } finally {
    await removeRunDirs([runIdA, runIdB]);
  }
});

test("e2e mutation target rejects missing or invalid environment identities", async () => {
  const runId = newRunId();
  try {
    const dir = await makeRunDir(runId);

    const missing = await runMutate(runId, "clear");
    assert.notEqual(missing.code, 0);
    assert.match(missing.stderr, /NOVELTIS_E2E_RUN_ID|identity/i);

    const invalid = await runMutate(runId, "clear", "not-a-run-id");
    assert.notEqual(invalid.code, 0);
    assert.match(invalid.stderr, /identifier|identity/i);

    assert.equal(await readFile(e2eDatabasePath(dir), "utf8"), "database-sentinel");
  } finally {
    await removeRunDirs([runId]);
  }
});

test("e2e mutation target rejects paths that escape the active run directory", async () => {
  const runIdA = newRunId();
  const runIdB = newRunId();
  try {
    await makeRunDir(runIdA);
    const dirB = await makeRunDir(runIdB);
    const dirA = await e2eRunDir(runIdA);
    await rm(e2eDatabasePath(dirA));
    await symlink(e2eDatabasePath(dirB), e2eDatabasePath(dirA));

    await assert.rejects(() => resolveE2ERuntime(runIdA), /regular file/i);
    const result = await runMutate(runIdA, "clear", runIdA);
    assert.notEqual(result.code, 0);
    assert.match(result.stderr, /regular file/i);

    assert.equal(await readFile(e2eDatabasePath(dirB), "utf8"), "database-sentinel");
  } finally {
    await removeRunDirs([runIdA, runIdB]);
  }
});

test("e2e mutation target rejects incomplete runtime data before Payload initializes", async () => {
  const runId = newRunId();
  try {
    await makeRunDir(runId, { ...makeRuntime(runId), secret: "" });

    await assert.rejects(() => resolveE2ERuntime(runId), /secret/i);
  } finally {
    await removeRunDirs([runId]);
  }
});
