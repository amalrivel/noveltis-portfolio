import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, readFile, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import {
  BasePayload,
  buildConfig,
  type CollectionConfig,
  type DataFromCollectionSlug,
  type Payload,
} from "payload";
import { Media } from "../collections/Media";
import { Posts } from "../collections/Posts";
import { Users } from "../collections/Users";
import { Works } from "../collections/Works";
import { Profile } from "./Profile";
import { withForcedSchemaPush } from "../lib/test-schema-push";

type PostBody = DataFromCollectionSlug<"posts">["body"];

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);
const pdf = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF");

const file = (name: string, mimetype: string, data: Buffer) => ({
  data,
  mimetype,
  name,
  size: data.length,
});

const uploadBody = (mediaId: number): PostBody => ({
  root: {
    type: "root",
    format: "",
    indent: 0,
    direction: null,
    version: 1,
    children: [{
      type: "paragraph",
      version: 1,
      children: [{ type: "upload", version: 1, relationTo: "media", value: mediaId }],
    }],
  },
});

const textBody = (): PostBody => ({
  root: {
    type: "root",
    format: "",
    indent: 0,
    direction: null,
    version: 1,
    children: [{
      type: "paragraph",
      version: 1,
      children: [{ type: "text", version: 1, text: "Isi tulisan" }],
    }],
  },
});

function bodyReferencesMedia(body: unknown, mediaId: number): boolean {
  if (Array.isArray(body)) return body.some((item) => bodyReferencesMedia(item, mediaId));
  if (!body || typeof body !== "object") return false;
  const node = body as Record<string, unknown>;
  if (node.type === "upload" && node.value === mediaId) return true;
  return Object.values(node).some((value) => bodyReferencesMedia(value, mediaId));
}

const assertForbidden = (promise: Promise<unknown>) => assert.rejects(promise, (error: unknown) => {
  const candidate = error as { name?: string; status?: number };
  assert.equal(candidate.name, "Forbidden");
  assert.equal(candidate.status, 403);
  return true;
});

const assertNotFound = (promise: Promise<unknown>) => assert.rejects(promise, (error: unknown) => {
  const candidate = error as { name?: string; status?: number };
  assert.equal(candidate.name, "NotFound");
  assert.equal(candidate.status, 404);
  return true;
});

const assertValidationError = (promise: Promise<unknown>) => assert.rejects(promise, (error: unknown) => {
  const candidate = error as { name?: string; status?: number };
  assert.equal(candidate.name, "ValidationError");
  assert.equal(candidate.status, 400);
  return true;
});

const assertApiError = (promise: Promise<unknown>, status: number, message?: RegExp) => assert.rejects(promise, (error: unknown) => {
  const candidate = error as { name?: string; status?: number; message?: string };
  assert.equal(candidate.name, "APIError");
  assert.equal(candidate.status, status);
  if (message) assert.match(candidate.message ?? "", message);
  return true;
});

async function setupPayload() {
  const dir = await mkdtemp(join(tmpdir(), "noveltis-profile-test-"));
  const TestMedia = { ...Media, upload: { staticDir: dir } } satisfies CollectionConfig;
  const payload = new BasePayload();
  try {
    await withForcedSchemaPush(() => payload.init({
      config: buildConfig({
        secret: "local-profile-test",
        db: sqliteAdapter({ client: { url: ":memory:" } }),
        editor: lexicalEditor(),
        collections: [Users, TestMedia, Posts, Works],
        globals: [Profile],
        typescript: { autoGenerate: false },
      }),
    }));
    return {
      payload,
      dir,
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

async function createAccounts(payload: Payload) {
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
  return { admin, owner, author };
}

async function setProfilePhoto(payload: Payload, photo: number | null, user: DataFromCollectionSlug<"users">) {
  const current = await payload.findGlobal({ slug: "profile", depth: 0 });
  return payload.updateGlobal({
    slug: "profile",
    depth: 0,
    user,
    overrideAccess: false,
    data: { profile: { ...(current.profile ?? {}), photo } },
  });
}

async function storedBytes(dir: string, doc: { filename?: string | null }) {
  assert.ok(doc.filename);
  return readFile(join(dir, doc.filename));
}

async function expectFileMissing(dir: string, filename: string) {
  await assert.rejects(stat(join(dir, filename)));
}

const uploadEditsRequest = (uploadEdits: Record<string, unknown>) => ({ query: { uploadEdits } });

const initialData = {
  profile: {
    fullName: "Dr. Uji",
    role: "Dosen",
    affiliation: "Universitas Uji",
    shortBio: "Biografi singkat",
    fullBio: "Biografi lengkap",
    academicRank: "Lektor",
    rankEffectiveDate: "2011-04-01",
    occupation: "Dosen",
    studyProgram: "Pendidikan",
    concentration: "Bahasa",
    expertise: [
      { label: "Kepakaran pertama", description: "Uraian pertama" },
      { label: "Kepakaran kedua", description: "Uraian kedua" },
    ],
  },
  contact: {
    email: "ibu@example.test",
    academicLinks: [
      { label: "Scholar", url: "https://scholar.example/ibu" },
      { label: "Sinta", url: "https://sinta.example/ibu" },
    ],
  },
  education: [
    { degree: "S1", institution: "Universitas A", startYear: 1984, endYear: 1989 },
    { degree: "S2", institution: "Universitas B", startYear: 1993, endYear: 1995 },
  ],
  career: [
    { role: "Dosen", institution: "Universitas Uji", startYear: 1990, isCurrent: true },
    { role: "Rektor", institution: "Universitas Uji", startYear: 2015, endYear: 2019 },
  ],
  training: [
    { title: "Pelatihan pertama", year: 2019 },
    { title: "Pelatihan kedua", organizer: "Lembaga", year: 2020 },
  ],
};

test("owner manages every profile group, clears lists and sees validation errors retained as rejections", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const { owner, author } = await createAccounts(payload);

    const saved = await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      user: owner,
      overrideAccess: false,
      data: initialData,
    });
    assert.ok(saved.profile);
    assert.ok(saved.contact);
    const savedProfile = saved.profile;
    const savedContact = saved.contact;
    assert.equal(savedProfile.fullName, "Dr. Uji");
    assert.deepEqual((savedProfile.expertise ?? []).map((item) => item.label), ["Kepakaran pertama", "Kepakaran kedua"]);
    assert.deepEqual((savedContact.academicLinks ?? []).map((item) => item.label), ["Scholar", "Sinta"]);
    assert.deepEqual((saved.education ?? []).map((item) => item.institution), ["Universitas A", "Universitas B"]);
    assert.deepEqual((saved.career ?? []).map((item) => item.role), ["Dosen", "Rektor"]);
    assert.deepEqual((saved.training ?? []).map((item) => item.title), ["Pelatihan pertama", "Pelatihan kedua"]);

    const publicRead = await payload.findGlobal({ slug: "profile", depth: 0, overrideAccess: false });
    assert.ok(publicRead.profile);
    assert.equal(publicRead.profile.fullName, "Dr. Uji");

    await assertForbidden(payload.updateGlobal({ slug: "profile", data: { profile: { fullName: "Penulis" } }, user: author, overrideAccess: false }));
    await assertForbidden(payload.updateGlobal({ slug: "profile", data: { profile: { fullName: "Anonim" } }, overrideAccess: false }));

    await assertValidationError(payload.updateGlobal({
      slug: "profile",
      data: { contact: { email: "ibu@example.test", academicLinks: [{ label: "Rusak", url: "javascript:alert(1)" }] } },
      user: owner,
      overrideAccess: false,
    }));
    await assertValidationError(payload.updateGlobal({
      slug: "profile",
      data: { education: [{ degree: "S1", institution: "Universitas A", endYear: 2024.5 }] },
      user: owner,
      overrideAccess: false,
    }));

    const cleared = await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      user: owner,
      overrideAccess: false,
      data: {
        profile: { ...savedProfile, photo: null, expertise: [] },
        contact: { email: null, academicLinks: [] },
        education: [],
        career: [],
        training: [],
      },
    });
    assert.ok(cleared.profile);
    assert.ok(cleared.contact);
    assert.equal(cleared.education?.length ?? 0, 0);
    assert.equal(cleared.career?.length ?? 0, 0);
    assert.equal(cleared.training?.length ?? 0, 0);
    assert.equal(cleared.profile.expertise?.length ?? 0, 0);
    assert.equal(cleared.profile.photo ?? null, null);
    assert.equal(cleared.contact.email ?? null, null);
    assert.equal(cleared.contact.academicLinks?.length ?? 0, 0);
  } finally {
    await cleanup();
  }
});

test("selecting an old image as photo keeps owner limits, allows replace/detach and protects active photo media", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    const { admin, owner } = await createAccounts(payload);

    const legacy = await payload.create({
      collection: "media",
      data: { alt: "Media lama" },
      file: file("lama.png", "image/png", png),
      user: admin,
      overrideAccess: false,
    });
    assert.ok(legacy.filename);
    const legacyFilename = legacy.filename;
    const legacyBytes = await storedBytes(dir, legacy);
    assert.ok(!legacy.purpose);

    const linked = await setProfilePhoto(payload, legacy.id, owner);
    assert.ok(linked.profile);
    assert.equal(linked.profile.photo, legacy.id);
    const storedLegacy = await payload.findByID({ collection: "media", id: legacy.id });
    assert.ok(!storedLegacy.purpose);

    await assertApiError(
      payload.update({ collection: "media", id: legacy.id, data: { alt: "Diubah" }, user: owner, overrideAccess: false }),
      403,
      /Pemilik hanya dapat mengubah foto profil/,
    );
    await assertApiError(
      payload.update({
        collection: "media",
        id: legacy.id,
        data: { alt: "Diubah" },
        file: file("ganti.png", "image/png", png),
        user: owner,
        overrideAccess: false,
      }),
      403,
      /Pemilik hanya dapat mengubah foto profil/,
    );
    await assertApiError(
      payload.update({ collection: "media", id: legacy.id, data: { purpose: "profile" }, user: owner, overrideAccess: false }),
      403,
      /Pemilik hanya dapat mengubah foto profil/,
    );
    await assertApiError(
      payload.delete({ collection: "media", id: legacy.id, user: owner, overrideAccess: false }),
      403,
      /Pemilik hanya dapat menghapus foto profil/,
    );
    const afterRejected = await payload.findByID({ collection: "media", id: legacy.id });
    assert.equal(afterRejected.alt, "Media lama");
    assert.equal(afterRejected.filename, legacyFilename);
    assert.equal(afterRejected.purpose ?? null, null);
    assert.deepEqual(await readFile(join(dir, legacyFilename)), legacyBytes);

    const detached = await setProfilePhoto(payload, null, owner);
    assert.ok(detached.profile);
    assert.equal(detached.profile.photo ?? null, null);
    assert.ok(!(await payload.findByID({ collection: "media", id: legacy.id })).purpose);
    await assertApiError(
      payload.delete({ collection: "media", id: legacy.id, user: owner, overrideAccess: false }),
      403,
      /Pemilik hanya dapat menghapus foto profil/,
    );

    const relinked = await setProfilePhoto(payload, legacy.id, owner);
    assert.ok(relinked.profile);
    assert.equal(relinked.profile.photo, legacy.id);

    await assertApiError(
      payload.update({
        collection: "media",
        id: legacy.id,
        data: { alt: "Media lama" },
        file: file("aktif.pdf", "application/pdf", pdf),
        user: admin,
        overrideAccess: false,
      }),
      400,
      /Foto profil harus berupa gambar/,
    );
    await assertApiError(
      payload.update({ collection: "media", id: legacy.id, data: { alt: "" }, user: admin, overrideAccess: false }),
      400,
      /teks alternatif/i,
    );
    const unchangedActive = await payload.findByID({ collection: "media", id: legacy.id });
    assert.equal(unchangedActive.alt, "Media lama");
    assert.equal(unchangedActive.filename, legacyFilename);
    assert.deepEqual(await readFile(join(dir, legacyFilename)), legacyBytes);
    assert.equal((await payload.findGlobal({ slug: "profile", depth: 0 })).profile?.photo, legacy.id);

    const replacedFile = await payload.update({
      collection: "media",
      id: legacy.id,
      data: { alt: "Foto aktif baru" },
      file: file("aktif-baru.png", "image/png", png),
      user: admin,
      overrideAccess: false,
    });
    assert.equal(replacedFile.alt, "Foto aktif baru");
    assert.match(replacedFile.mimeType ?? "", /^image\//);
    assert.notEqual(replacedFile.filename, legacyFilename);
    assert.ok(replacedFile.filename);
    await expectFileMissing(dir, legacyFilename);
    assert.deepEqual(await storedBytes(dir, replacedFile), png);

    const ownerPhoto = await payload.create({
      collection: "media",
      data: { alt: "Foto profil baru" },
      file: file("foto.png", "image/png", png),
      user: owner,
      overrideAccess: false,
    });
    assert.equal(ownerPhoto.alt, "Foto profil baru");
    assert.equal(ownerPhoto.purpose, "profile");
    assert.equal(ownerPhoto.mimeType, "image/png");
    const updatedOwnerPhoto = await payload.update({
      collection: "media",
      id: ownerPhoto.id,
      data: { alt: "Teks baru" },
      user: owner,
      overrideAccess: false,
    });
    assert.equal(updatedOwnerPhoto.alt, "Teks baru");
    const replacedPhoto = await setProfilePhoto(payload, ownerPhoto.id, owner);
    assert.ok(replacedPhoto.profile);
    assert.equal(replacedPhoto.profile.photo, ownerPhoto.id);

    await assertValidationError(payload.create({
      collection: "media",
      data: { alt: "" },
      file: file("tanpa-alt.png", "image/png", png),
      user: owner,
      overrideAccess: false,
    }));
    await assertApiError(
      payload.create({
        collection: "media",
        data: { alt: "Dokumen" },
        file: file("dokumen.pdf", "application/pdf", pdf),
        user: owner,
        overrideAccess: false,
      }),
      400,
      /Foto profil harus berupa gambar/,
    );

    const documentMedia = await payload.create({
      collection: "media",
      data: { alt: "Dokumen lama" },
      file: file("lama.pdf", "application/pdf", pdf),
      user: admin,
      overrideAccess: false,
    });
    await assertValidationError(setProfilePhoto(payload, documentMedia.id, owner));
  } finally {
    await cleanup();
  }
});

test("detaching and replacing keeps files until unreferenced, while shared published files stay protected", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    const { admin, owner } = await createAccounts(payload);

    const first = await payload.create({
      collection: "media",
      data: { alt: "Foto pertama" },
      file: file("pertama.png", "image/png", png),
      user: owner,
      overrideAccess: false,
    });
    const second = await payload.create({
      collection: "media",
      data: { alt: "Foto kedua" },
      file: file("kedua.png", "image/png", png),
      user: owner,
      overrideAccess: false,
    });
    assert.ok(first.filename);
    assert.ok(second.filename);
    const firstFilename = first.filename;
    const secondFilename = second.filename;
    const secondBytes = await storedBytes(dir, second);

    await setProfilePhoto(payload, first.id, owner);
    await assertApiError(
      payload.delete({ collection: "media", id: first.id, user: owner, overrideAccess: false }),
      409,
      /Media masih digunakan/,
    );
    assert.deepEqual(await storedBytes(dir, first), png);

    const replaced = await setProfilePhoto(payload, second.id, owner);
    assert.ok(replaced.profile);
    assert.equal(replaced.profile.photo, second.id);
    assert.equal((await payload.findByID({ collection: "media", id: first.id })).id, first.id);
    await payload.delete({ collection: "media", id: first.id, user: owner, overrideAccess: false });
    await expectFileMissing(dir, firstFilename);
    await assertNotFound(payload.findByID({ collection: "media", id: first.id, overrideAccess: false }));

    const post = await payload.create({
      collection: "posts",
      draft: false,
      user: admin,
      overrideAccess: false,
      data: {
        title: "Tulisan memakai foto",
        slug: "tulisan-memakai-foto",
        _status: "published",
        body: uploadBody(second.id),
      },
    });
    assert.ok(post.id);

    const detached = await setProfilePhoto(payload, null, owner);
    assert.ok(detached.profile);
    assert.equal(detached.profile.photo ?? null, null);
    await assertApiError(
      payload.delete({ collection: "media", id: second.id, user: owner, overrideAccess: false }),
      409,
      /Media masih digunakan/,
    );
    await assertApiError(
      payload.delete({ collection: "media", id: second.id, user: admin, overrideAccess: false }),
      409,
      /Media masih digunakan/,
    );
    assert.deepEqual(await storedBytes(dir, second), secondBytes);

    await payload.delete({ collection: "posts", id: post.id, user: admin, overrideAccess: false });
    await payload.delete({ collection: "media", id: second.id, user: owner, overrideAccess: false });
    await expectFileMissing(dir, secondFilename);
    await assertNotFound(payload.findByID({ collection: "media", id: second.id, overrideAccess: false }));
  } finally {
    await cleanup();
  }
});

test("draft-only and recoverable version references block file replacement and deletion", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    const { admin } = await createAccounts(payload);

    const draftMedia = await payload.create({
      collection: "media",
      data: { alt: "Media draf" },
      file: file("draf.png", "image/png", png),
      user: admin,
      overrideAccess: false,
    });
    assert.ok(draftMedia.filename);
    const draftFilename = draftMedia.filename;
    const draftBytes = await storedBytes(dir, draftMedia);

    const draftPost = await payload.create({
      collection: "posts",
      draft: true,
      user: admin,
      overrideAccess: false,
      data: {
        title: "Draf memakai media",
        slug: "draf-memakai-media",
        body: uploadBody(draftMedia.id),
      },
    });
    assert.ok(draftPost.id);

    await assertApiError(
      payload.update({
        collection: "media",
        id: draftMedia.id,
        data: { alt: "Media draf" },
        file: file("pengganti.png", "image/png", png),
        user: admin,
        overrideAccess: false,
      }),
      409,
      /Tulisan/,
    );
    await assertApiError(
      payload.update({
        collection: "media",
        id: draftMedia.id,
        data: { alt: "Media draf" },
        req: uploadEditsRequest({ widthInPixels: 50, heightInPixels: 50 }),
        user: admin,
        overrideAccess: false,
      }),
      409,
      /Tulisan/,
    );
    await assertApiError(
      payload.delete({ collection: "media", id: draftMedia.id, user: admin, overrideAccess: false }),
      409,
      /Media masih digunakan/,
    );
    const draftMediaAfter = await payload.findByID({ collection: "media", id: draftMedia.id });
    assert.equal(draftMediaAfter.filename, draftFilename);
    assert.deepEqual(await readFile(join(dir, draftFilename)), draftBytes);
    const draftView = await payload.find({
      collection: "posts",
      depth: 0,
      draft: true,
      where: { id: { equals: draftPost.id } },
      overrideAccess: true,
    });
    assert.equal(draftView.totalDocs, 1);
    assert.equal(bodyReferencesMedia(draftView.docs[0]?.body, draftMedia.id), true);

    const versionMedia = await payload.create({
      collection: "media",
      data: { alt: "Media versi lama" },
      file: file("versi.png", "image/png", png),
      user: admin,
      overrideAccess: false,
    });
    assert.ok(versionMedia.filename);
    const versionFilename = versionMedia.filename;
    const versionBytes = await storedBytes(dir, versionMedia);

    const versionPost = await payload.create({
      collection: "posts",
      draft: false,
      user: admin,
      overrideAccess: false,
      data: {
        title: "Versi lama memakai media",
        slug: "versi-lama-memakai-media",
        _status: "published",
        body: uploadBody(versionMedia.id),
      },
    });
    await payload.update({
      collection: "posts",
      id: versionPost.id,
      user: admin,
      overrideAccess: false,
      data: { _status: "published", body: textBody() },
    });
    const currentPost = await payload.findByID({ collection: "posts", id: versionPost.id, depth: 0, overrideAccess: true });
    assert.equal(bodyReferencesMedia(currentPost.body, versionMedia.id), false);
    const versions = await payload.findVersions({
      collection: "posts",
      depth: 0,
      where: { parent: { equals: versionPost.id } },
      limit: 0,
      pagination: false,
      overrideAccess: true,
    });
    assert.ok(versions.docs.some((doc) => bodyReferencesMedia(doc.version.body, versionMedia.id)));

    await assertApiError(
      payload.update({
        collection: "media",
        id: versionMedia.id,
        data: { alt: "Media versi lama" },
        file: file("versi-baru.png", "image/png", png),
        user: admin,
        overrideAccess: false,
      }),
      409,
      /Tulisan/,
    );
    await assertApiError(
      payload.update({
        collection: "media",
        id: versionMedia.id,
        data: { alt: "Media versi lama" },
        req: uploadEditsRequest({ crop: { x: 0, y: 0, width: 1, height: 1, unit: "%" } }),
        user: admin,
        overrideAccess: false,
      }),
      409,
      /Tulisan/,
    );
    await assertApiError(
      payload.delete({ collection: "media", id: versionMedia.id, user: admin, overrideAccess: false }),
      409,
      /Media masih digunakan/,
    );
    const versionMediaAfter = await payload.findByID({ collection: "media", id: versionMedia.id });
    assert.equal(versionMediaAfter.filename, versionFilename);
    assert.deepEqual(await readFile(join(dir, versionFilename)), versionBytes);
  } finally {
    await cleanup();
  }
});

test("crop, resize and focal edits without a new file cannot rewrite shared media while alt-only edits succeed", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    const { admin } = await createAccounts(payload);
    const shared = await payload.create({
      collection: "media",
      data: { alt: "Media bersama" },
      file: file("bersama-edit.png", "image/png", png),
      user: admin,
      overrideAccess: false,
    });
    assert.ok(shared.filename);
    const sharedFilename = shared.filename;
    const sharedBytes = await storedBytes(dir, shared);
    const post = await payload.create({
      collection: "posts",
      draft: false,
      user: admin,
      overrideAccess: false,
      data: {
        title: "Tulisan memakai media bersama",
        slug: "tulisan-memakai-media-bersama",
        _status: "published",
        body: uploadBody(shared.id),
      },
    });

    const edits = [
      { crop: { x: 0, y: 0, width: 1, height: 1, unit: "%" } },
      { widthInPixels: 50, heightInPixels: 50 },
      { focalPoint: { x: 25, y: 75 } },
    ];
    for (const uploadEdits of edits) {
      await assertApiError(
        payload.update({
          collection: "media",
          id: shared.id,
          data: { alt: "Media bersama" },
          req: uploadEditsRequest(uploadEdits),
          user: admin,
          overrideAccess: false,
        }),
        409,
        /Media masih digunakan oleh Tulisan/,
      );
      const stored = await payload.findByID({ collection: "media", id: shared.id });
      assert.equal(stored.alt, "Media bersama");
      assert.equal(stored.filename, sharedFilename);
      assert.deepEqual(await readFile(join(dir, sharedFilename)), sharedBytes);
      const postAfter = await payload.findByID({ collection: "posts", id: post.id, depth: 0, overrideAccess: true });
      assert.equal(bodyReferencesMedia(postAfter.body, shared.id), true);
    }

    const altOnly = await payload.update({
      collection: "media",
      id: shared.id,
      data: { alt: "Teks alternatif baru" },
      user: admin,
      overrideAccess: false,
    });
    assert.equal(altOnly.alt, "Teks alternatif baru");
    assert.equal(altOnly.filename, sharedFilename);
    assert.deepEqual(await storedBytes(dir, altOnly), sharedBytes);
    const postAfterAlt = await payload.findByID({ collection: "posts", id: post.id, depth: 0, overrideAccess: true });
    assert.equal(bodyReferencesMedia(postAfterAlt.body, shared.id), true);
  } finally {
    await cleanup();
  }
});

test("media target lookup failures stop the update instead of bypassing file protection", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    const { admin } = await createAccounts(payload);
    const shared = await payload.create({
      collection: "media",
      data: { alt: "Media bersama" },
      file: file("bersama-lookup.png", "image/png", png),
      user: admin,
      overrideAccess: false,
    });
    assert.ok(shared.filename);
    const sharedFilename = shared.filename;
    const sharedBytes = await storedBytes(dir, shared);
    const post = await payload.create({
      collection: "posts",
      draft: false,
      user: admin,
      overrideAccess: false,
      data: {
        title: "Tulisan lookup media",
        slug: "tulisan-lookup-media",
        _status: "published",
        body: uploadBody(shared.id),
      },
    });

    const originalFindByID = payload.findByID;
    payload.findByID = (async (): Promise<never> => {
      throw new Error("Target lookup failed");
    }) as typeof payload.findByID;
    try {
      await assert.rejects(
        payload.update({
          collection: "media",
          id: shared.id,
          data: { alt: "Media bersama" },
          req: uploadEditsRequest({ widthInPixels: 50, heightInPixels: 50 }),
          user: admin,
          overrideAccess: false,
        }),
        /Target lookup failed/,
      );
    } finally {
      payload.findByID = originalFindByID;
    }

    const stored = await payload.findByID({ collection: "media", id: shared.id });
    assert.equal(stored.alt, "Media bersama");
    assert.equal(stored.filename, sharedFilename);
    assert.deepEqual(await readFile(join(dir, sharedFilename)), sharedBytes);
    const postAfter = await payload.findByID({ collection: "posts", id: post.id, depth: 0, overrideAccess: true });
    assert.equal(bodyReferencesMedia(postAfter.body, shared.id), true);
  } finally {
    await cleanup();
  }
});

test("bulk media updates and deletes enforce owner and shared-file limits before touching files", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    const { admin, owner } = await createAccounts(payload);

    const shared = await payload.create({
      collection: "media",
      data: { alt: "Media bersama" },
      file: file("bersama.png", "image/png", png),
      user: admin,
      overrideAccess: false,
    });
    const free = await payload.create({
      collection: "media",
      data: { alt: "Media bebas" },
      file: file("bebas.png", "image/png", png),
      user: admin,
      overrideAccess: false,
    });
    await payload.create({
      collection: "posts",
      draft: true,
      user: admin,
      overrideAccess: false,
      data: {
        title: "Draf massal",
        slug: "draf-massal",
        body: uploadBody(shared.id),
      },
    });
    assert.ok(shared.filename);
    assert.ok(free.filename);
    const sharedFilename = shared.filename;
    const freeFilename = free.filename;
    const sharedBytes = await storedBytes(dir, shared);
    const freeBytes = await storedBytes(dir, free);
    const filesBeforeBulk = (await readdir(dir)).sort();

    await assertApiError(
      payload.update({
        collection: "media",
        where: { id: { in: [shared.id, free.id] } },
        data: { alt: "Massal" },
        file: file("massal.png", "image/png", png),
        user: admin,
        overrideAccess: false,
      }),
      409,
      /Tulisan/,
    );
    await assertApiError(
      payload.update({
        collection: "media",
        where: { id: { in: [shared.id, free.id] } },
        data: { alt: "Massal" },
        req: uploadEditsRequest({ crop: { x: 0, y: 0, width: 1, height: 1, unit: "%" } }),
        user: admin,
        overrideAccess: false,
      }),
      409,
      /Media masih digunakan oleh Tulisan/,
    );
    const sharedAfterBulk = await payload.findByID({ collection: "media", id: shared.id });
    const freeAfterBulk = await payload.findByID({ collection: "media", id: free.id });
    assert.equal(sharedAfterBulk.alt, "Media bersama");
    assert.equal(freeAfterBulk.alt, "Media bebas");
    assert.equal(sharedAfterBulk.filename, sharedFilename);
    assert.equal(freeAfterBulk.filename, freeFilename);
    assert.deepEqual(await readFile(join(dir, sharedFilename)), sharedBytes);
    assert.deepEqual(await readFile(join(dir, freeFilename)), freeBytes);
    assert.deepEqual((await readdir(dir)).sort(), filesBeforeBulk);

    const legacy = await payload.create({
      collection: "media",
      data: { alt: "Media lama pemilik" },
      file: file("lama-pemilik.png", "image/png", png),
      user: admin,
      overrideAccess: false,
    });
    const profileMedia = await payload.create({
      collection: "media",
      data: { alt: "Foto pemilik" },
      file: file("pemilik.png", "image/png", png),
      user: owner,
      overrideAccess: false,
    });
    assert.ok(legacy.filename);
    assert.ok(profileMedia.filename);
    const legacyFilename = legacy.filename;
    const profileFilename = profileMedia.filename;
    const legacyBytes = await storedBytes(dir, legacy);
    const profileBytes = await storedBytes(dir, profileMedia);

    await assertApiError(
      payload.update({
        collection: "media",
        where: { id: { in: [legacy.id, profileMedia.id] } },
        data: { alt: "Diubah massal" },
        user: owner,
        overrideAccess: false,
      }),
      403,
      /Pemilik hanya dapat mengubah foto profil/,
    );
    assert.equal((await payload.findByID({ collection: "media", id: legacy.id })).alt, "Media lama pemilik");
    assert.equal((await payload.findByID({ collection: "media", id: profileMedia.id })).alt, "Foto pemilik");

    await assertApiError(
      payload.delete({
        collection: "media",
        where: { id: { in: [legacy.id, profileMedia.id] } },
        user: owner,
        overrideAccess: false,
      }),
      403,
      /Pemilik hanya dapat menghapus foto profil/,
    );
    assert.equal((await payload.findByID({ collection: "media", id: legacy.id })).filename, legacyFilename);
    assert.equal((await payload.findByID({ collection: "media", id: profileMedia.id })).filename, profileFilename);
    assert.deepEqual(await readFile(join(dir, legacyFilename)), legacyBytes);
    assert.deepEqual(await readFile(join(dir, profileFilename)), profileBytes);

    await assertApiError(
      payload.delete({
        collection: "media",
        where: { id: { in: [shared.id, free.id] } },
        user: admin,
        overrideAccess: false,
      }),
      409,
      /Media masih digunakan/,
    );
    assert.equal((await payload.findByID({ collection: "media", id: shared.id })).filename, sharedFilename);
    assert.equal((await payload.findByID({ collection: "media", id: free.id })).filename, freeFilename);
    assert.deepEqual(await readFile(join(dir, sharedFilename)), sharedBytes);
    assert.deepEqual(await readFile(join(dir, freeFilename)), freeBytes);
  } finally {
    await cleanup();
  }
});

type AdminFieldShape = {
  name?: string;
  label?: unknown;
  type?: string;
  maxRows?: number;
  admin?: {
    description?: unknown;
    components?: { RowLabel?: unknown; afterInput?: unknown };
  };
  fields?: AdminFieldShape[];
  tabs?: Array<{ label?: string; fields: AdminFieldShape[] }>;
};

const stringDescription = (description: unknown): string => {
  assert.equal(typeof description, "string");
  return description as string;
};

const profileFieldTree = Profile.fields as unknown as AdminFieldShape[];
const profileTabFields = profileFieldTree[0].tabs ?? [];
const flattenProfileFields = (fields: AdminFieldShape[]): AdminFieldShape[] =>
  fields.flatMap((field) => [field, ...flattenProfileFields(field.fields ?? [])]);
const allProfileFields = flattenProfileFields(profileTabFields.flatMap((tab) => tab.fields));
const profileField = (name: string) => allProfileFields.find((field) => field.name === name);

test("profile admin configuration keeps six tabs, meaningful row labels, emptyable lists and photo guidance", () => {
  assert.deepEqual(profileTabFields.map((tab) => tab.label), ["Identitas", "Kontak", "Pendidikan", "Karier", "Pelatihan", "Karya pilihan"]);
  const profileAdminDescription = stringDescription(Profile.admin?.description);
  assert.equal(profileAdminDescription.includes("CMS"), false);

  const profileGroupDescription = stringDescription(profileField("profile")?.admin?.description);
  assert.ok(profileGroupDescription.includes("dikosongkan") || profileGroupDescription.includes("tidak ditampilkan"));
  const contactGroupDescription = stringDescription(profileField("contact")?.admin?.description);
  assert.ok(contactGroupDescription.includes("Kosongkan"));
  assert.ok(contactGroupDescription.includes("hapus baris"));
  assert.ok(contactGroupDescription.includes("Beranda"));
  assert.ok(stringDescription(profileField("email")?.admin?.description).includes("Kosongkan"));

  const expertiseDescription = stringDescription(profileField("expertise")?.admin?.description);
  assert.ok(expertiseDescription.includes("Beranda"));
  assert.equal(expertiseDescription.includes("Profil"), false);
  const academicLinksDescription = stringDescription(profileField("academicLinks")?.admin?.description);
  assert.ok(academicLinksDescription.includes("hapus baris"));
  const advisorsDescription = stringDescription(profileField("advisors")?.admin?.description);
  assert.ok(advisorsDescription.includes("Enter"));
  assert.ok(advisorsDescription.includes("Tab"));
  assert.match(advisorsDescription, /koma/i);

  for (const name of ["expertise", "academicLinks", "education", "career", "training"]) {
    const field = profileField(name);
    assert.ok(stringDescription(field?.admin?.description).includes("urutan"), `${name} should explain ordering`);
    assert.ok(String(field?.admin?.components?.RowLabel).includes("form-helpers#FieldRowLabel"), `${name} should use meaningful row labels`);
  }

  const photo = profileField("photo");
  const photoDescription = stringDescription(photo?.admin?.description);
  assert.ok(photoDescription.includes("tidak menghapus"));
  assert.ok(photoDescription.toLowerCase().includes("teks alternatif"));
  assert.match(photoDescription, /ikon ×/);
  assert.match(photoDescription, /ikon pensil/i);
  assert.ok(photoDescription.includes("Tujuan Foto profil"));
  assert.ok(photoDescription.includes("Administrator"));
  assert.ok(String(photo?.admin?.components?.afterInput).includes("form-helpers#MediaManagementLink"));

  const featured = profileField("featuredWorks");
  assert.equal(featured?.maxRows, 3);
  const featuredDescription = stringDescription(featured?.admin?.description);
  assert.ok(featuredDescription.includes("tiga"));
  assert.ok(featuredDescription.includes("tetap tersimpan"));
});

test("profile lists can be refilled after clearing and featured works can be emptied or reordered", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const { owner } = await createAccounts(payload);
    const works: DataFromCollectionSlug<"works">[] = [];
    for (const title of ["Pilihan satu", "Pilihan dua"]) {
      works.push(await payload.create({
        collection: "works",
        data: { kind: "book", title },
        user: owner,
        overrideAccess: false,
      }));
    }
    const readIds = (profile: { featuredWorks?: Array<number | { id: number }> | null }) =>
      (profile.featuredWorks ?? []).map((item) => (typeof item === "object" && item !== null ? item.id : item));

    await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      user: owner,
      overrideAccess: false,
      data: {
        ...initialData,
        profile: { ...initialData.profile, expertise: [], photo: null },
        contact: { email: null, academicLinks: [] },
        education: [],
        career: [],
        training: [],
        featuredWorks: [works[0].id, works[1].id],
      },
    });
    const cleared = await payload.findGlobal({ slug: "profile", depth: 0 });
    assert.equal(cleared.education?.length ?? 0, 0);
    assert.equal(cleared.career?.length ?? 0, 0);
    assert.equal(cleared.training?.length ?? 0, 0);
    assert.equal(cleared.profile?.expertise?.length ?? 0, 0);
    assert.deepEqual(readIds(cleared), [works[0].id, works[1].id]);

    const refilled = await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      user: owner,
      overrideAccess: false,
      data: {
        profile: {
          ...cleared.profile,
          fullName: "Dr. Isi Ulang",
          expertise: [{ label: "Bidang baru" }],
        },
        contact: { email: "isi@example.test", academicLinks: [{ label: "Profil", url: "https://example.test/profil" }] },
        education: [{ degree: "S3", institution: "Universitas C" }],
        career: [{ role: "Guru", institution: "Sekolah Latihan" }],
        training: [{ title: "Pelatihan baru", year: 2021 }],
      },
    });
    assert.deepEqual((refilled.profile?.expertise ?? []).map((item) => item.label), ["Bidang baru"]);
    assert.equal(refilled.contact?.email, "isi@example.test");
    assert.deepEqual((refilled.contact?.academicLinks ?? []).map((item) => item.label), ["Profil"]);
    assert.deepEqual((refilled.education ?? []).map((item) => item.institution), ["Universitas C"]);
    assert.deepEqual((refilled.career ?? []).map((item) => item.role), ["Guru"]);
    assert.deepEqual((refilled.training ?? []).map((item) => item.title), ["Pelatihan baru"]);

    const reordered = await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      user: owner,
      overrideAccess: false,
      data: { featuredWorks: [works[1].id, works[0].id] },
    });
    assert.deepEqual(readIds(reordered), [works[1].id, works[0].id]);

    const emptied = await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      user: owner,
      overrideAccess: false,
      data: { featuredWorks: [] },
    });
    assert.deepEqual(readIds(emptied), []);
    const publicRead = await payload.findGlobal({ slug: "profile", depth: 0, overrideAccess: false });
    assert.deepEqual(readIds(publicRead), []);
  } finally {
    await cleanup();
  }
});
