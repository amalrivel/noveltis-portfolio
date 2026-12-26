import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { BasePayload, buildConfig, type CollectionConfig, type DataFromCollectionSlug } from "payload";
import { Media } from "./Media";
import { Posts } from "./Posts";
import { Users } from "./Users";
import { withForcedSchemaPush } from "../lib/test-schema-push";

const assertForbidden = (promise: Promise<unknown>) => assert.rejects(promise, (error: unknown) => {
  const candidate = error as { name?: string; status?: number };
  assert.equal(candidate.name, "Forbidden");
  assert.equal(candidate.status, 403);
  return true;
});

const postBody = (): DataFromCollectionSlug<"posts">["body"] => ({
  root: {
    type: "root", format: "", indent: 0, direction: null, version: 1,
    children: [{
      type: "paragraph", version: 1,
      children: [{ type: "text", version: 1, text: "Isi tulisan" }],
    }],
  },
});

async function setupPayload() {
  const dir = await mkdtemp(join(tmpdir(), "noveltis-posts-test-"));
  const TestMedia = {
    ...Media,
    upload: { disableLocalStorage: true, staticDir: dir },
  } satisfies CollectionConfig;
  const payload = new BasePayload();
  try {
    await withForcedSchemaPush(() => payload.init({
      config: buildConfig({
        secret: "local-posts-test",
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

test("admin retains draft integrity while visitors, owner and author cannot read posts or versions", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const admin = await payload.create({
      collection: "users",
      data: { email: "admin@example.test", role: "admin", firebaseUid: "test-admin" },
    });
    const owner = await payload.create({
      collection: "users",
      data: { email: "owner@example.test", role: "owner", firebaseUid: "test-owner" },
    });
    const author = await payload.create({
      collection: "users",
      data: { email: "author@example.test", role: "author", firebaseUid: "test-author" },
    });
    const editor = { user: admin, overrideAccess: false } as const;

    const draft = await payload.create({
      ...editor,
      collection: "posts",
      draft: true,
      data: { title: "Catatan pertama", slug: "catatan-pertama" },
    });
    const initialDraft = await payload.find({
      ...editor,
      collection: "posts",
      draft: true,
      where: { id: { equals: draft.id } },
    });
    assert.equal(draft._status, "draft");
    assert.equal(initialDraft.docs[0]?._status, "draft");
    assert.equal((await payload.find({
      ...editor,
      collection: "posts",
      where: { _status: { equals: "published" } },
    })).totalDocs, 0);

    const published = await payload.update({
      ...editor,
      collection: "posts",
      id: draft.id,
      data: {
        _status: "published",
        body: postBody(),
      },
    });
    assert.ok(published.publishedAt);
    assert.equal((await payload.find({ ...editor, collection: "posts" })).docs[0]?.title, "Catatan pertama");

    await payload.update({
      ...editor,
      collection: "posts",
      id: draft.id,
      draft: true,
      data: { title: "Judul draf baru", _status: "draft" },
    });

    const publishedView = await payload.find({ ...editor, collection: "posts" });
    assert.equal(publishedView.docs[0]?.title, "Catatan pertama");

    const draftView = await payload.find({ ...editor, collection: "posts", draft: true });
    assert.equal(draftView.docs.find(({ id }) => String(id) === String(draft.id))?.title, "Judul draf baru");

    const versions = await payload.findVersions({ ...editor, collection: "posts" });
    const publishedVersion = versions.docs.find(({ version }) => version.title === "Catatan pertama" && version._status === "published");
    const draftVersion = versions.docs.find(({ version }) => version.title === "Judul draf baru" && version._status === "draft");
    assert.ok(publishedVersion);
    assert.ok(draftVersion);
    assert.notEqual(publishedVersion.id, draftVersion.id);

    // The archived article still exists for admins but every public read path is closed.
    const deniedActors = [
      { label: "visitor", user: undefined },
      { label: "owner", user: owner },
      { label: "author", user: author },
    ];
    for (const { user } of deniedActors) {
      const asUser = { overrideAccess: false, ...(user ? { user } : {}) } as const;
      await assertForbidden(payload.find({ ...asUser, collection: "posts" }));
      await assertForbidden(payload.find({ ...asUser, collection: "posts", draft: true }));
      await assertForbidden(payload.findVersions({ ...asUser, collection: "posts" }));
      await assertForbidden(payload.create({
        ...asUser,
        collection: "posts",
        draft: false,
        data: { title: "Baru", slug: "baru", _status: "published", body: postBody() },
      }));
      await assertForbidden(payload.update({ ...asUser, collection: "posts", id: draft.id, data: { title: "Ubah" } }));
      await assertForbidden(payload.delete({ ...asUser, collection: "posts", id: draft.id }));
    }
    assert.equal((await payload.findVersions({ ...editor, collection: "posts" })).totalDocs > 0, true);
  } finally {
    await cleanup();
  }
});
