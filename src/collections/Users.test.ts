import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { BasePayload, buildConfig, type CollectionConfig } from "payload";
import { Media } from "./Media";
import { Posts } from "./Posts";
import { Users, canManagePortfolio } from "./Users";
import { authenticateGoogleClaims, isMvpRole } from "../lib/firebase-cms-auth";
import { withForcedSchemaPush } from "../lib/test-schema-push";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

const googleClaims = (uid: string, overrides: Record<string, unknown> = {}) => ({
  uid,
  email: `${uid}@example.test`,
  email_verified: true,
  exp: Math.floor(Date.now() / 1000) + 3600,
  firebase: { sign_in_provider: "google.com" },
  ...overrides,
});

const assertForbidden = (promise: Promise<unknown>) => assert.rejects(promise, (error: unknown) => {
  const candidate = error as { name?: string; status?: number };
  assert.equal(candidate.name, "Forbidden");
  assert.equal(candidate.status, 403);
  return true;
});

async function setupPayload() {
  const dir = await mkdtemp(join(tmpdir(), "noveltis-users-test-"));
  // Keep test uploads outside the project directory; these tests reject mutations before writing.
  const TestMedia = {
    ...Media,
    upload: { disableLocalStorage: true, staticDir: dir },
  } satisfies CollectionConfig;
  const payload = new BasePayload();
  try {
    await withForcedSchemaPush(() => payload.init({
      config: buildConfig({
        secret: "local-users-access-test",
        db: sqliteAdapter({ client: { url: ":memory:" } }),
        editor: lexicalEditor(),
        collections: [Users, TestMedia, Posts],
        typescript: { autoGenerate: false },
      }),
    }));
    return {
      payload,
      cleanup: async () => {
        try {
          await payload.destroy();
        } finally {
          await rm(dir, { recursive: true, force: true });
        }
      },
    };
  } catch (error) {
    try {
      await payload.destroy();
    } catch {
      // Preserve the setup error while still cleaning up the temporary directory.
    } finally {
      await rm(dir, { recursive: true, force: true }).catch(() => {});
    }
    throw error;
  }
}

test("separate in-memory databases each receive the users schema after sequential setup", async () => {
  const first = await setupPayload();
  try {
    await first.payload.create({
      collection: "users",
      data: { email: "admin@example.test", role: "admin", firebaseUid: "uid-schema-regression" },
    });
  } finally {
    await first.cleanup();
  }

  const second = await setupPayload();
  try {
    const existing = await second.payload.find({ collection: "users", overrideAccess: true });
    assert.equal(existing.totalDocs, 0);
    const created = await second.payload.create({
      collection: "users",
      data: { email: "admin@example.test", role: "admin", firebaseUid: "uid-schema-regression" },
    });
    assert.equal(created.email, "admin@example.test");
    assert.equal(created.firebaseUid, "uid-schema-regression");
  } finally {
    await second.cleanup();
  }
});

test("isMvpRole accepts only admin and owner", () => {
  assert.deepEqual(["admin", "owner", "author", "editor", "", null, undefined].filter(isMvpRole), ["admin", "owner"]);
});

test("sessions require a verified Google UID with an MVP role and recheck the current role", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const admin = await payload.create({
      collection: "users",
      data: { email: "admin@example.test", role: "admin", firebaseUid: "uid-admin" },
    });
    const owner = await payload.create({
      collection: "users",
      data: { email: "owner@example.test", role: "owner", firebaseUid: "uid-owner" },
    });
    const author = await payload.create({
      collection: "users",
      data: { email: "author@example.test", role: "author", firebaseUid: "uid-author" },
    });

    assert.equal(await authenticateGoogleClaims(payload, googleClaims("uid-unknown")), null);
    assert.equal(await authenticateGoogleClaims(payload, googleClaims("uid-author")), null);
    assert.equal(await authenticateGoogleClaims(payload, googleClaims("uid-owner", { email_verified: false })), null);
    assert.equal(await authenticateGoogleClaims(payload, googleClaims("uid-owner", { firebase: { sign_in_provider: "password" } })), null);
    assert.equal((await authenticateGoogleClaims(payload, googleClaims("uid-owner")))?.user.id, owner.id);
    assert.equal((await authenticateGoogleClaims(payload, googleClaims("uid-admin")))?.user.id, admin.id);

    // A previously issued session stops working when the stored role changes.
    await payload.update({ collection: "users", id: author.id, data: { role: "owner" } });
    assert.equal((await authenticateGoogleClaims(payload, googleClaims("uid-author")))?.user.id, author.id);
    await payload.update({ collection: "users", id: author.id, data: { role: "author" } });
    assert.equal(await authenticateGoogleClaims(payload, googleClaims("uid-author")), null);
  } finally {
    await cleanup();
  }
});

test("account management stays with admin while owner keeps own read and portfolio access", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const admin = await payload.create({
      collection: "users",
      data: { email: "admin@example.test", role: "admin", firebaseUid: "uid-admin" },
    });
    const owner = await payload.create({
      collection: "users",
      data: { email: "owner@example.test", role: "owner", firebaseUid: "uid-owner" },
    });
    const author = await payload.create({
      collection: "users",
      data: { email: "author@example.test", role: "author", firebaseUid: "uid-author" },
    });

    const adminDashboard = Users.access?.admin;
    assert.equal(await adminDashboard?.({ req: { user: admin } } as never), true);
    assert.equal(await adminDashboard?.({ req: { user: owner } } as never), true);
    assert.equal(await adminDashboard?.({ req: { user: author } } as never), false);
    assert.equal(await adminDashboard?.({ req: { user: null } } as never), false);

    assert.equal(await canManagePortfolio({ req: { user: admin } } as never), true);
    assert.equal(await canManagePortfolio({ req: { user: owner } } as never), true);
    assert.equal(await canManagePortfolio({ req: { user: author } } as never), false);
    assert.equal(await canManagePortfolio({ req: { user: null } } as never), false);

    await assertForbidden(payload.find({ collection: "users", overrideAccess: false }));
    const authorRead = await payload.find({ collection: "users", user: author, overrideAccess: false });
    assert.equal(authorRead.totalDocs, 1);
    assert.deepEqual(authorRead.docs.map(({ id }) => id), [author.id]);
    await assertForbidden(payload.update({
      collection: "users",
      id: author.id,
      data: { role: "owner" },
      user: author,
      overrideAccess: false,
    }));

    const ownerRead = await payload.find({ collection: "users", user: owner, overrideAccess: false });
    assert.deepEqual(ownerRead.docs.map(({ id }) => id), [owner.id]);
    await assertForbidden(payload.update({ collection: "users", id: owner.id, data: { role: "admin" }, user: owner, overrideAccess: false }));
    await assertForbidden(payload.update({ collection: "users", id: admin.id, data: { role: "owner" }, user: owner, overrideAccess: false }));
    await assertForbidden(payload.create({
      collection: "users",
      data: { email: "new@example.test", role: "owner", firebaseUid: "uid-new" },
      user: owner,
      overrideAccess: false,
    }));
    await assertForbidden(payload.delete({ collection: "users", id: author.id, user: owner, overrideAccess: false }));

    const adminRead = await payload.find({ collection: "users", user: admin, overrideAccess: false });
    assert.equal(adminRead.totalDocs, 3);
    const updated = await payload.update({ collection: "users", id: owner.id, data: { role: "admin" }, user: admin, overrideAccess: false });
    assert.equal(updated.role, "admin");

    // Legacy author sessions cannot manage media; admin and owner keep portfolio access.
    const media = await payload.create({
      collection: "media",
      data: { alt: "Berkas lama" },
      file: { data: png, mimetype: "image/png", name: "lama.png", size: png.length },
    });
    await assertForbidden(payload.create({
      collection: "media",
      data: { alt: "Berkas penulis" },
      file: { data: png, mimetype: "image/png", name: "penulis.png", size: png.length },
      user: author,
      overrideAccess: false,
    }));
    await assertForbidden(payload.update({ collection: "media", id: media.id, data: { alt: "Diubah" }, user: author, overrideAccess: false }));
    await assertForbidden(payload.delete({ collection: "media", id: media.id, user: author, overrideAccess: false }));
  } finally {
    await cleanup();
  }
});
