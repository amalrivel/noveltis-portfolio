import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { BasePayload, buildConfig, type CollectionConfig } from "payload";
import { Media } from "../collections/Media";
import { Posts } from "../collections/Posts";
import { Users } from "../collections/Users";
import { Works } from "../collections/Works";
import { Profile } from "../globals/Profile";
import type { PortfolioData } from "../types/portfolio";
import { getValidatedPortfolio } from "./academic-works";
import { readPortfolio } from "./portfolio";
import {
  PORTFOLIO_IMPORT_MARKER_KEY,
  importPortfolio,
  validatePortfolioSource,
} from "./portfolio-import";
import { withForcedSchemaPush } from "./test-schema-push";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

const file = (name: string, mimetype: string, data: Buffer) => ({
  data,
  mimetype,
  name,
  size: data.length,
});

// pushDevSchema caches the last schema in-process; force a push while a new temporary database inits.
async function setupPayload(options: { root?: string; push?: boolean } = {}) {
  const root = options.root ?? await mkdtemp(join(tmpdir(), "noveltis-import-test-"));
  const dir = join(root, "media");
  const dbPath = join(root, "test.db");
  await mkdir(dir, { recursive: true });
  const TestMedia = {
    ...Media,
    upload: { staticDir: dir },
  } satisfies CollectionConfig;
  const payload = new BasePayload();
  const push = options.push ?? true;
  try {
    const init = () => payload.init({
      config: buildConfig({
        secret: "local-import-test",
        // File-backed SQLite with real transactions, so commit/rollback and reopening can be tested.
        db: sqliteAdapter({
          push,
          client: { url: pathToFileURL(dbPath).href },
          transactionOptions: { behavior: "immediate" },
        }),
        editor: lexicalEditor(),
        collections: [Users, TestMedia, Posts, Works],
        globals: [Profile],
        typescript: { autoGenerate: false },
      }),
    });
    if (push) await withForcedSchemaPush(init);
    else await init();
    return {
      payload,
      dir,
      dbPath,
      root,
      cleanup: async () => {
        try {
          await payload.destroy();
        } finally {
          if (!options.root) await rm(root, { recursive: true, force: true });
        }
      },
    };
  } catch (error) {
    try {
      await payload.destroy();
    } catch {
      // Preserve the setup error while still cleaning up the temporary directory.
    } finally {
      if (!options.root) await rm(root, { recursive: true, force: true }).catch(() => {});
    }
    throw error;
  }
}

const source = (): PortfolioData => structuredClone(getValidatedPortfolio());

/**
 * Normalizes the only expected differences between the JSON source and CMS reads:
 * media URLs are served by Payload and blank photo alt falls back to the profile name.
 */
const normalize = (data: PortfolioData): PortfolioData => {
  const copy = structuredClone(data);
  copy.awards = copy.awards ?? [];
  if (copy.profile.photo) {
    const photo = copy.profile.photo;
    const filename = photo.src.split("/").pop() ?? photo.src;
    copy.profile.photo = {
      ...photo,
      src: filename,
      alt: photo.alt.trim() || copy.profile.fullName.trim(),
    };
  }
  return copy;
};

test("validates featuredWorkIds as a string array", async () => {
  const original = source();
  assert.deepEqual(original.featuredWorkIds, [
    "book-inovasi-pembelajaran-menulis",
    "research-16",
    "book-menulis-teks-eksposisi",
  ]);
  await assert.doesNotReject(() => validatePortfolioSource(original));

  const oneId = source();
  const featuredId = oneId.featuredWorkIds[0];
  assert.ok(featuredId);
  oneId.featuredWorkIds = [featuredId];
  await assert.doesNotReject(() => validatePortfolioSource(oneId));

  const empty = source();
  empty.featuredWorkIds = [];
  await assert.doesNotReject(() => validatePortfolioSource(empty));

  const reject = async (value: unknown, pattern: RegExp) => {
    const invalid = source();
    (invalid as unknown as { featuredWorkIds: unknown }).featuredWorkIds = value;
    await assert.rejects(() => validatePortfolioSource(invalid), pattern);
  };

  await reject(
    "book-inovasi-pembelajaran-menulis",
    /Invalid featuredWorkIds: expected an array\./,
  );
  for (const entry of [{ id: "book-inovasi-pembelajaran-menulis" }, 16, null, ""]) {
    await reject([entry], /Missing required featuredWorkIds entry\./);
  }
  await reject(
    [" book-inovasi-pembelajaran-menulis "],
    /Invalid featuredWorkIds entry: surrounding whitespace is not allowed\./,
  );
});

test("validates the complete source before writing anything", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    await assert.doesNotReject(() => validatePortfolioSource(source()));

    const missingReference = source();
    missingReference.featuredWorkIds = ["missing-work"];
    await assert.rejects(() => validatePortfolioSource(missingReference), /does not match any work entry/);
    await assert.rejects(() => importPortfolio(payload, missingReference), /does not match any work entry/);

    const unsafeLink = source();
    unsafeLink.contact.academicLinks = [{ label: "Rusak", url: "javascript:alert(1)" }];
    await assert.rejects(() => importPortfolio(payload, unsafeLink), /academic link URL/i);

    const badYear = source();
    const book = badYear.books[0];
    assert.ok(book);
    book.publicationYear = 24;
    await assert.rejects(() => importPortfolio(payload, badYear), /publicationYear.*four-digit year/i);

    const missingPhoto = source();
    const photoToBreak = missingPhoto.profile.photo;
    assert.ok(photoToBreak);
    photoToBreak.src = "/missing-photo.webp";
    await assert.rejects(() => importPortfolio(payload, missingPhoto), /profile photo source not found/i);

    const badPublicationDate = source();
    const datedResearch = badPublicationDate.research[0];
    assert.ok(datedResearch);
    datedResearch.publicationDate = "2024-02-30";
    await assert.rejects(
      () => importPortfolio(payload, badPublicationDate),
      /publicationDate.*YYYY-MM-DD/,
    );

    const badRegistrationDate = source();
    const datedCopyright = badRegistrationDate.copyrights[0];
    assert.ok(datedCopyright);
    datedCopyright.registrationDate = "2018-02-30";
    await assert.rejects(
      () => importPortfolio(payload, badRegistrationDate),
      /registrationDate.*YYYY-MM-DD/,
    );

    const badRankDate = source();
    badRankDate.profile.rankEffectiveDate = "2011-04-31";
    await assert.rejects(
      () => importPortfolio(payload, badRankDate),
      /rankEffectiveDate.*YYYY-MM-DD/,
    );

    const badEmail = source();
    badEmail.contact.email = "bukan-email";
    await assert.rejects(
      () => importPortfolio(payload, badEmail),
      /contact\.email.*valid email/,
    );

    const tooManyFeatured = source();
    tooManyFeatured.featuredWorkIds = tooManyFeatured.research.slice(0, 4).map((entry) => entry.id);
    await assert.rejects(
      () => importPortfolio(payload, tooManyFeatured),
      /at most three featured works/,
    );

    const invalidShapes = [
      { mutate: (d: PortfolioData) => { (d as unknown as { featuredWorkIds: unknown }).featuredWorkIds = ""; }, pattern: /featuredWorkIds.*array/i },
      { mutate: (d: PortfolioData) => { (d as unknown as { profile: { expertise: unknown } }).profile.expertise = ""; }, pattern: /profile\.expertise.*array/i },
      { mutate: (d: PortfolioData) => { (d as unknown as { contact: { academicLinks: unknown } }).contact.academicLinks = ""; }, pattern: /contact\.academicLinks.*array/i },
      { mutate: (d: PortfolioData) => { (d as unknown as { education: unknown }).education = {}; }, pattern: /education.*array/i },
    ];
    for (const { mutate, pattern } of invalidShapes) {
      const invalid = source();
      mutate(invalid);
      await assert.rejects(() => validatePortfolioSource(invalid), pattern);
      await assert.rejects(() => importPortfolio(payload, invalid), pattern);
    }

    const blankWorkId = source();
    const blankResearch = blankWorkId.research[0];
    assert.ok(blankResearch);
    blankResearch.id = "   ";
    await assert.rejects(() => importPortfolio(payload, blankWorkId), /research id/i);

    const paddedFeaturedId = source();
    const featuredWorkId = paddedFeaturedId.featuredWorkIds[0];
    assert.ok(featuredWorkId);
    paddedFeaturedId.featuredWorkIds[0] = ` ${featuredWorkId} `;
    await assert.rejects(() => importPortfolio(payload, paddedFeaturedId), /featuredWorkIds.*whitespace/i);

    assert.equal((await payload.find({ collection: "works", overrideAccess: true })).totalDocs, 0);
    assert.equal((await payload.find({ collection: "media", overrideAccess: true })).totalDocs, 0);
    assert.deepEqual(await readdir(dir), []);
    assert.equal(await payload.kv.has(PORTFOLIO_IMPORT_MARKER_KEY), false);
  } finally {
    await cleanup();
  }
});

test("imports the full portfolio once and round-trips through readPortfolio", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    const data = source();
    assert.equal(await importPortfolio(payload, data), "imported");

    const read = await readPortfolio(payload);
    assert.deepEqual(normalize(read), normalize(data));
    assert.equal(read.education.length, 6);
    assert.equal(read.career.length, 10);
    assert.equal(read.training.length, 2);
    assert.equal(read.research.length, 18);
    assert.equal(read.books.length, 2);
    assert.equal(read.copyrights.length, 3);
    assert.deepEqual(read.featuredWorkIds, data.featuredWorkIds);

    assert.deepEqual(read.research.map((entry) => entry.id), data.research.map((entry) => entry.id));
    assert.deepEqual(read.books.map((entry) => entry.id), data.books.map((entry) => entry.id));
    assert.deepEqual(read.copyrights.map((entry) => entry.id), data.copyrights.map((entry) => entry.id));
    assert.deepEqual(read.education.map((entry) => entry.id), data.education.map((entry) => entry.id));
    assert.deepEqual(read.career.map((entry) => entry.id), data.career.map((entry) => entry.id));
    assert.deepEqual(read.training.map((entry) => entry.id), data.training.map((entry) => entry.id));
    assert.deepEqual(read.profile.expertise.map((entry) => entry.id), data.profile.expertise.map((entry) => entry.id));

    const photo = read.profile.photo;
    assert.ok(photo);
    assert.equal(photo.width, 640);
    assert.equal(photo.height, 800);
    assert.match(photo.src, /novelti\.webp$/);
    assert.equal(photo.alt, data.profile.fullName);

    const media = await payload.find({ collection: "media", depth: 0, overrideAccess: true });
    assert.equal(media.totalDocs, 1);
    const mediaDoc = media.docs[0];
    assert.ok(mediaDoc);
    const filename = mediaDoc.filename;
    assert.ok(filename);
    assert.equal(mediaDoc.purpose, "profile");
    assert.ok((await readdir(dir)).includes(filename));
    assert.equal(await payload.kv.has(PORTFOLIO_IMPORT_MARKER_KEY), true);
  } finally {
    await cleanup();
  }
});

test("re-import is skipped and keeps CMS edits and deletions", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const data = source();
    assert.equal(await importPortfolio(payload, data), "imported");

    const currentProfile = await payload.findGlobal({ slug: "profile", depth: 0, overrideAccess: true });
    const currentProfileGroup = currentProfile.profile;
    assert.ok(currentProfileGroup);
    await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      overrideAccess: true,
      data: {
        profile: { ...currentProfileGroup, fullName: "Nama dari CMS" },
      },
    });

    const works = await payload.find({
      collection: "works",
      depth: 0,
      limit: 0,
      pagination: false,
      overrideAccess: true,
    });
    const firstResearchId = data.research[0]?.id;
    assert.ok(firstResearchId);
    const researchWork = works.docs.find((work) => work.publicId === firstResearchId);
    assert.ok(researchWork);
    await payload.update({
      collection: "works",
      id: researchWork.id,
      data: { title: "Judul dari CMS" },
      overrideAccess: true,
    });

    const deletedBookId = data.books[0]?.id;
    assert.ok(deletedBookId);
    const bookWork = works.docs.find((work) => work.publicId === deletedBookId);
    assert.ok(bookWork);
    await payload.delete({ collection: "works", id: bookWork.id, overrideAccess: true });

    assert.equal(await importPortfolio(payload, data), "skipped");

    const read = await readPortfolio(payload);
    assert.equal(read.profile.fullName, "Nama dari CMS");
    assert.equal(read.research[0]?.title, "Judul dari CMS");
    assert.equal(read.books.some((book) => book.id === deletedBookId), false);
    assert.equal(read.books.length, 1);
    assert.equal(read.featuredWorkIds.includes(deletedBookId), false);
    assert.equal((await payload.find({ collection: "works", overrideAccess: true })).totalDocs, 22);
    assert.equal(await payload.kv.has(PORTFOLIO_IMPORT_MARKER_KEY), true);
  } finally {
    await cleanup();
  }
});

test("rejects a destination that already contains portfolio data without an import marker", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const existingWork = await payload.create({
      collection: "works",
      data: { kind: "research", title: "Karya manual", publicId: "manual-1" },
      overrideAccess: true,
    });
    await assert.rejects(() => importPortfolio(payload, source()), /already contains portfolio data without an import marker/i);

    await payload.delete({ collection: "works", id: existingWork.id, overrideAccess: true });
    await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      overrideAccess: true,
      data: { profile: { fullName: "Profil manual" } },
    });
    await assert.rejects(() => importPortfolio(payload, source()), /already contains portfolio data without an import marker/i);

    assert.equal(await payload.kv.has(PORTFOLIO_IMPORT_MARKER_KEY), false);
    assert.equal((await payload.find({ collection: "works", overrideAccess: true })).totalDocs, 0);
  } finally {
    await cleanup();
  }
});

test("keeps YYYY-MM-DD calendar dates unchanged through import and readback", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const data = source();
    assert.equal(await importPortfolio(payload, data), "imported");
    const read = await readPortfolio(payload);

    assert.equal(read.profile.rankEffectiveDate, data.profile.rankEffectiveDate);
    const researchById = new Map(read.research.map((entry) => [entry.id, entry]));
    for (const entry of data.research) {
      if (entry.publicationDate === undefined) continue;
      const readEntry = researchById.get(entry.id);
      assert.ok(readEntry);
      assert.equal(readEntry.publicationDate, entry.publicationDate);
      assert.doesNotMatch(readEntry.publicationDate ?? "", /T00:00:00/);
    }
    const copyrightById = new Map(read.copyrights.map((entry) => [entry.id, entry]));
    for (const entry of data.copyrights) {
      if (entry.registrationDate === undefined || entry.registrationDate === null) continue;
      const readEntry = copyrightById.get(entry.id);
      assert.ok(readEntry);
      assert.equal(readEntry.registrationDate, entry.registrationDate);
    }
    assert.deepEqual(normalize(read), normalize(data));
  } finally {
    await cleanup();
  }
});

test("re-import after reopening the database is skipped even when the source photo is missing", async () => {
  const root = await mkdtemp(join(tmpdir(), "noveltis-import-reopen-"));
  try {
    const first = await setupPayload({ root });
    const data = source();
    assert.equal(await importPortfolio(first.payload, data), "imported");
    const currentProfile = await first.payload.findGlobal({ slug: "profile", depth: 0, overrideAccess: true });
    const currentGroup = currentProfile.profile;
    assert.ok(currentGroup);
    await first.payload.updateGlobal({
      slug: "profile",
      depth: 0,
      overrideAccess: true,
      data: { profile: { ...currentGroup, fullName: "Nama setelah buka ulang" } },
    });
    await first.cleanup();

    const second = await setupPayload({ root, push: false });
    try {
      const staleSource = source();
      const stalePhoto = staleSource.profile.photo;
      assert.ok(stalePhoto);
      stalePhoto.src = "/missing-photo.webp";
      assert.equal(await importPortfolio(second.payload, staleSource), "skipped");

      const read = await readPortfolio(second.payload);
      assert.equal(read.profile.fullName, "Nama setelah buka ulang");
      assert.equal(read.research.length, 18);
      assert.equal((await second.payload.find({ collection: "works", overrideAccess: true })).totalDocs, 23);
      assert.equal(await second.payload.kv.has(PORTFOLIO_IMPORT_MARKER_KEY), true);
    } finally {
      await second.cleanup();
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("mid-import failure after profile write rolls back data and removes only files created by that attempt", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    const existingMedia = await payload.create({
      collection: "media",
      data: { alt: "Media lama" },
      file: file("lama.png", "image/png", png),
      overrideAccess: true,
    });
    const existingFilename = existingMedia.filename;
    assert.ok(existingFilename);

    // A same-name file already in the media directory must survive the failed import.
    const preexistingBytes = Buffer.from("existing profile photo bytes");
    await writeFile(join(dir, "novelti.webp"), preexistingBytes);
    const filesBefore = (await readdir(dir)).sort();
    assert.deepEqual(filesBefore, [existingFilename, "novelti.webp"].sort());

    // Another upload appears while this import is still running and must also survive.
    const concurrentBytes = Buffer.from("concurrent upload bytes");
    const failingPayload = new Proxy(payload, {
      get(target, property) {
        if (property === "create") {
          const create = target.create.bind(target);
          return async (args: { collection?: string }) => {
            if (args.collection === "payload-kv") {
              await writeFile(join(dir, "other-upload.png"), concurrentBytes);
              throw new Error("Simulated failure before marker");
            }
            return (create as unknown as (input: unknown) => Promise<unknown>)(args);
          };
        }
        const value: unknown = Reflect.get(target, property, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });

    await assert.rejects(() => importPortfolio(failingPayload, source()), /Simulated failure before marker/);

    assert.equal((await payload.find({ collection: "works", overrideAccess: true })).totalDocs, 0);
    const media = await payload.find({ collection: "media", depth: 0, overrideAccess: true });
    assert.equal(media.totalDocs, 1);
    assert.equal(media.docs[0]?.id, existingMedia.id);
    assert.equal(await payload.kv.has(PORTFOLIO_IMPORT_MARKER_KEY), false);

    const entries = (await readdir(dir)).sort();
    assert.deepEqual(entries, [existingFilename, "novelti.webp", "other-upload.png"].sort());
    assert.equal(entries.includes("novelti-1.webp"), false);
    assert.deepEqual(await readFile(join(dir, "novelti.webp")), preexistingBytes);
    assert.deepEqual(await readFile(join(dir, "other-upload.png")), concurrentBytes);
    assert.deepEqual(await readFile(join(dir, existingFilename)), png);

    const read = await readPortfolio(payload);
    assert.equal(read.research.length, 0);
    assert.equal(read.profile.fullName, "");
  } finally {
    await cleanup();
  }
});

test("consecutive new databases both get tables and keep their own data", async () => {
  const first = await setupPayload();
  const second = await setupPayload();
  try {
    await first.payload.create({
      collection: "works",
      data: { kind: "research", title: "Karya database pertama", publicId: "first-db" },
      overrideAccess: true,
    });
    const firstDoc = await first.payload.find({ collection: "works", overrideAccess: true });
    assert.equal(firstDoc.totalDocs, 1);
    assert.equal(firstDoc.docs[0]?.publicId, "first-db");
    assert.equal((await second.payload.find({ collection: "works", overrideAccess: true })).totalDocs, 0);
    assert.equal((await second.payload.kv.has(PORTFOLIO_IMPORT_MARKER_KEY)), false);

    await second.payload.create({
      collection: "works",
      data: { kind: "research", title: "Karya database kedua", publicId: "second-db" },
      overrideAccess: true,
    });
    const secondDoc = await second.payload.find({ collection: "works", overrideAccess: true });
    assert.equal(secondDoc.totalDocs, 1);
    assert.equal(secondDoc.docs[0]?.publicId, "second-db");
    const firstAfter = await first.payload.find({ collection: "works", overrideAccess: true });
    assert.equal(firstAfter.totalDocs, 1);
    assert.equal(firstAfter.docs[0]?.publicId, "first-db");
  } finally {
    await first.cleanup();
    await second.cleanup();
  }
});

test("failed import keeps a same-path replacement file and reports it for inspection", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    const replacementBytes = Buffer.from("replacement profile photo bytes");
    let replacedName: string | null = null;
    const failingPayload = new Proxy(payload, {
      get(target, property) {
        if (property === "create") {
          const create = target.create.bind(target);
          return async (args: { collection?: string }) => {
            if (args.collection === "payload-kv") {
              const createdFiles = await readdir(dir);
              assert.equal(createdFiles.length, 1);
              replacedName = createdFiles[0] ?? null;
              assert.ok(replacedName);
              await writeFile(join(dir, replacedName), replacementBytes);
              throw new Error("Simulated failure before marker");
            }
            return (create as unknown as (input: unknown) => Promise<unknown>)(args);
          };
        }
        const value: unknown = Reflect.get(target, property, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });

    await assert.rejects(
      () => importPortfolio(failingPayload, source()),
      /Simulated failure before marker.*ownership could not be proven/i,
    );

    assert.ok(replacedName);
    assert.deepEqual(await readFile(join(dir, replacedName)), replacementBytes);
    assert.equal((await payload.find({ collection: "works", overrideAccess: true })).totalDocs, 0);
    assert.equal((await payload.find({ collection: "media", overrideAccess: true })).totalDocs, 0);
    assert.equal(await payload.kv.has(PORTFOLIO_IMPORT_MARKER_KEY), false);
  } finally {
    await cleanup();
  }
});

test("uncertain commit keeps created media files for recovery instead of deleting them", async () => {
  const { payload, dir, cleanup } = await setupPayload();
  try {
    const db = payload.db;
    const originalCommit = db.commitTransaction;
    db.commitTransaction = async (id) => {
      await originalCommit.call(db, id);
      throw new Error("Simulated commit acknowledgement loss");
    };

    try {
      await assert.rejects(
        () => importPortfolio(payload, source()),
        /Portfolio import commit could not be confirmed.*Simulated commit acknowledgement loss/,
      );
    } finally {
      db.commitTransaction = originalCommit;
    }

    assert.equal(await payload.kv.has(PORTFOLIO_IMPORT_MARKER_KEY), true);
    const media = await payload.find({ collection: "media", depth: 0, overrideAccess: true });
    assert.equal(media.totalDocs, 1);
    const filename = media.docs[0]?.filename;
    assert.ok(filename);
    assert.ok((await readdir(dir)).includes(filename));
  } finally {
    await cleanup();
  }
});

test("readPortfolio treats a removed photo as empty but propagates media read failures", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    assert.equal(await importPortfolio(payload, source()), "imported");

    const failingPayload = new Proxy(payload, {
      get(target, property) {
        if (property === "findByID") {
          return async (args: { collection?: string }) => {
            if (args.collection === "media") throw new Error("Simulated media read failure");
            return (target.findByID.bind(target) as unknown as (input: unknown) => Promise<unknown>)(args);
          };
        }
        const value: unknown = Reflect.get(target, property, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
    await assert.rejects(() => readPortfolio(failingPayload), /Simulated media read failure/);

    const currentProfile = await payload.findGlobal({ slug: "profile", depth: 0, overrideAccess: true });
    const currentGroup = currentProfile.profile;
    assert.ok(currentGroup);
    await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      overrideAccess: true,
      data: { profile: { ...currentGroup, photo: null } },
    });
    const read = await readPortfolio(payload);
    assert.equal(read.profile.photo, null);
  } finally {
    await cleanup();
  }
});

test("readPortfolio reads every work beyond Payload's default pagination limit", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    assert.equal(await importPortfolio(payload, source()), "imported");
    const firstPage = await payload.find({
      collection: "works",
      depth: 0,
      limit: 10,
      overrideAccess: false,
    });
    assert.equal(firstPage.totalDocs, 23);
    assert.equal(firstPage.docs.length, 10);

    const read = await readPortfolio(payload);
    assert.equal(read.research.length, 18);
    assert.equal(read.books.length, 2);
    assert.equal(read.copyrights.length, 3);
    assert.equal((read.awards ?? []).length, 0);
  } finally {
    await cleanup();
  }
});

test("supports self publications, awards and featured references", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const data = source();
    data.research.push({
      id: "publication-mandiri",
      title: "Publikasi mandiri uji",
      isSelfPublication: true,
      publicationYear: 2024,
      venue: "Jurnal Uji",
    });
    data.awards = [{
      id: "award-uji",
      title: "Penghargaan uji",
      giver: "Lembaga Uji",
      year: 2024,
      description: "Keterangan penghargaan",
      url: "https://example.test/award",
    }];
    data.featuredWorkIds = ["publication-mandiri", "award-uji"];

    assert.equal(await importPortfolio(payload, data), "imported");
    const read = await readPortfolio(payload);
    const publication = read.research.find((entry) => entry.id === "publication-mandiri");
    assert.ok(publication);
    assert.equal(publication.isSelfPublication, true);
    const award = read.awards?.find((entry) => entry.id === "award-uji");
    assert.ok(award);
    assert.equal(award.giver, "Lembaga Uji");
    assert.deepEqual(read.featuredWorkIds, ["publication-mandiri", "award-uji"]);
    assert.deepEqual(normalize(read), normalize(data));
  } finally {
    await cleanup();
  }
});

test("empty CMS data reads safely without falling back to JSON, including after clearing through CMS", async () => {
  const { payload, cleanup } = await setupPayload();
  try {
    const empty = await readPortfolio(payload);
    assert.equal(empty.profile.fullName, "");
    assert.equal(empty.profile.photo, null);
    assert.deepEqual(empty.profile.expertise, []);
    assert.deepEqual(empty.contact, { email: null, academicLinks: [] });
    assert.deepEqual(empty.education, []);
    assert.deepEqual(empty.career, []);
    assert.deepEqual(empty.training, []);
    assert.deepEqual(empty.research, []);
    assert.deepEqual(empty.books, []);
    assert.deepEqual(empty.copyrights, []);
    assert.deepEqual(empty.awards, []);
    assert.deepEqual(empty.featuredWorkIds, []);

    assert.equal(await importPortfolio(payload, source()), "imported");
    await payload.updateGlobal({
      slug: "profile",
      depth: 0,
      overrideAccess: true,
      data: {
        profile: {
          fullName: null,
          role: null,
          affiliation: null,
          shortBio: null,
          fullBio: null,
          academicRank: null,
          rankEffectiveDate: null,
          occupation: null,
          studyProgram: null,
          concentration: null,
          expertise: [],
          photo: null,
        },
        contact: { email: null, academicLinks: [] },
        education: [],
        career: [],
        training: [],
        featuredWorks: [],
      },
    });
    const works = await payload.find({
      collection: "works",
      depth: 0,
      limit: 0,
      pagination: false,
      overrideAccess: true,
    });
    for (const work of works.docs) {
      await payload.delete({ collection: "works", id: work.id, overrideAccess: true });
    }

    const cleared = await readPortfolio(payload);
    assert.equal(cleared.profile.fullName, "");
    assert.equal(cleared.profile.photo, null);
    assert.deepEqual(cleared.profile.expertise, []);
    assert.deepEqual(cleared.contact, { email: null, academicLinks: [] });
    assert.deepEqual(cleared.education, []);
    assert.deepEqual(cleared.career, []);
    assert.deepEqual(cleared.training, []);
    assert.deepEqual(cleared.research, []);
    assert.deepEqual(cleared.books, []);
    assert.deepEqual(cleared.copyrights, []);
    assert.deepEqual(cleared.awards, []);
    assert.deepEqual(cleared.featuredWorkIds, []);
  } finally {
    await cleanup();
  }
});
