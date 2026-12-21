import assert from "node:assert/strict";
import { test } from "node:test";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig, getPayload } from "payload";
import { Media } from "./Media";
import { Posts } from "./Posts";
import { Users } from "./Users";

test("authors can publish and visitors only receive the published version", async () => {
  const payload = await getPayload({
    config: buildConfig({
      secret: "local-posts-test",
      db: sqliteAdapter({ client: { url: ":memory:" } }),
      editor: lexicalEditor(),
      collections: [Users, Media, Posts],
    }),
  });

  try {
    const user = await payload.create({
      collection: "users",
      data: { email: "author@example.test", role: "author", firebaseUid: "test-author" },
    });
    const editor = { user, overrideAccess: false } as const;
    const publicPosts = (draft = false) => payload.find({
      collection: "posts",
      overrideAccess: false,
      draft,
    });

    const draft = await payload.create({
      ...editor,
      collection: "posts",
      draft: true,
      data: { title: "Catatan pertama", slug: "catatan-pertama" },
    });
    assert.equal((await publicPosts()).totalDocs, 0);
    assert.equal((await publicPosts(true)).totalDocs, 0);

    const published = await payload.update({
      ...editor,
      collection: "posts",
      id: draft.id,
      data: {
        _status: "published",
        body: {
          root: {
            type: "root", format: "", indent: 0, direction: null, version: 1,
            children: [{
              type: "paragraph", version: 1,
              children: [{ type: "text", version: 1, text: "Isi tulisan" }],
            }],
          },
        },
      },
    });
    assert.ok(published.publishedAt);
    assert.equal((await publicPosts()).docs[0]?.title, "Catatan pertama");

    await payload.update({
      ...editor,
      collection: "posts",
      id: draft.id,
      draft: true,
      data: { title: "Judul draf baru", _status: "draft" },
    });
    assert.equal((await publicPosts()).docs[0]?.title, "Catatan pertama");
    assert.ok((await publicPosts(true)).docs.every(({ title }) => title !== "Judul draf baru"));
    await assert.rejects(payload.delete({ ...editor, collection: "posts", id: draft.id }));
    await assert.rejects(payload.update({ ...editor, collection: "users", id: user.id, data: { role: "admin" } }));
  } finally {
    await payload.destroy();
  }
});
