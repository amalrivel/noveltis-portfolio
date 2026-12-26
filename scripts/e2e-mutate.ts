import type { Payload } from "payload";
import { assertRunId, e2eRunIdEnv, resolveE2ERuntime, type E2ERuntime } from "./e2e-fixtures";

const relationId = (value: unknown): string | null => {
  if (typeof value === "number" || typeof value === "string") return String(value);
  if (value && typeof value === "object" && "id" in value) {
    const id = (value as { id?: unknown }).id;
    return typeof id === "number" || typeof id === "string" ? String(id) : null;
  }
  return null;
};

const asRelationId = (value: string): string | number => (/^\d+$/.test(value) ? Number(value) : value);
const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};

const findWorkByPublicId = async (payload: Payload, publicId: string) => {
  const result = await payload.find({
    collection: "works",
    where: { publicId: { equals: publicId } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  return result.docs[0] ?? null;
};

const restoreBaseline = async (payload: Payload, runtime: E2ERuntime) => {
  const baselinePublicIds = new Set(runtime.baselineWorks.map((record) => String(record.data.publicId)));
  const currentWorks = await payload.find({
    collection: "works",
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  });
  for (const work of currentWorks.docs) {
    if (!baselinePublicIds.has(String(work.publicId ?? ""))) {
      await payload.delete({ collection: "works", id: work.id, depth: 0, overrideAccess: true });
    }
  }

  for (const record of runtime.baselineWorks) {
    const existing = await findWorkByPublicId(payload, String(record.data.publicId));
    if (existing) {
      await payload.update({
        collection: "works",
        id: existing.id,
        data: record.data as never,
        depth: 0,
        overrideAccess: true,
      });
    } else {
      await payload.create({
        collection: "works",
        data: record.data as never,
        depth: 0,
        overrideAccess: true,
      });
    }
  }

  const restoredWorks = await payload.find({
    collection: "works",
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  });
  const currentIdByPublicId = new Map<string, string | number>();
  for (const doc of restoredWorks.docs) {
    const publicId = String(doc.publicId ?? doc.id);
    currentIdByPublicId.set(publicId, doc.id);
  }
  const publicIdBySourceId = new Map(
    runtime.baselineWorks.map((record) => [String(record.sourceId), String(record.data.publicId)]),
  );
  const featuredWorkIds = (Array.isArray(runtime.baselineProfile.featuredWorks)
    ? runtime.baselineProfile.featuredWorks
    : [])
    .map((item) => {
      const sourceId = relationId(item);
      if (!sourceId) return null;
      const publicId = publicIdBySourceId.get(sourceId) ?? sourceId;
      return currentIdByPublicId.get(publicId);
    })
    .filter((id): id is string | number => id !== undefined);

  await payload.updateGlobal({
    slug: "profile",
    depth: 0,
    overrideAccess: true,
    data: {
      profile: runtime.baselineProfile.profile,
      contact: runtime.baselineProfile.contact,
      education: runtime.baselineProfile.education,
      career: runtime.baselineProfile.career,
      training: runtime.baselineProfile.training,
      featuredWorks: featuredWorkIds,
    } as never,
  });
};

const updateProfile = async (payload: Payload, argument: string | undefined) => {
  if (!argument) throw new Error("update-profile requires a JSON argument.");
  const patch = asRecord(JSON.parse(argument));
  const current = await payload.findGlobal({ slug: "profile", depth: 0, overrideAccess: true }) as unknown as Record<string, unknown>;
  const data: Record<string, unknown> = {};

  if (patch.profile !== undefined) {
    data.profile = { ...asRecord(current.profile), ...asRecord(patch.profile) };
  }
  if (patch.contact !== undefined) {
    data.contact = { ...asRecord(current.contact), ...asRecord(patch.contact) };
  }
  for (const field of ["education", "career", "training"] as const) {
    if (patch[field] !== undefined) data[field] = patch[field];
  }
  if (patch.featuredWorkIds !== undefined) {
    if (!Array.isArray(patch.featuredWorkIds) || patch.featuredWorkIds.some((id) => typeof id !== "string")) {
      throw new Error("featuredWorkIds must be an array of public ID strings.");
    }
    const works = await payload.find({
      collection: "works",
      depth: 0,
      limit: 0,
      pagination: false,
      overrideAccess: true,
    });
    const idByPublicId = new Map(works.docs.map((doc) => [String(doc.publicId ?? doc.id), doc.id]));
    const ids = (patch.featuredWorkIds as string[]).map((publicId) => {
      const id = idByPublicId.get(publicId);
      if (id === undefined) throw new Error(`Featured work "${publicId}" was not found.`);
      return id;
    });
    data.featuredWorks = ids;
  }

  await payload.updateGlobal({
    slug: "profile",
    depth: 0,
    overrideAccess: true,
    data: data as never,
  });
};

const setPhoto = async (payload: Payload, runtime: E2ERuntime, target: string | undefined) => {
  const current = await payload.findGlobal({ slug: "profile", depth: 0, overrideAccess: true }) as unknown as Record<string, unknown>;
  const photo = target === "baseline"
    ? asRelationId(runtime.baselinePhotoId)
    : target === "alternate"
      ? asRelationId(runtime.alternatePhotoId)
      : target === "none"
        ? null
        : undefined;
  if (photo === undefined) throw new Error(`Unknown photo target: ${target ?? "(missing)"}.`);
  await payload.updateGlobal({
    slug: "profile",
    depth: 0,
    overrideAccess: true,
    data: { profile: { ...asRecord(current.profile), photo } } as never,
  });
};

const clearPortfolio = async (payload: Payload) => {
  const works = await payload.find({
    collection: "works",
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  });
  for (const work of works.docs) {
    await payload.delete({ collection: "works", id: work.id, depth: 0, overrideAccess: true });
  }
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
    } as never,
  });
};

async function main() {
  const runId = process.argv[2];
  const operation = process.argv[3];
  const argument = process.argv[4];
  if (!runId || !operation) {
    throw new Error("Usage: bun scripts/e2e-mutate.ts <runId> <operation> [json-argument]");
  }
  // Require the active Playwright run identity before touching any target directory.
  const envRunId = process.env[e2eRunIdEnv];
  if (!envRunId) throw new Error(`Missing ${e2eRunIdEnv} run identity.`);
  const activeRunId = assertRunId(envRunId);
  if (runId !== activeRunId) {
    throw new Error(`E2E run identity mismatch: argument "${runId}" does not match ${e2eRunIdEnv}.`);
  }
  // Validate the private run identity and paths before Payload can touch any database.
  const { runtime, databaseUrl, mediaDir } = await resolveE2ERuntime(activeRunId);

  Object.assign(process.env, {
    DATABASE_URL: databaseUrl,
    PAYLOAD_SECRET: runtime.secret,
    PAYLOAD_MEDIA_DIR: mediaDir,
    PORTFOLIO_IMPORT_TRANSACTIONS: "0",
    NODE_ENV: "development",
    CMS_SKIP_SCHEMA_PUSH: "1",
    PAYLOAD_MIGRATING: "false",
    PAYLOAD_DROP_DATABASE: "false",
    DISABLE_PAYLOAD_HMR: "true",
  });

  const { getPayload } = await import("payload");
  const { default: config } = await import("../src/payload.config");
  const schema = await config;
  schema.typescript.autoGenerate = false;
  let payload: Payload | null = null;
  try {
    payload = await getPayload({ config: schema, disableOnInit: true });
    if (operation === "reset") {
      await restoreBaseline(payload, runtime);
    } else if (operation === "update-profile") {
      await updateProfile(payload, argument);
    } else if (operation === "set-photo") {
      await setPhoto(payload, runtime, argument);
    } else if (operation === "create-work") {
      if (!argument) throw new Error("create-work requires a JSON argument.");
      await payload.create({
        collection: "works",
        data: JSON.parse(argument) as never,
        depth: 0,
        overrideAccess: true,
      });
    } else if (operation === "delete-work") {
      if (!argument) throw new Error("delete-work requires a public ID.");
      const existing = await findWorkByPublicId(payload, argument);
      if (!existing) throw new Error(`Work "${argument}" was not found.`);
      await payload.delete({ collection: "works", id: existing.id, depth: 0, overrideAccess: true });
    } else if (operation === "clear") {
      await clearPortfolio(payload);
    } else {
      throw new Error(`Unknown operation: ${operation}`);
    }
  } finally {
    if (payload) await payload.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
