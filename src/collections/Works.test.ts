import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import {
  BasePayload,
  buildConfig,
  type CollectionConfig,
  type DataFromCollectionSlug,
  type Field,
  type Payload,
  type RequiredDataFromCollectionSlug,
} from "payload";
import { Media } from "./Media";
import { Posts } from "./Posts";
import { Users } from "./Users";
import { Works } from "./Works";
import { Profile } from "../globals/Profile";
import { withForcedSchemaPush } from "../lib/test-schema-push";

type Work = DataFromCollectionSlug<"works">;
type WorkCreateData = RequiredDataFromCollectionSlug<"works">;

// Negative cases intentionally bypass field types to exercise server-side validation.
const invalidWork = (data: Record<string, unknown>) => data as unknown as WorkCreateData;

const assertForbidden = (promise: Promise<unknown>) => assert.rejects(promise, (error: unknown) => {
  const candidate = error as { name?: string; status?: number };
  assert.equal(candidate.name, "Forbidden");
  assert.equal(candidate.status, 403);
  return true;
});

const assertValidationError = (promise: Promise<unknown>, message?: RegExp) => assert.rejects(promise, (error: unknown) => {
  const candidate = error as { name?: string; status?: number; data?: unknown };
  assert.equal(candidate.name, "ValidationError");
  assert.equal(candidate.status, 400);
  if (message) assert.match(JSON.stringify(candidate.data ?? {}), message);
  return true;
});

const assertApiError = (promise: Promise<unknown>, status: number, message?: RegExp) => assert.rejects(promise, (error: unknown) => {
  const candidate = error as { name?: string; status?: number; message?: string };
  assert.equal(candidate.name, "APIError");
  assert.equal(candidate.status, status);
  if (message) assert.match(candidate.message ?? "", message);
  return true;
});

const stringDescription = (description: unknown): string => {
  assert.equal(typeof description, "string");
  return description as string;
};

async function setupPayload() {
  const dir = await mkdtemp(join(tmpdir(), "noveltis-works-test-"));
  // Keep media tests outside the project directory even though this suite never uploads files.
  const TestMedia = {
    ...Media,
    upload: { disableLocalStorage: true, staticDir: dir },
  } satisfies CollectionConfig;
  const payload = new BasePayload();
  try {
    await withForcedSchemaPush(() => payload.init({
      config: buildConfig({
        secret: "local-works-test",
        db: sqliteAdapter({ client: { url: ":memory:" } }),
        editor: lexicalEditor(),
        collections: [Users, TestMedia, Posts, Works],
        globals: [Profile],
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

const completeWorks: WorkCreateData[] = [
  {
    kind: "research",
    title: "Penelitian uji",
    cvYear: 2024,
    publicationYear: 2025,
    publicationDate: "2024-05-03",
    venue: "Jurnal Uji",
    volume: "12",
    pages: "365–382",
    doi: "10.0000/uji",
    url: "https://example.test/penelitian",
  },
  {
    kind: "publication",
    title: "Publikasi mandiri uji",
    publicationYear: 2024,
    venue: "Jurnal Mandiri",
    url: "https://example.test/publikasi",
  },
  {
    kind: "book",
    title: "Buku uji",
    authors: "Novelti",
    publisher: "Penerbit Uji",
    city: "Padang",
    isbn: "978-000-00-0000-0",
    cvYear: 2023,
    publicationYear: 2022,
  },
  {
    kind: "copyright",
    title: "Hak cipta uji",
    registrationNumber: "EC00000000000",
    registrationDate: "2018-10-24",
    documentType: "Surat Pencatatan Ciptaan",
  },
  {
    kind: "award",
    title: "Penghargaan uji",
    giver: "Lembaga Uji",
    year: 2024,
    description: "Keterangan penghargaan",
  },
];

test("owner manages all five work kinds, keeps book years separate, and public reads see them immediately", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const { owner } = await createAccounts(payload);

    const created: Work[] = [];
    for (const work of completeWorks) {
      const saved = await payload.create({
        collection: "works",
        data: work,
        user: owner,
        overrideAccess: false,
      });
      assert.equal(saved.kind, work.kind);
      assert.equal(saved.title, work.title);
      assert.ok(saved.publicId);
      created.push(saved);
    }

    const storedBook = await payload.findByID({ collection: "works", id: created[2].id, depth: 0, overrideAccess: false });
    assert.equal(storedBook.cvYear, 2023);
    assert.equal(storedBook.publicationYear, 2022);
    assert.notEqual(storedBook.cvYear, storedBook.publicationYear);

    const publicWorks = await payload.find({ collection: "works", overrideAccess: false, depth: 0 });
    assert.equal(publicWorks.totalDocs, 5);
    assert.deepEqual(new Set(publicWorks.docs.map((doc) => doc.kind)), new Set(["research", "publication", "book", "copyright", "award"]));
  } finally {
    await cleanup();
  }
});

test("public IDs stay stable across edits, reject duplicates, and distinct titles get unique IDs", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const { owner } = await createAccounts(payload);
    const original = await payload.create({
      collection: "works",
      data: { kind: "research", title: "Judul sama" },
      user: owner,
      overrideAccess: false,
    });
    const originalPublicId = original.publicId;
    assert.ok(originalPublicId);
    const second = await payload.create({
      collection: "works",
      data: { kind: "research", title: "Judul sama" },
      user: owner,
      overrideAccess: false,
    });
    assert.ok(second.publicId);
    assert.notEqual(second.publicId, originalPublicId);

    const edited = await payload.update({
      collection: "works",
      id: original.id,
      data: { title: "Judul berubah" },
      user: owner,
      overrideAccess: false,
    });
    assert.equal(edited.publicId, originalPublicId);
    assert.equal(edited.title, "Judul berubah");

    await assertApiError(payload.update({
      collection: "works",
      id: original.id,
      data: { publicId: "id-baru" },
      user: owner,
      overrideAccess: false,
    }), 400, /ID publik tidak dapat diubah/);
    await assertValidationError(payload.create({
      collection: "works",
      data: { kind: "research", title: "Duplikat", publicId: originalPublicId },
      user: owner,
      overrideAccess: false,
    }));
  } finally {
    await cleanup();
  }
});

test("validation rejects missing titles, non-four-digit years and unsafe URLs without losing stored input", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const { owner } = await createAccounts(payload);

    await assertValidationError(payload.create({ collection: "works", data: { kind: "research", title: "   " }, user: owner, overrideAccess: false }));
    await assertValidationError(payload.create({ collection: "works", data: invalidWork({ kind: "research" }), user: owner, overrideAccess: false }));
    await assertValidationError(payload.create({ collection: "works", data: { kind: "research", title: "Tahun salah", cvYear: 24 }, user: owner, overrideAccess: false }));
    await assertValidationError(payload.create({ collection: "works", data: { kind: "book", title: "Tahun salah", publicationYear: 2024.5 }, user: owner, overrideAccess: false }));
    await assertValidationError(payload.create({ collection: "works", data: { kind: "award", title: "Tahun salah", year: 999 }, user: owner, overrideAccess: false }));
    await assertValidationError(payload.create({ collection: "works", data: { kind: "research", title: "URL salah", url: "javascript:alert(1)" }, user: owner, overrideAccess: false }));
    await assertValidationError(payload.create({ collection: "works", data: { kind: "research", title: "URL salah", url: "ftp://example.test/file" }, user: owner, overrideAccess: false }));
    await assertValidationError(payload.create({ collection: "works", data: invalidWork({ kind: "unknown", title: "Jenis salah" }), user: owner, overrideAccess: false }));

    const valid = await payload.create({
      collection: "works",
      data: { kind: "research", title: "Karya valid", cvYear: null, publicationYear: null, url: "https://example.test/valid" },
      user: owner,
      overrideAccess: false,
    });
    await assertValidationError(payload.update({
      collection: "works",
      id: valid.id,
      data: { title: "", url: "bukan-url" },
      user: owner,
      overrideAccess: false,
    }));
    const unchanged = await payload.findByID({ collection: "works", id: valid.id, overrideAccess: false });
    assert.equal(unchanged.title, "Karya valid");
    assert.equal(unchanged.url, "https://example.test/valid");
  } finally {
    await cleanup();
  }
});

test("featured works stay ordered, enforce three entries, reject duplicates and broken references, and clear when a work is deleted", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const { admin, owner, author } = await createAccounts(payload);

    const works: Work[] = [];
    for (const title of ["Satu", "Dua", "Tiga", "Empat"]) {
      works.push(await payload.create({
        collection: "works",
        data: { kind: "research", title },
        user: owner,
        overrideAccess: false,
      }));
    }

    const savedProfile = await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      user: owner,
      overrideAccess: false,
      data: { featuredWorks: [works[2].id, works[0].id, works[1].id] },
    });
    const readIds = (profile: { featuredWorks?: Array<number | { id: number }> | null }) =>
      (profile.featuredWorks ?? []).map((item) => (typeof item === "object" && item !== null ? item.id : item));
    assert.deepEqual(readIds(savedProfile), [works[2].id, works[0].id, works[1].id]);

    await assertValidationError(payload.updateGlobal({
      slug: "profile",
      data: { featuredWorks: [works[0].id, works[0].id] },
      user: owner,
      overrideAccess: false,
    }));
    await assertValidationError(payload.updateGlobal({
      slug: "profile",
      data: { featuredWorks: [999999] },
      user: owner,
      overrideAccess: false,
    }));
    await assertValidationError(payload.updateGlobal({
      slug: "profile",
      data: { featuredWorks: [works[0].id, works[1].id, works[2].id, works[3].id] },
      user: owner,
      overrideAccess: false,
    }), /Pilih paling banyak tiga karya/);
    const profileAfterRejected = await payload.findGlobal({ slug: "profile", depth: 0, user: owner, overrideAccess: false });
    assert.deepEqual(readIds(profileAfterRejected), [works[2].id, works[0].id, works[1].id]);

    await payload.delete({ collection: "works", id: works[0].id, user: owner, overrideAccess: false });
    const profileAfterDelete = await payload.findGlobal({ slug: "profile", depth: 0 });
    assert.deepEqual(readIds(profileAfterDelete), [works[2].id, works[1].id]);

    await assertForbidden(payload.create({ collection: "works", data: { kind: "research", title: "Ditolak" }, user: author, overrideAccess: false }));
    await assertForbidden(payload.update({ collection: "works", id: works[1].id, data: { title: "Ditolak" }, user: author, overrideAccess: false }));
    await assertForbidden(payload.delete({ collection: "works", id: works[1].id, user: author, overrideAccess: false }));
    await assertForbidden(payload.update({ collection: "works", id: works[1].id, data: { title: "Ditolak" }, overrideAccess: false }));
    assert.equal((await payload.findByID({ collection: "works", id: works[1].id, overrideAccess: false })).title, "Dua");

    const adminCreated = await payload.create({
      collection: "works",
      data: { kind: "award", title: "Penghargaan admin" },
      user: admin,
      overrideAccess: false,
    });
    assert.ok(adminCreated.id);
  } finally {
    await cleanup();
  }
});

const flattenWorkFields = (fields: Field[]): Field[] =>
  fields.flatMap((field) => {
    const nested = "fields" in field && Array.isArray(field.fields) ? field.fields as Field[] : [];
    return nested.length > 0 ? [field, ...flattenWorkFields(nested)] : [field];
  });

test("minimal book creation keeps public links stable after rename and preserves hidden fields across kind changes", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const { owner } = await createAccounts(payload);
    const book = await payload.create({
      collection: "works",
      data: { kind: "book", title: "Buku Latihan" },
      user: owner,
      overrideAccess: false,
    });
    assert.ok(book.publicId);
    assert.equal(book.kind, "book");
    assert.equal(book.authors ?? null, null);
    assert.equal(book.publisher ?? null, null);
    assert.equal(book.city ?? null, null);
    assert.equal(book.isbn ?? null, null);

    const readByPublicId = (publicId: string) => payload.find({
      collection: "works",
      where: { publicId: { equals: publicId } },
      depth: 0,
      overrideAccess: false,
    });
    const oldPublicId = book.publicId as string;
    assert.equal((await readByPublicId(oldPublicId)).docs[0]?.id, book.id);

    const renamed = await payload.update({
      collection: "works",
      id: book.id,
      data: { title: "Buku Latihan Baru" },
      user: owner,
      overrideAccess: false,
    });
    assert.equal(renamed.publicId, oldPublicId);
    const oldLink = await readByPublicId(oldPublicId);
    assert.equal(oldLink.totalDocs, 1);
    assert.equal(oldLink.docs[0]?.id, book.id);
    assert.equal(oldLink.docs[0]?.title, "Buku Latihan Baru");

    const publicationDate = "2024-02-03T00:00:00.000Z";
    const research = await payload.create({
      collection: "works",
      data: {
        kind: "research",
        title: "Penelitian tersimpan",
        venue: "Jurnal Latihan",
        series: "Seri Latihan",
        volume: "7",
        issue: "2",
        pages: "10–20",
        issn: "1234-5678",
        electronicIssn: "8765-4321",
        printIssn: "1111-2222",
        isbn: "978-000-00-0000-0",
        publisher: "Penerbit Latihan",
        publicationDate,
        doi: "10.0000/latihan",
        cvYear: 2023,
        publicationYear: 2024,
      },
      user: owner,
      overrideAccess: false,
    });
    assert.equal(research.publicationDate, publicationDate);
    const changedKind = await payload.update({
      collection: "works",
      id: research.id,
      data: { kind: "book" },
      user: owner,
      overrideAccess: false,
    });
    assert.equal(changedKind.kind, "book");
    assert.equal(changedKind.venue, "Jurnal Latihan");
    assert.equal(changedKind.series, "Seri Latihan");
    assert.equal(changedKind.volume, "7");
    assert.equal(changedKind.issue, "2");
    assert.equal(changedKind.pages, "10–20");
    assert.equal(changedKind.issn, "1234-5678");
    assert.equal(changedKind.electronicIssn, "8765-4321");
    assert.equal(changedKind.printIssn, "1111-2222");
    assert.equal(changedKind.isbn, "978-000-00-0000-0");
    assert.equal(changedKind.publisher, "Penerbit Latihan");
    assert.equal(changedKind.publicationDate, publicationDate);
    assert.equal(changedKind.doi, "10.0000/latihan");
    assert.equal(changedKind.cvYear, 2023);
    assert.equal(changedKind.publicationYear, 2024);

    const changedToAward = await payload.update({
      collection: "works",
      id: research.id,
      data: { kind: "award" },
      user: owner,
      overrideAccess: false,
    });
    assert.equal(changedToAward.kind, "award");
    assert.equal(changedToAward.venue, "Jurnal Latihan");
    assert.equal(changedToAward.publicationDate, publicationDate);
    assert.equal(changedToAward.doi, "10.0000/latihan");
  } finally {
    await cleanup();
  }
});

test("works admin configuration keeps kind and title first, exposes public ID only through the admin-only field component, and scopes fields by kind", () => {
  const fields = flattenWorkFields(Works.fields);
  const byName = (name: string) => fields.find((field) => "name" in field && field.name === name) as
    | (Field & { admin?: Record<string, unknown>; validate?: unknown; options?: Array<string | { value?: string }> })
    | undefined;
  const condition = (name: string) => {
    const admin = byName(name)?.admin as { condition?: (data: unknown, siblingData: unknown) => boolean } | undefined;
    assert.equal(typeof admin?.condition, "function", `${name} should have an admin condition`);
    return admin!.condition!;
  };

  assert.deepEqual(Works.fields.slice(0, 3).map((field) => ("name" in field ? field.name : null)), ["kind", "title", "publicId"]);
  assert.equal(Works.admin?.defaultColumns?.slice(0, 2).join(","), "title,kind");
  assert.ok(Works.admin?.listSearchableFields?.includes("title"));

  const publicIdField = byName("publicId");
  assert.ok(publicIdField);
  assert.equal(publicIdField?.type, "text");
  assert.ok(String((publicIdField?.admin?.components as { Field?: unknown } | undefined)?.Field).includes("form-helpers#AdminOnlyTextField"));
  assert.equal(typeof publicIdField?.validate, "function");
  const kindOptions = byName("kind")?.options;
  assert.ok(kindOptions);
  assert.deepEqual(
    kindOptions.map((option) => (typeof option === "string" ? option : option.value)),
    ["research", "publication", "book", "copyright", "award"],
  );

  const cvYear = byName("cvYear");
  const publicationYear = byName("publicationYear");
  assert.equal(cvYear && "label" in cvYear ? cvYear.label : null, "Tahun kegiatan");
  assert.equal(publicationYear && "label" in publicationYear ? publicationYear.label : null, "Tahun terbit");
  const cvDescription = stringDescription((cvYear?.admin as { description?: unknown } | undefined)?.description);
  const publicationDescription = stringDescription((publicationYear?.admin as { description?: unknown } | undefined)?.description);
  assert.notEqual(cvDescription, publicationDescription);

  const isKind = (name: string, kind: string) => condition(name)({}, { kind });
  assert.equal(isKind("authors", "book"), true);
  assert.equal(isKind("authors", "research"), false);
  assert.equal(isKind("venue", "research"), true);
  assert.equal(isKind("venue", "publication"), true);
  assert.equal(isKind("venue", "book"), false);
  assert.equal(isKind("series", "book"), false);
  assert.equal(isKind("registrationNumber", "copyright"), true);
  assert.equal(isKind("registrationNumber", "award"), false);
  assert.equal(isKind("giver", "award"), true);
  assert.equal(isKind("giver", "copyright"), false);
  assert.equal(isKind("publicationYear", "book"), true);
  assert.equal(isKind("publicationYear", "copyright"), false);
  assert.equal(isKind("cvYear", "award"), false);

  const details = fields.find((field) => "label" in field && field.label === "Rincian terbitan") as
    | (Field & { admin?: { initCollapsed?: boolean } })
    | undefined;
  assert.equal(details?.admin?.initCollapsed, true);
  const worksDescription = stringDescription(Works.admin?.description);
  assert.equal(worksDescription.includes("CMS"), false);
});
