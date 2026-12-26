import { lstat, mkdir, readFile, realpath } from "node:fs/promises";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

export const e2eSiteName = "Dr. Novelti, M.Hum.";
export const e2eRunIdEnv = "NOVELTIS_E2E_RUN_ID";

const runIdPattern = /^[a-f0-9]{32}$/;

export const assertRunId = (runId: string): string => {
  if (!runIdPattern.test(runId)) throw new Error("Invalid e2e run identifier.");
  return runId;
};

/** Derives the private per-run directory from the trusted run identifier. */
export const e2eRunDir = async (runId: string): Promise<string> =>
  join(await realpath(tmpdir()), `noveltis-e2e-${assertRunId(runId)}`);

export const createE2ERunDir = async (runId: string): Promise<string> => {
  const runDir = await e2eRunDir(runId);
  // Non-recursive mkdir fails if the path already exists or is a symlink.
  await mkdir(runDir, { mode: 0o700 });
  return runDir;
};

export const e2eDatabasePath = (runDir: string) => join(runDir, "test.db");
export const e2eMediaDir = (runDir: string) => join(runDir, "media");
export const e2eRuntimeFile = (runDir: string) => join(runDir, "runtime.json");

export interface E2ERuntime {
  runId: string;
  secret: string;
  baselinePhotoId: string;
  alternatePhotoId: string;
  baselineProfile: Record<string, unknown>;
  baselineWorks: Array<{ sourceId: string; data: Record<string, unknown> }>;
}

export interface ResolvedE2ERuntime {
  runId: string;
  runDir: string;
  databaseUrl: string;
  mediaDir: string;
  runtime: E2ERuntime;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const assertInside = (root: string, target: string, label: string) => {
  const relativePath = relative(root, target);
  if (!relativePath || relativePath.startsWith("..") || isAbsolute(relativePath)) {
    throw new Error(`E2E ${label} escapes the active run directory.`);
  }
};

const assertPrivateMode = (mode: number, label: string) => {
  if (process.platform !== "win32" && (mode & 0o077) !== 0) {
    throw new Error(`E2E ${label} must not be accessible by other users.`);
  }
};

const assertRealDirectory = async (path: string, label: string): Promise<string> => {
  const stats = await lstat(path).catch(() => {
    throw new Error(`E2E ${label} is missing.`);
  });
  if (stats.isSymbolicLink() || !stats.isDirectory()) {
    throw new Error(`E2E ${label} must be a real directory.`);
  }
  assertPrivateMode(stats.mode, label);
  const realPath = await realpath(path);
  if (realPath !== path) throw new Error(`E2E ${label} must not redirect elsewhere.`);
  return realPath;
};

const parseRuntime = (value: unknown, runId: string): E2ERuntime => {
  if (!isRecord(value)) throw new Error("E2E runtime data is invalid.");
  if (value.runId !== runId) {
    throw new Error("E2E runtime identity does not match the active run.");
  }
  if (typeof value.secret !== "string" || value.secret.length < 32) {
    throw new Error("E2E runtime secret is missing or invalid.");
  }
  if (typeof value.baselinePhotoId !== "string" || typeof value.alternatePhotoId !== "string") {
    throw new Error("E2E runtime photo data is incomplete.");
  }
  if (!isRecord(value.baselineProfile)) {
    throw new Error("E2E runtime baseline profile is incomplete.");
  }
  for (const key of ["profile", "contact", "education", "career", "training", "featuredWorks"]) {
    if (!(key in value.baselineProfile)) {
      throw new Error(`E2E runtime baseline profile is missing "${key}".`);
    }
  }
  if (!Array.isArray(value.baselineWorks) || value.baselineWorks.some((entry) =>
    !isRecord(entry) || typeof entry.sourceId !== "string" || !isRecord(entry.data))) {
    throw new Error("E2E runtime baseline works are incomplete.");
  }
  return {
    runId,
    secret: value.secret,
    baselinePhotoId: value.baselinePhotoId,
    alternatePhotoId: value.alternatePhotoId,
    baselineProfile: value.baselineProfile,
    baselineWorks: value.baselineWorks as E2ERuntime["baselineWorks"],
  };
};

/**
 * Resolves and validates the active test runtime before Payload initializes.
 * Database and media paths always come from the private run directory, never from JSON.
 */
export async function resolveE2ERuntime(runId: string): Promise<ResolvedE2ERuntime> {
  const id = assertRunId(runId);
  const expectedRunDir = await e2eRunDir(id);
  const runDir = await assertRealDirectory(expectedRunDir, "run directory");

  const runtimePath = e2eRuntimeFile(runDir);
  const runtimeStats = await lstat(runtimePath).catch(() => {
    throw new Error("E2E runtime file is missing.");
  });
  if (runtimeStats.isSymbolicLink() || !runtimeStats.isFile()) {
    throw new Error("E2E runtime file must be a regular file.");
  }
  assertPrivateMode(runtimeStats.mode, "runtime file");
  const realRuntimePath = await realpath(runtimePath);
  assertInside(runDir, realRuntimePath, "runtime file");

  const runtime = parseRuntime(JSON.parse(await readFile(realRuntimePath, "utf8")), id);

  const dbPath = e2eDatabasePath(runDir);
  const dbStats = await lstat(dbPath).catch(() => {
    throw new Error("E2E database file is missing.");
  });
  if (dbStats.isSymbolicLink() || !dbStats.isFile()) {
    throw new Error("E2E database must be a regular file inside the run directory.");
  }
  const realDbPath = await realpath(dbPath);
  assertInside(runDir, realDbPath, "database");

  const mediaPath = e2eMediaDir(runDir);
  const mediaDir = await assertRealDirectory(mediaPath, "media directory");
  assertInside(runDir, mediaDir, "media directory");

  return {
    runId: id,
    runDir,
    databaseUrl: pathToFileURL(realDbPath).href,
    mediaDir,
    runtime,
  };
}

export const e2eProfile = {
  fullName: "Dr. Novelti CMS, M.Hum.",
  role: "Dosen Bahasa Indonesia Uji CMS",
  affiliation: "Universitas Uji CMS",
  shortBio: "Biografi singkat dari CMS untuk pengujian.",
  fullBio: "Biografi lengkap dari CMS untuk pengujian halaman profil.",
  academicRank: "Lektor Kepala Uji CMS",
  rankEffectiveDate: "2020-01-02T00:00:00.000Z",
  occupation: "Dosen Uji CMS",
  studyProgram: "Pendidikan Bahasa Uji CMS",
  concentration: "Konsentrasi Uji CMS",
};

export const e2eExpertise = [
  { label: "Bidang Uji CMS", description: "Uraian bidang uji CMS." },
];

export const e2eContact = {
  email: "kontak.uji@example.test",
  academicLinks: [
    { label: "Profil Akademik Uji", url: "https://scholar.example.test/uji" },
  ],
};

export const e2eBaselinePhotoAlt = "Foto profil uji CMS";
export const e2eAlternatePhotoAlt = "Foto profil uji CMS pengganti";

export const e2ePublication = {
  publicId: "uji-publikasi-mandiri",
  kind: "publication",
  title: "Publikasi Mandiri Uji CMS",
  cvYear: 2024,
  publicationYear: 2025,
  venue: "Jurnal Uji CMS",
  volume: "12",
  issue: "3",
  pages: "45–54",
  issn: "1234-5678",
  doi: "10.0000/uji-cms",
  url: "https://example.test/publikasi-uji",
  note: "Catatan publikasi uji CMS",
};

export const e2eAward = {
  publicId: "uji-penghargaan",
  kind: "award",
  title: "Penghargaan Uji CMS",
  giver: "Lembaga Uji CMS",
  year: 2024,
  description: "Keterangan penghargaan uji CMS",
  url: "https://example.test/penghargaan-uji",
};

export const e2eCopyright = {
  publicId: "buku",
  kind: "copyright",
  title: "Hak Cipta Pilihan Uji CMS",
  registrationNumber: "EC002026-UJI",
  registrationDate: "2025-03-04",
  documentType: "Karya tulis",
  url: "https://example.test/hak-cipta-uji",
};

export const e2eEducationOrder = [
  {
    id: "uji-edu-lama",
    degree: "S1 Uji",
    institution: "Kampus Lama Uji CMS",
    startYear: 2001,
    endYear: 2005,
  },
  {
    id: "uji-edu-baru",
    degree: "S2 Uji",
    institution: "Kampus Baru Uji CMS",
    startYear: 2010,
    endYear: 2012,
  },
];

export const e2eCareerOrder = [
  {
    id: "uji-karir-lama",
    role: "Posisi Lama Uji CMS",
    institution: "Instansi Lama Uji CMS",
    startYear: 2001,
    endYear: 2005,
  },
  {
    id: "uji-karir-baru",
    role: "Posisi Baru Uji CMS",
    institution: "Instansi Baru Uji CMS",
    startYear: 2010,
    endYear: 2012,
  },
];

export const e2eTrainingOrder = [
  {
    id: "uji-pelatihan-lama",
    title: "Pelatihan Lama Uji CMS",
    organizer: "Penyelenggara Lama Uji CMS",
    year: 2001,
  },
  {
    id: "uji-pelatihan-baru",
    title: "Pelatihan Baru Uji CMS",
    organizer: "Penyelenggara Baru Uji CMS",
    year: 2012,
  },
];

export const e2eUpdatedProfile = {
  fullName: "Dr. Novelti Sesi Baru, M.Hum.",
  role: "Dosen Bahasa Indonesia Sesi Baru",
  shortBio: "Biografi singkat yang diperbarui melalui CMS.",
};

export const e2eUpdatedEmail = "pembaruan@example.test";
export const e2eUpdatedLink = {
  label: "Tautan Diperbarui Uji",
  url: "https://scholar.example.test/baru",
};

export const e2eSessionWork = {
  publicId: "uji-penelitian-sesi",
  kind: "research",
  title: "Penelitian Sesi Baru Uji CMS",
  cvYear: 2023,
  publicationYear: 2024,
  venue: "Jurnal Sesi Baru Uji",
  url: "https://example.test/sesi-baru",
};

export const stripId = (value: Record<string, unknown>): Record<string, unknown> => {
  const copy = { ...value };
  delete copy.id;
  return copy;
};

export const stripMeta = (value: Record<string, unknown>): Record<string, unknown> => {
  const copy = stripId(value);
  delete copy.createdAt;
  delete copy.updatedAt;
  delete copy.globalType;
  return copy;
};
