import { createHash } from "node:crypto";
import { readFile, readdir, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type DataFromGlobalSlug,
  type Payload,
  type PayloadRequest,
  type RequiredDataFromCollectionSlug,
} from "payload";
import { getSafeExternalUrl, getValidatedPortfolio } from "./academic-works";
import { TRACK_IMPORTED_MEDIA_CONTEXT_KEY } from "../collections/Media";
import type {
  AwardEntry,
  BookEntry,
  CopyrightEntry,
  PortfolioData,
  ResearchEntry,
} from "../types/portfolio";

export const PORTFOLIO_IMPORT_MARKER_KEY = "noveltis:portfolio-import:v1";

export interface PortfolioImportTargetState {
  marked: boolean;
  hasPortfolioData: boolean;
}

type WorkCreateData = RequiredDataFromCollectionSlug<"works">;
type ProfileGlobalData = Omit<DataFromGlobalSlug<"profile">, "id">;

interface PreparedPhoto {
  alt: string;
  file: {
    data: Buffer;
    mimetype: string;
    name: string;
    size: number;
  };
}

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(moduleDir, "../..");
const publicDir = path.resolve(projectRoot, "public");

const PHOTO_MIME_TYPES: Record<string, string> = {
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

const isMissingFileError = (error: unknown): boolean =>
  typeof error === "object" && error !== null && "code" in error
  && (error as { code?: unknown }).code === "ENOENT";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const assertRecord = (value: unknown, label: string) => {
  if (!isRecord(value)) throw new Error(`Invalid ${label}: expected an object.`);
};

const assertArrayOfRecords = (value: unknown, label: string, optional = false) => {
  if (optional && (value === undefined || value === null)) return;
  if (!Array.isArray(value)) throw new Error(`Invalid ${label}: expected an array.`);
  if (value.some((entry) => !isRecord(entry))) {
    throw new Error(`Invalid ${label}: expected entries to be objects.`);
  }
};

// Works.beforeValidate trims publicId, so whitespace around IDs would break lookups after the write.
const assertWorkId = (value: unknown, label: string) => {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Missing required ${label}.`);
  }
  if (value !== value.trim()) {
    throw new Error(`Invalid ${label}: surrounding whitespace is not allowed.`);
  }
};

const assertString = (value: unknown, label: string) => {
  if (typeof value !== "string") throw new Error(`Invalid ${label}: expected text.`);
};

const assertRequiredText = (value: unknown, label: string) => {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Missing required ${label}.`);
  }
};

const assertOptionalString = (value: unknown, label: string) => {
  if (value === null || value === undefined) return;
  assertString(value, label);
};

const assertOptionalYear = (value: unknown, label: string) => {
  if (value === null || value === undefined) return;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1000 || value > 9999) {
    throw new Error(`Invalid ${label}: expected a four-digit year.`);
  }
};

const CALENDAR_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const EMAIL_PATTERN = /^(?!.*\.\.)[\w!#$%&'*+/=?^`{|}~-](?:[\w!#$%&'*+/=?^`{|}~.-]*[\w!#$%&'*+/=?^`{|}~-])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i;

/** Keeps source YYYY-MM-DD calendar dates valid without timezone-dependent date parsing. */
const assertOptionalDate = (value: unknown, label: string) => {
  if (value === null || value === undefined || value === "") return;
  if (typeof value !== "string") {
    throw new Error(`Invalid ${label}: expected a valid calendar date in YYYY-MM-DD format.`);
  }
  const match = CALENDAR_DATE_PATTERN.exec(value);
  if (!match) {
    throw new Error(`Invalid ${label}: expected a valid calendar date in YYYY-MM-DD format.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year
    || date.getUTCMonth() !== month - 1
    || date.getUTCDate() !== day
  ) {
    throw new Error(`Invalid ${label}: expected a valid calendar date in YYYY-MM-DD format.`);
  }
};

/** Payload stores date fields as UTC-midnight ISO strings; pin calendar dates to UTC midnight. */
const toUtcCalendarDate = (value: string | undefined): string | undefined =>
  value ? `${value}T00:00:00.000Z` : undefined;

const assertOptionalHttpUrl = (value: unknown, label: string) => {
  if (value === null || value === undefined || value === "") return;
  if (typeof value !== "string" || !getSafeExternalUrl(value)) {
    throw new Error(`Invalid ${label}: expected a valid HTTP or HTTPS URL.`);
  }
};

const assertBoolean = (value: unknown, label: string) => {
  if (value !== undefined && typeof value !== "boolean") {
    throw new Error(`Invalid ${label}: expected a boolean.`);
  }
};

async function prepareSource(source: PortfolioData): Promise<{ photo: PreparedPhoto | null }> {
  const raw: unknown = source;
  assertRecord(raw, "portfolio source");
  assertRecord((raw as PortfolioData).profile, "profile");
  assertRecord((raw as PortfolioData).contact, "contact");
  assertArrayOfRecords((raw as PortfolioData).profile.expertise, "profile.expertise");
  assertArrayOfRecords((raw as PortfolioData).contact.academicLinks, "contact.academicLinks", true);
  if (!Array.isArray((raw as PortfolioData).featuredWorkIds)) {
    throw new Error("Invalid featuredWorkIds: expected an array.");
  }
  assertArrayOfRecords((raw as PortfolioData).education, "education");
  assertArrayOfRecords((raw as PortfolioData).career, "career");
  assertArrayOfRecords((raw as PortfolioData).training, "training");
  assertArrayOfRecords((raw as PortfolioData).research, "research");
  assertArrayOfRecords((raw as PortfolioData).books, "books");
  assertArrayOfRecords((raw as PortfolioData).copyrights, "copyrights");
  assertArrayOfRecords((raw as PortfolioData).awards, "awards", true);
  for (const group of ["research", "books", "copyrights", "awards"] as const) {
    for (const entry of (raw as PortfolioData)[group] ?? []) {
      assertWorkId(entry.id, `${group} id`);
    }
  }
  for (const id of (raw as PortfolioData).featuredWorkIds) {
    assertWorkId(id, "featuredWorkIds entry");
  }

  getValidatedPortfolio(source);

  const profileFields = [
    "fullName",
    "role",
    "affiliation",
    "shortBio",
    "fullBio",
    "academicRank",
    "rankEffectiveDate",
    "occupation",
    "studyProgram",
    "concentration",
  ] as const;
  for (const field of profileFields) {
    assertString(source.profile[field], `profile.${field}`);
  }

  const expertiseIds = new Set<string>();
  for (const item of source.profile.expertise) {
    assertRequiredText(item.id, "expertise id");
    if (expertiseIds.has(item.id)) throw new Error(`Duplicate expertise id "${item.id}".`);
    expertiseIds.add(item.id);
    assertRequiredText(item.label, `expertise label for "${item.id}"`);
    assertOptionalString(item.description, `expertise description for "${item.id}"`);
  }

  if (source.contact.email !== undefined && source.contact.email !== null) {
    assertString(source.contact.email, "contact.email");
    if (source.contact.email !== "" && !EMAIL_PATTERN.test(source.contact.email)) {
      throw new Error("Invalid contact.email: expected a valid email address.");
    }
  }
  if (source.featuredWorkIds.length > 3) {
    throw new Error("Invalid featuredWorkIds: at most three featured works are allowed.");
  }
  assertOptionalDate(source.profile.rankEffectiveDate, "profile.rankEffectiveDate");
  for (const link of source.contact.academicLinks ?? []) {
    assertRequiredText(link.label, "academic link label");
    if (typeof link.url !== "string" || !getSafeExternalUrl(link.url)) {
      throw new Error("Invalid academic link URL: expected a valid HTTP or HTTPS URL.");
    }
  }

  for (const entry of source.education) {
    assertRequiredText(entry.degree, `degree for "${entry.id}"`);
    assertRequiredText(entry.institution, `institution for "${entry.id}"`);
    assertOptionalString(entry.field, `field for "${entry.id}"`);
    assertOptionalString(entry.thesis, `thesis for "${entry.id}"`);
    if (entry.advisors !== undefined) {
      if (!Array.isArray(entry.advisors) || entry.advisors.some((advisor) => typeof advisor !== "string")) {
        throw new Error(`Invalid advisors for "${entry.id}".`);
      }
    }
    assertOptionalYear(entry.startYear, `startYear for "${entry.id}"`);
    assertOptionalYear(entry.endYear, `endYear for "${entry.id}"`);
  }

  for (const entry of source.career) {
    assertRequiredText(entry.role, `role for "${entry.id}"`);
    assertOptionalString(entry.institution, `institution for "${entry.id}"`);
    assertOptionalYear(entry.startYear, `startYear for "${entry.id}"`);
    assertOptionalYear(entry.endYear, `endYear for "${entry.id}"`);
    assertBoolean(entry.isCurrent, `isCurrent for "${entry.id}"`);
    assertOptionalString(entry.note, `note for "${entry.id}"`);
  }

  for (const entry of source.training) {
    assertRequiredText(entry.title, `title for "${entry.id}"`);
    assertOptionalString(entry.organizer, `organizer for "${entry.id}"`);
    assertOptionalYear(entry.year, `year for "${entry.id}"`);
  }

  for (const entry of source.research) {
    assertOptionalYear(entry.cvYear, `cvYear for "${entry.id}"`);
    assertOptionalYear(entry.publicationYear, `publicationYear for "${entry.id}"`);
    assertOptionalDate(entry.publicationDate, `publicationDate for "${entry.id}"`);
    assertOptionalHttpUrl(entry.url, `url for "${entry.id}"`);
    assertBoolean(entry.isSelfPublication, `isSelfPublication for "${entry.id}"`);
    for (const field of [
      "venue",
      "publisher",
      "series",
      "volume",
      "issue",
      "pages",
      "issn",
      "electronicIssn",
      "printIssn",
      "isbn",
      "doi",
      "note",
    ] as const) {
      assertOptionalString(entry[field], `${field} for "${entry.id}"`);
    }
  }

  for (const entry of source.books) {
    assertOptionalYear(entry.cvYear, `cvYear for "${entry.id}"`);
    assertOptionalYear(entry.publicationYear, `publicationYear for "${entry.id}"`);
    assertOptionalHttpUrl(entry.url, `url for "${entry.id}"`);
    for (const field of ["authors", "publisher", "city", "isbn", "note"] as const) {
      assertOptionalString(entry[field], `${field} for "${entry.id}"`);
    }
  }

  for (const entry of source.copyrights) {
    assertOptionalDate(entry.registrationDate, `registrationDate for "${entry.id}"`);
    assertOptionalHttpUrl(entry.url, `url for "${entry.id}"`);
    for (const field of ["registrationNumber", "documentType"] as const) {
      assertOptionalString(entry[field], `${field} for "${entry.id}"`);
    }
  }

  for (const entry of source.awards ?? []) {
    assertOptionalYear(entry.year, `year for "${entry.id}"`);
    assertOptionalHttpUrl(entry.url, `url for "${entry.id}"`);
    for (const field of ["giver", "description"] as const) {
      assertOptionalString(entry[field], `${field} for "${entry.id}"`);
    }
  }

  const photo = source.profile.photo;
  if (!photo) return { photo: null };
  assertRequiredText(photo.src, "profile photo src");
  assertString(photo.alt, "profile photo alt");
  if (typeof photo.width !== "number" || !Number.isFinite(photo.width) || photo.width <= 0) {
    throw new Error("Invalid profile photo width.");
  }
  if (typeof photo.height !== "number" || !Number.isFinite(photo.height) || photo.height <= 0) {
    throw new Error("Invalid profile photo height.");
  }

  const relativeSrc = photo.src.replace(/^\/+/, "");
  const photoPath = path.resolve(publicDir, relativeSrc);
  const relativePath = path.relative(publicDir, photoPath);
  if (!relativePath || relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    throw new Error(`Invalid profile photo path: ${photo.src}.`);
  }
  const mimetype = PHOTO_MIME_TYPES[path.extname(photoPath).toLowerCase()];
  if (!mimetype) throw new Error(`Unsupported profile photo type: ${path.extname(photoPath) || "unknown"}.`);

  let data: Buffer;
  try {
    data = await readFile(photoPath);
  } catch (error) {
    if (isMissingFileError(error)) {
      throw new Error(`Profile photo source not found: ${photo.src}.`);
    }
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Profile photo source could not be read: ${photo.src} (${message}).`);
  }
  if (data.length === 0) throw new Error(`Profile photo source is empty: ${photo.src}.`);

  return {
    photo: {
      alt: photo.alt.trim() || source.profile.fullName.trim() || "Foto profil",
      file: {
        data,
        mimetype,
        name: path.basename(photoPath),
        size: data.length,
      },
    },
  };
}

export async function validatePortfolioSource(source: PortfolioData): Promise<void> {
  await prepareSource(source);
}

const profileHasPortfolioData = (profileDoc: DataFromGlobalSlug<"profile">): boolean => {
  const group = profileDoc.profile;
  if (group) {
    const textFields = [
      group.fullName,
      group.role,
      group.affiliation,
      group.shortBio,
      group.fullBio,
      group.academicRank,
      group.rankEffectiveDate,
      group.occupation,
      group.studyProgram,
      group.concentration,
    ];
    if (textFields.some((value) => typeof value === "string" && value.trim().length > 0)) return true;
    if ((group.expertise?.length ?? 0) > 0) return true;
    if (group.photo !== null && group.photo !== undefined) return true;
  }
  const contact = profileDoc.contact;
  if (contact) {
    if (typeof contact.email === "string" && contact.email.trim().length > 0) return true;
    if ((contact.academicLinks?.length ?? 0) > 0) return true;
  }
  if ((profileDoc.education?.length ?? 0) > 0) return true;
  if ((profileDoc.career?.length ?? 0) > 0) return true;
  if ((profileDoc.training?.length ?? 0) > 0) return true;
  if ((profileDoc.featuredWorks?.length ?? 0) > 0) return true;
  return false;
};

const hasImportMarker = async (payload: Payload, req?: PayloadRequest): Promise<boolean> => {
  if (!req) return payload.kv.has(PORTFOLIO_IMPORT_MARKER_KEY);
  // payload.kv.has uses its own request, so query the same transaction explicitly.
  const { totalDocs } = await payload.db.count({
    collection: "payload-kv",
    where: { key: { equals: PORTFOLIO_IMPORT_MARKER_KEY } },
    req,
  });
  return totalDocs > 0;
};

export async function getPortfolioImportTargetState(
  payload: Payload,
  req?: PayloadRequest,
): Promise<PortfolioImportTargetState> {
  const marked = await hasImportMarker(payload, req);
  const works = await payload.find({
    collection: "works",
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
  });
  const profile = await payload.findGlobal({
    slug: "profile",
    depth: 0,
    overrideAccess: true,
    req,
  });
  return {
    marked,
    hasPortfolioData: works.totalDocs > 0 || profileHasPortfolioData(profile),
  };
}

const getMediaStaticDir = (payload: Payload): string => {
  const media = payload.collections.media;
  const upload = media?.config.upload;
  if (!upload || typeof upload !== "object" || !upload.staticDir) {
    throw new Error("Media collection does not have a local upload directory configured.");
  }
  return path.resolve(upload.staticDir);
};

const listMediaFiles = async (dir: string): Promise<Set<string>> => {
  try {
    return new Set(await readdir(dir));
  } catch (error) {
    if (isMissingFileError(error)) return new Set();
    throw error;
  }
};

const hashFile = async (filePath: string): Promise<string> => {
  const data = await readFile(filePath);
  return createHash("sha256").update(data).digest("hex");
};

const removeCreatedMediaFiles = async (
  dir: string,
  createdNames: Set<string>,
  preexisting: Set<string>,
  ownership: Map<string, string>,
): Promise<string[]> => {
  const retained: string[] = [];
  for (const name of createdNames) {
    // Only delete filenames Payload reported for this attempt, and never a file that existed before it.
    if (preexisting.has(name)) continue;
    const target = path.resolve(dir, name);
    const relative = path.relative(dir, target);
    if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) continue;
    const expectedHash = ownership.get(name);
    if (!expectedHash) {
      // Without a recorded hash, ownership cannot be proven; keep the file for inspection.
      retained.push(name);
      continue;
    }
    try {
      if (await hashFile(target) !== expectedHash) {
        // The path now holds different bytes, so another actor replaced the imported file.
        retained.push(name);
        continue;
      }
      await unlink(target);
    } catch (error) {
      if (!isMissingFileError(error)) throw error;
    }
  }
  return retained;
};

const createProfileMedia = async (
  payload: Payload,
  photo: PreparedPhoto,
  req: PayloadRequest,
  mediaStaticDir: string,
  ownership: Map<string, string>,
): Promise<number> => {
  const media = await payload.create({
    collection: "media",
    data: { alt: photo.alt, purpose: "profile" },
    file: photo.file,
    req,
    overrideAccess: true,
  });
  if (typeof media.filename === "string") {
    const tracked = req.context[TRACK_IMPORTED_MEDIA_CONTEXT_KEY];
    if (tracked instanceof Set) tracked.add(media.filename);
    const target = path.resolve(mediaStaticDir, media.filename);
    const relative = path.relative(mediaStaticDir, target);
    if (relative && !relative.startsWith("..") && !path.isAbsolute(relative)) {
      ownership.set(media.filename, await hashFile(target));
    }
  }
  return media.id;
};

const buildResearchWork = (entry: ResearchEntry): WorkCreateData => {
  const data: WorkCreateData = {
    kind: entry.isSelfPublication ? "publication" : "research",
    publicId: entry.id,
    title: entry.title,
  };
  if (entry.cvYear !== undefined) data.cvYear = entry.cvYear;
  if (entry.publicationYear !== undefined) data.publicationYear = entry.publicationYear;
  const publicationDate = toUtcCalendarDate(entry.publicationDate);
  if (publicationDate !== undefined) data.publicationDate = publicationDate;
  if (entry.venue !== undefined) data.venue = entry.venue;
  if (entry.publisher !== undefined) data.publisher = entry.publisher;
  if (entry.series !== undefined) data.series = entry.series;
  if (entry.volume !== undefined) data.volume = entry.volume;
  if (entry.issue !== undefined) data.issue = entry.issue;
  if (entry.pages !== undefined) data.pages = entry.pages;
  if (entry.issn !== undefined) data.issn = entry.issn;
  if (entry.electronicIssn !== undefined) data.electronicIssn = entry.electronicIssn;
  if (entry.printIssn !== undefined) data.printIssn = entry.printIssn;
  if (entry.isbn !== undefined) data.isbn = entry.isbn;
  if (entry.doi !== undefined) data.doi = entry.doi;
  if (entry.url !== undefined) data.url = entry.url;
  if (entry.note !== undefined) data.note = entry.note;
  return data;
};

const buildBookWork = (entry: BookEntry): WorkCreateData => {
  const data: WorkCreateData = {
    kind: "book",
    publicId: entry.id,
    title: entry.title,
  };
  if (entry.authors !== undefined) data.authors = entry.authors;
  if (entry.publisher !== undefined) data.publisher = entry.publisher;
  if (entry.city !== undefined) data.city = entry.city;
  if (entry.isbn !== undefined) data.isbn = entry.isbn;
  if (entry.cvYear !== undefined) data.cvYear = entry.cvYear;
  if (entry.publicationYear !== undefined) data.publicationYear = entry.publicationYear;
  if (entry.url !== undefined) data.url = entry.url;
  if (entry.note !== undefined) data.note = entry.note;
  return data;
};

const buildCopyrightWork = (entry: CopyrightEntry): WorkCreateData => {
  const data: WorkCreateData = {
    kind: "copyright",
    publicId: entry.id,
    title: entry.title,
  };
  if (entry.registrationNumber !== undefined) data.registrationNumber = entry.registrationNumber;
  const registrationDate = toUtcCalendarDate(entry.registrationDate ?? undefined);
  if (registrationDate !== undefined) data.registrationDate = registrationDate;
  if (entry.documentType !== undefined) data.documentType = entry.documentType;
  if (entry.url !== undefined) data.url = entry.url;
  return data;
};

const buildAwardWork = (entry: AwardEntry): WorkCreateData => {
  const data: WorkCreateData = {
    kind: "award",
    publicId: entry.id,
    title: entry.title,
  };
  if (entry.giver !== undefined) data.giver = entry.giver;
  if (entry.year !== undefined) data.year = entry.year;
  if (entry.description !== undefined) data.description = entry.description;
  if (entry.url !== undefined) data.url = entry.url;
  return data;
};

const createWorks = async (
  payload: Payload,
  source: PortfolioData,
  req: PayloadRequest,
): Promise<Map<string, number>> => {
  const workIds = new Map<string, number>();
  const createWork = async (data: WorkCreateData) => {
    const created = await payload.create({
      collection: "works",
      data,
      req,
      overrideAccess: true,
    });
    const publicId = data.publicId;
    if (typeof publicId === "string") workIds.set(publicId, created.id);
  };

  for (const entry of source.research) await createWork(buildResearchWork(entry));
  for (const entry of source.books) await createWork(buildBookWork(entry));
  for (const entry of source.copyrights) await createWork(buildCopyrightWork(entry));
  for (const entry of source.awards ?? []) await createWork(buildAwardWork(entry));
  return workIds;
};

const buildProfileData = (
  source: PortfolioData,
  mediaId: number | null,
  workIds: Map<string, number>,
): ProfileGlobalData => {
  const featuredWorks = source.featuredWorkIds.map((publicId) => {
    const workId = workIds.get(publicId);
    if (workId === undefined) throw new Error(`Featured work "${publicId}" was not imported.`);
    return workId;
  });

  return {
    profile: {
      fullName: source.profile.fullName,
      role: source.profile.role,
      affiliation: source.profile.affiliation,
      shortBio: source.profile.shortBio,
      fullBio: source.profile.fullBio,
      academicRank: source.profile.academicRank,
      rankEffectiveDate: toUtcCalendarDate(source.profile.rankEffectiveDate) ?? "",
      occupation: source.profile.occupation,
      studyProgram: source.profile.studyProgram,
      concentration: source.profile.concentration,
      expertise: source.profile.expertise.map((item) => ({
        id: item.id,
        label: item.label,
        ...(item.description !== undefined ? { description: item.description } : {}),
      })),
      photo: mediaId,
    },
    contact: {
      email: source.contact.email ?? null,
      academicLinks: (source.contact.academicLinks ?? []).map((link) => ({
        label: link.label,
        url: link.url,
      })),
    },
    education: source.education.map((entry) => ({
      id: entry.id,
      degree: entry.degree,
      institution: entry.institution,
      ...(entry.field !== undefined ? { field: entry.field } : {}),
      ...(entry.thesis !== undefined ? { thesis: entry.thesis } : {}),
      ...(entry.advisors !== undefined ? { advisors: entry.advisors } : {}),
      startYear: entry.startYear ?? null,
      endYear: entry.endYear ?? null,
    })),
    career: source.career.map((entry) => ({
      id: entry.id,
      role: entry.role,
      institution: entry.institution ?? null,
      startYear: entry.startYear ?? null,
      endYear: entry.endYear ?? null,
      ...(entry.isCurrent !== undefined ? { isCurrent: entry.isCurrent } : {}),
      ...(entry.note !== undefined ? { note: entry.note } : {}),
    })),
    training: source.training.map((entry) => ({
      id: entry.id,
      title: entry.title,
      ...(entry.organizer !== undefined ? { organizer: entry.organizer } : {}),
      year: entry.year ?? null,
    })),
    featuredWorks,
  };
};

export async function importPortfolio(
  payload: Payload,
  source: PortfolioData,
): Promise<"imported" | "skipped"> {
  const req = await createLocalReq({}, payload);
  const transactionStarted = await initTransaction(req);
  if (!transactionStarted) {
    throw new Error("Could not start a database transaction for portfolio import.");
  }

  const mediaFiles = new Set<string>();
  const mediaOwnership = new Map<string, string>();
  req.context[TRACK_IMPORTED_MEDIA_CONTEXT_KEY] = mediaFiles;
  let mediaStaticDir: string | null = null;
  let filesBefore: Set<string> | null = null;
  let commitAttempted = false;

  try {
    // Check the marker and destination inside the transaction so a concurrent write cannot slip in.
    const state = await getPortfolioImportTargetState(payload, req);
    if (state.marked) {
      await killTransaction(req);
      return "skipped";
    }
    if (state.hasPortfolioData) {
      throw new Error("Destination already contains portfolio data without an import marker.");
    }

    const prepared = await prepareSource(source);
    mediaStaticDir = prepared.photo ? getMediaStaticDir(payload) : null;
    if (mediaStaticDir) filesBefore = await listMediaFiles(mediaStaticDir);

    const mediaId = prepared.photo && mediaStaticDir
      ? await createProfileMedia(payload, prepared.photo, req, mediaStaticDir, mediaOwnership)
      : null;
    const workIds = await createWorks(payload, source, req);
    const profileData = buildProfileData(source, mediaId, workIds);
    await payload.updateGlobal({
      slug: "profile",
      data: profileData,
      depth: 0,
      req,
      overrideAccess: true,
    });
    await payload.create({
      collection: "payload-kv",
      data: {
        key: PORTFOLIO_IMPORT_MARKER_KEY,
        data: {
          version: 1,
          importedAt: new Date().toISOString(),
          source: "src/data/portfolio.json",
        },
      },
      req,
      overrideAccess: true,
    });
    commitAttempted = true;
    try {
      await commitTransaction(req);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(
        `Portfolio import commit could not be confirmed: ${message}. `
        + "Do not repeat the write blindly; check the import marker and restore from backup if needed. "
        + "Media files created by this attempt were kept for safety.",
      );
    }
  } catch (error) {
    await killTransaction(req);
    if (!commitAttempted && mediaStaticDir && filesBefore) {
      let retained: string[] = [];
      try {
        retained = await removeCreatedMediaFiles(mediaStaticDir, mediaFiles, filesBefore, mediaOwnership);
      } catch (cleanupError) {
        const message = error instanceof Error ? error.message : String(error);
        const cleanupMessage = cleanupError instanceof Error ? cleanupError.message : String(cleanupError);
        throw new Error(
          `${message} Media cleanup also failed: ${cleanupMessage}. `
          + `Check ${mediaStaticDir} for files created by this failed import.`,
        );
      }
      if (retained.length > 0) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(
          `${message} Kept media files whose ownership could not be proven: ${retained.join(", ")}. `
          + `Check ${mediaStaticDir} for files created by this failed import.`,
        );
      }
    }
    throw error;
  }

  return "imported";
}
