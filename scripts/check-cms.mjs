import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { getPayload } from "payload";

// Keep all test users, contact details and articles in a disposable database.
process.env.DATABASE_URL = "file::memory:";
process.env.PAYLOAD_SECRET = randomBytes(32).toString("hex");
const { default: config } = await import("../src/payload.config.ts");
const cms = await getPayload({ config });

try {
  const publicRead = { overrideAccess: false };
  const credentials = () => ({ password: randomBytes(24).toString("hex") });
  const admin = await cms.create({
    collection: "users", data: { email: "admin@example.org", ...credentials() },
  });
  assert.equal(admin.role, "admin");
  const asAdmin = { overrideAccess: false, user: admin };
  const author = await cms.create({
    ...asAdmin, collection: "users", data: { email: "author@example.org", ...credentials() },
  });
  assert.equal(author.role, "author");
  const asAuthor = { overrideAccess: false, user: author };
  const forbidden = { status: 403 };
  await assert.rejects(cms.update({
    ...asAuthor, collection: "users", id: author.id, data: { role: "admin" },
  }), forbidden);
  const contact = { slug: "contact", data: { email: "public@example.org" } };
  await assert.rejects(cms.updateGlobal({ ...asAuthor, ...contact }), forbidden);
  await assert.rejects(cms.updateGlobal({
    ...asAdmin, slug: "contact", data: { linkedin: "https://example.org/profile" },
  }), { status: 400 });
  await cms.updateGlobal({ ...asAdmin, ...contact });
  assert.equal((await cms.findGlobal({ ...publicRead, slug: "contact" })).email, contact.data.email);

  const content = { root: { type: "root", version: 1, children: [
    { type: "paragraph", version: 1, children: [{ type: "text", text: "Preview", version: 1 }] },
  ] } };
  const draft = await cms.create({
    ...asAuthor, collection: "posts", draft: true, data: { title: "Test Post", content },
  });
  const list = () => cms.find({ ...publicRead, collection: "posts", draft: false });
  assert.equal((await list()).totalDocs, 0);
  const post = await cms.update({
    ...asAuthor, collection: "posts", id: draft.id, data: { _status: "published" },
  });
  assert.ok(post.publishedAt);
  assert.equal(post.slug, "test-post");
  assert.equal((await list()).totalDocs, 1);
  await cms.update({
    ...asAuthor, collection: "posts", id: post.id, draft: true, data: { title: "Private revision" },
  });
  assert.equal((await list()).docs[0].title, post.title);
  await assert.rejects(cms.delete({ ...asAuthor, collection: "posts", id: post.id }), forbidden);
  console.log("CMS checks passed: roles, contact validation, drafts, publishing and revisions.");
} finally {
  await cms.destroy();
}
