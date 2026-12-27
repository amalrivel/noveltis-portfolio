import { APIError, type CollectionConfig, type Payload, type Where } from "payload";
import { canManagePortfolio, isMvpRole } from "./Users";

/** Request context key used by the one-time import to track filenames written before commit. */
export const TRACK_IMPORTED_MEDIA_CONTEXT_KEY = "noveltis:track-imported-media-files";

const relationId = (value: unknown): string | null => {
  if (typeof value === "number" || typeof value === "string") return String(value);
  if (value && typeof value === "object" && "id" in value) {
    const id = (value as { id?: unknown }).id;
    return typeof id === "number" || typeof id === "string" ? String(id) : null;
  }
  return null;
};

const isNonBlankText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// Mirrors shouldReupload/parseUploadEditsFromReqOrIncomingData in Payload's generateFileData:
// crop/resize or a changed focal point rewrites the stored file without a new req.file.
function willRewriteFileFromUploadEdits(req: { query?: Record<string, unknown> }, data: Record<string, unknown>): boolean {
  const queryEdits = isRecord(req.query?.uploadEdits) ? { ...req.query.uploadEdits } : {};
  const uploadEdits = !queryEdits.focalPoint && data.focalX && data.focalY
    ? { ...queryEdits, focalPoint: { x: data.focalX, y: data.focalY } }
    : queryEdits;
  if (uploadEdits.crop || uploadEdits.heightInPixels || uploadEdits.widthInPixels) return true;
  if (!uploadEdits.focalPoint) return false;
  const focalPoint = uploadEdits.focalPoint as { x?: unknown; y?: unknown };
  const currentFocalX = "focalX" in data && data.focalX;
  const currentFocalY = "focalY" in data && data.focalY;
  return !(focalPoint.x === currentFocalX && focalPoint.y === currentFocalY);
}

function containsMediaReference(value: unknown, id: string): boolean {
  if (Array.isArray(value)) return value.some((child) => containsMediaReference(child, id));
  if (!value || typeof value !== "object") return false;
  const node = value as Record<string, unknown>;
  if (node.type === "upload" && relationId(node.value) === id) return true;
  return Object.values(node).some((child) => containsMediaReference(child, id));
}

interface MediaTarget {
  id: number | string;
  purpose?: string | null;
  alt?: string | null;
  mimeType?: string | null;
  filename?: string | null;
}

async function getMediaReferences(payload: Payload, id: string) {
  const profile = await payload.findGlobal({ slug: "profile", depth: 0, overrideAccess: true }) as {
    profile?: { photo?: unknown } | null;
  };
  const inProfile = relationId(profile.profile?.photo) === id;
  if (!payload.collections.posts) return { inProfile, inPosts: false };

  const current = await payload.find({
    collection: "posts",
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  });
  if (current.docs.some((post) => containsMediaReference((post as { body?: unknown }).body, id))) {
    return { inProfile, inPosts: true };
  }

  // Draft-only articles live in the versions table until published.
  const drafts = await payload.find({
    collection: "posts",
    depth: 0,
    draft: true,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  });
  if (drafts.docs.some((post) => containsMediaReference((post as { body?: unknown }).body, id))) {
    return { inProfile, inPosts: true };
  }

  // Older versions remain restorable, so their upload references still need the file.
  const versions = await payload.findVersions({
    collection: "posts",
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  });
  const inVersion = versions.docs.some((doc) =>
    containsMediaReference((doc as { version?: { body?: unknown } }).version?.body, id),
  );
  return { inProfile, inPosts: inVersion };
}

async function findTargetMedia(
  req: { payload: Payload },
  args: { id?: number | string; where?: Where },
): Promise<MediaTarget[]> {
  if (args.id !== undefined && args.id !== null) {
    const doc = await req.payload.findByID({
      collection: "media",
      id: args.id,
      depth: 0,
      overrideAccess: true,
    });
    return [doc];
  }
  if (!args.where) {
    // Without a target the hook cannot prove the operation is safe, so stop before any write.
    throw new APIError("Target media tidak dapat ditentukan.", 400);
  }
  const result = await req.payload.find({
    collection: "media",
    where: args.where,
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  });
  return result.docs;
}

async function validateMediaTargets({
  req,
  docs,
  data,
  file,
  operation,
}: {
  req: { payload: Payload; user?: { role?: unknown } | null; query?: Record<string, unknown> };
  docs: MediaTarget[];
  data: Record<string, unknown>;
  file: { mimetype?: string } | undefined;
  operation: "update" | "delete";
}) {
  if (docs.length === 0) return;
  const isOwner = req.user?.role === "owner";

  if (isOwner) {
    const hasNonProfile = docs.some((doc) => doc.purpose !== "profile");
    if (operation === "delete" && hasNonProfile) {
      throw new APIError("Pemilik hanya dapat menghapus foto profil.", 403);
    }
    if (operation === "update" && hasNonProfile) {
      throw new APIError("Pemilik hanya dapat mengubah foto profil.", 403);
    }
    if (operation === "update" && file && !file.mimetype?.startsWith("image/")) {
      throw new APIError("Foto profil harus berupa gambar.", 400);
    }
  }

  if (operation === "update") {
    if (data.purpose !== undefined) {
      const nextPurpose = data.purpose ?? null;
      if (docs.some((doc) => (doc.purpose ?? null) !== nextPurpose)) {
        throw new APIError("Penanda tujuan media tidak dapat diubah.", 400);
      }
    }

    const rewritesFile = Boolean(file) || willRewriteFileFromUploadEdits(req, data);
    if (rewritesFile) {
      for (const doc of docs) {
        const effectiveAlt = data.alt !== undefined ? data.alt : doc.alt;
        if (!isNonBlankText(effectiveAlt)) {
          throw new APIError("Teks alternatif media wajib diisi.", 400);
        }
      }
    }

    for (const doc of docs) {
      const references = await getMediaReferences(req.payload, String(doc.id));
      if (rewritesFile && references.inPosts) {
        throw new APIError("Media masih digunakan oleh Tulisan.", 409);
      }
      if (references.inProfile) {
        const effectiveMime = file?.mimetype
          ?? (typeof data.mimeType === "string" ? data.mimeType : doc.mimeType);
        if (!effectiveMime?.startsWith("image/")) {
          throw new APIError("Foto profil harus berupa gambar.", 400);
        }
        const effectiveAlt = data.alt !== undefined ? data.alt : doc.alt;
        if (!isNonBlankText(effectiveAlt)) {
          throw new APIError("Media foto profil wajib memiliki teks alternatif.", 400);
        }
      }
    }
    return;
  }

  for (const doc of docs) {
    const references = await getMediaReferences(req.payload, String(doc.id));
    if (references.inProfile || references.inPosts) {
      throw new APIError("Media masih digunakan oleh konten lain.", 409);
    }
  }
}

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Media", plural: "Media" },
  admin: {
    group: "Konten",
    useAsTitle: "alt",
    description: "Kumpulan foto dan berkas situs. Melepas foto dari Profil tidak menghapus berkas di sini; menghapus berkas permanen hanya dapat dilakukan bila tidak sedang dipakai.",
  },
  access: {
    read: () => true,
    create: canManagePortfolio,
    update: canManagePortfolio,
    delete: canManagePortfolio,
  },
  hooks: {
    // Reject invalid owner/shared-file operations before Payload deletes old files in update/delete.
    beforeOperation: [
      async ({ args, operation, overrideAccess, req }) => {
        if (operation !== "update" && operation !== "delete") return args;
        if (!overrideAccess && !isMvpRole(req.user?.role)) return args;
        const input = args as { id?: number | string; where?: Where; data?: Record<string, unknown> };
        const docs = await findTargetMedia(req, input);
        await validateMediaTargets({
          req,
          docs,
          data: operation === "update" ? (input.data ?? {}) : {},
          file: operation === "update" ? req.file ?? undefined : undefined,
          operation,
        });
        return args;
      },
    ],
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (operation === "create") {
          if (typeof data.filename === "string") {
            const tracked = req.context?.[TRACK_IMPORTED_MEDIA_CONTEXT_KEY];
            if (tracked instanceof Set) tracked.add(data.filename);
          }
          if (req.user?.role === "owner") {
            if (typeof data.mimeType !== "string" || !data.mimeType.startsWith("image/")) {
              throw new APIError("Foto profil harus berupa gambar.", 400);
            }
            // Only owner-created uploads are tagged; legacy media keeps its empty purpose.
            data.purpose = "profile";
          }
          return data;
        }

        if (operation === "update") {
          const previousPurpose = originalDoc?.purpose ?? null;
          if (data.purpose !== undefined && (data.purpose ?? null) !== previousPurpose) {
            throw new APIError("Penanda tujuan media tidak dapat diubah.", 400);
          }
          data.purpose = previousPurpose ?? undefined;
          if (req.user?.role === "owner") {
            if (originalDoc?.purpose !== "profile") {
              throw new APIError("Pemilik hanya dapat mengubah foto profil.", 403);
            }
            if (typeof data.mimeType === "string" && !data.mimeType.startsWith("image/")) {
              throw new APIError("Foto profil harus berupa gambar.", 400);
            }
          }
        }
        return data;
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const media = await req.payload.findByID({
          collection: "media",
          id,
          depth: 0,
          overrideAccess: true,
        });
        await validateMediaTargets({
          req,
          docs: [media],
          data: {},
          file: undefined,
          operation: "delete",
        });
      },
    ],
  },
  fields: [
    {
      name: "alt",
      label: "Teks alternatif",
      type: "text",
      required: true,
      admin: { description: "Wajib diisi. Jelaskan isi gambar dalam satu kalimat untuk pembaca layar." },
    },
    {
      name: "purpose",
      label: "Tujuan",
      type: "select",
      options: [{ label: "Foto profil", value: "profile" }],
      admin: {
        readOnly: true,
        description: "Diisi otomatis untuk unggahan baru Pemilik. Media lama tidak ditandai otomatis. Pemilik hanya dapat mengubah atau menghapus media dengan Tujuan Foto profil sesuai perlindungan yang berlaku; Administrator memiliki kewenangan berbeda.",
      },
    },
  ],
  upload: true,
};
