import rawPortfolio from "@/data/portfolio.json";
import type {
  AwardEntry,
  BookEntry,
  CareerEntry,
  ContactData,
  CopyrightEntry,
  EducationEntry,
  FeaturedWorkItem,
  PortfolioData,
  ProfileData,
  ResearchEntry,
  TrainingEntry,
} from "@/types/portfolio";

const UNKNOWN_TIME_LABEL = "Tahun belum dikonfirmasi";
export const SITE_NAME = "Dr. Novelti, M.Hum.";

function assertValidEntries<T extends { id: string }>(
  groupName: string,
  entries: T[],
  getTitle: (item: T) => string,
  seenIds: Set<string>
): void {
  for (const entry of entries) {
    if (!entry.id || typeof entry.id !== "string") {
      throw new Error(`Invalid missing id in group "${groupName}".`);
    }
    if (seenIds.has(entry.id)) {
      throw new Error(`Duplicate id "${entry.id}" found in group "${groupName}".`);
    }
    seenIds.add(entry.id);

    const title = getTitle(entry);
    if (!title || typeof title !== "string" || title.trim().length === 0) {
      throw new Error(`Missing required title for "${entry.id}" in group "${groupName}".`);
    }
  }
}

/**
 * Validates required fields, unique IDs, and featured references for JSON imports and tests.
 */
export function getValidatedPortfolio(data: PortfolioData = rawPortfolio): PortfolioData {
  const seenIds = new Set<string>();

  assertValidEntries("education", data.education, (item) => `${item.degree} ${item.institution}`, seenIds);
  assertValidEntries("career", data.career, (item) => item.role, seenIds);
  assertValidEntries("training", data.training, (item) => item.title, seenIds);

  const workIds = new Set<string>();
  const registerWorkIds = <T extends { id: string; title: string }>(group: string, list: T[]) => {
    assertValidEntries(group, list, (item) => item.title, seenIds);
    for (const item of list) {
      workIds.add(item.id);
    }
  };

  registerWorkIds("research", data.research);
  registerWorkIds("books", data.books);
  registerWorkIds("copyrights", data.copyrights);
  registerWorkIds("awards", data.awards ?? []);

  for (const { id, cvYear, publicationYear } of data.research) {
    for (const [field, year] of Object.entries({ cvYear, publicationYear })) {
      if (year != null && (!Number.isInteger(year) || year < 1000 || year > 9999)) {
        throw new Error(`Invalid ${field} for "${id}". Expected a four-digit year.`);
      }
    }
  }

  for (const { id, year } of (data.awards ?? []) as AwardEntry[]) {
    if (year != null && (!Number.isInteger(year) || year < 1000 || year > 9999)) {
      throw new Error(`Invalid year for "${id}". Expected a four-digit year.`);
    }
  }

  const featuredIds = new Set<string>();
  for (const featuredId of data.featuredWorkIds) {
    if (!workIds.has(featuredId)) {
      throw new Error(`Featured work reference "${featuredId}" does not match any work entry.`);
    }
    if (featuredIds.has(featuredId)) {
      throw new Error(`Duplicate featured work reference "${featuredId}".`);
    }
    featuredIds.add(featuredId);
  }

  return data;
}

/**
 * Sorts a copy of items descending by numeric sort key, keeping unknown values at the end
 * and preserving original source order on ties.
 */
export function sortByNewest<T>(items: T[], getSortKey: (item: T) => number | null): T[] {
  return items
    .map((item, index) => ({ item, index, key: getSortKey(item) }))
    .sort((a, b) => {
      if (a.key === null && b.key === null) return a.index - b.index;
      if (a.key === null) return 1;
      if (b.key === null) return -1;
      if (b.key !== a.key) return b.key - a.key;
      return a.index - b.index;
    })
    .map((entry) => entry.item);
}

/**
 * Formats a start/end year range without assuming an active "sekarang" status unless confirmed.
 */
export function formatYearRange(
  startYear?: number | null,
  endYear?: number | null,
  isCurrent?: boolean
): string {
  if (typeof startYear === "number" && typeof endYear === "number") {
    return `${startYear}–${endYear}`;
  }
  if (typeof startYear === "number") {
    return isCurrent ? `${startYear}–sekarang` : `Mulai ${startYear}`;
  }
  if (typeof endYear === "number") {
    return `Selesai ${endYear}`;
  }
  return UNKNOWN_TIME_LABEL;
}

export function formatSingleYear(year?: number | null): string {
  return typeof year === "number" ? String(year) : UNKNOWN_TIME_LABEL;
}

/**
 * Parses an ISO date string (YYYY-MM-DD) into a numeric timestamp for sorting, or null if invalid.
 */
export function parseDateTimestamp(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const parsed = Date.parse(dateStr);
  return Number.isNaN(parsed) ? null : parsed;
}

export function formatIndonesianDate(dateStr?: string | null): string {
  const ts = parseDateTimestamp(dateStr);
  if (ts === null) return UNKNOWN_TIME_LABEL;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(ts));
}

/**
 * Allows only safe http/https URLs for external links from data.
 */
export function getSafeExternalUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/** Uses the site name when the CMS profile has no name yet. */
export function getSiteDisplayName(profile: Pick<ProfileData, "fullName">): string {
  return profile.fullName.trim() || SITE_NAME;
}

export function getSiteTitle(profile: Pick<ProfileData, "fullName" | "role">): string {
  const name = getSiteDisplayName(profile);
  const role = profile.role.trim();
  return role ? `${name} · ${role}` : name;
}

export interface VisibleContact {
  email: string | null;
  academicLinks: Array<{ label: string; url: string }>;
}

/** Keeps only contact channels that are safe to render for visitors. */
export function getVisibleContact(contact: ContactData): VisibleContact {
  const email = contact.email?.trim() || null;
  const academicLinks = (contact.academicLinks ?? []).flatMap((link) => {
    const label = link.label.trim();
    const url = getSafeExternalUrl(link.url);
    return label && url ? [{ label, url }] : [];
  });
  return { email, academicLinks };
}

export function getSortedEducation(entries: EducationEntry[]): EducationEntry[] {
  return sortByNewest(entries, (item) => item.endYear ?? item.startYear ?? null);
}

export function getSortedCareer(entries: CareerEntry[]): CareerEntry[] {
  return sortByNewest(entries, (item) => item.endYear ?? item.startYear ?? null);
}

export function getSortedTraining(entries: TrainingEntry[]): TrainingEntry[] {
  return sortByNewest(entries, (item) => item.year ?? null);
}

export function getSortedResearch(entries: ResearchEntry[]): ResearchEntry[] {
  // The CV year governs archive order even if the publication appeared in a different year.
  return sortByNewest(entries, (item) => item.cvYear ?? item.publicationYear ?? null);
}

export function getSortedBooks(entries: BookEntry[]): BookEntry[] {
  return sortByNewest(entries, (item) => item.publicationYear ?? null);
}

export function getSortedCopyrights(entries: CopyrightEntry[]): CopyrightEntry[] {
  return sortByNewest(entries, (item) => parseDateTimestamp(item.registrationDate));
}

export function getSortedAwards(entries: AwardEntry[]): AwardEntry[] {
  return sortByNewest(entries, (item) => item.year ?? null);
}

// Fixed DOM targets present on the works archive and profile pages.
const FIXED_PAGE_IDS = new Set([
  "awal-halaman",
  "konten-utama",
  "daftar-isi-karya",
  "judul-penelitian",
  "judul-buku",
  "judul-hak-cipta",
  "penelitian",
  "buku",
  "hak-cipta",
]);

const FRAGMENT_NAMESPACE = "karya-";

/**
 * Maps public IDs to DOM IDs with a stable per-ID rule, so shared fragments never change when
 * other works are added, removed, or reordered. IDs that collide with fixed page targets or
 * already use the namespace prefix are prefixed, keeping every mapped ID unique.
 */
export function getArchiveWorkAnchors(publicIds: string[]): Map<string, string> {
  const anchors = new Map<string, string>();
  for (const publicId of publicIds) {
    const anchor =
      FIXED_PAGE_IDS.has(publicId) || publicId.startsWith(FRAGMENT_NAMESPACE)
        ? `${FRAGMENT_NAMESPACE}${publicId}`
        : publicId;
    anchors.set(publicId, anchor);
  }
  return anchors;
}

/** Awards live on the profile page; other featured works link into the works archive. */
export function getFeaturedWorkHref(
  item: Pick<FeaturedWorkItem, "id" | "category" | "anchorId">,
): string {
  const anchor = item.anchorId ?? getArchiveWorkAnchors([item.id]).get(item.id) ?? item.id;
  return item.category === "penghargaan" ? `/profil/#${anchor}` : `/karya/#${anchor}`;
}

/**
 * Resolves up to 3 featured work items in editorial order by stable ID.
 */
export function getFeaturedWorks(data: PortfolioData): FeaturedWorkItem[] {
  const lookup = new Map<string, FeaturedWorkItem>();
  const anchors = getArchiveWorkAnchors(
    [...data.research, ...data.books, ...data.copyrights, ...(data.awards ?? [])].map((item) => item.id),
  );

  for (const item of data.research) {
    lookup.set(item.id, {
      id: item.id,
      anchorId: anchors.get(item.id) ?? item.id,
      category: "penelitian",
      categoryLabel: item.isSelfPublication ? "Publikasi mandiri" : "Penelitian",
      title: item.title,
      periodLabel: formatSingleYear(item.publicationYear ?? item.cvYear),
      subtitle: item.venue ?? item.note,
    });
  }

  for (const item of data.books) {
    lookup.set(item.id, {
      id: item.id,
      anchorId: anchors.get(item.id) ?? item.id,
      category: "buku",
      categoryLabel: "Buku",
      title: item.title,
      periodLabel: formatSingleYear(item.publicationYear),
      subtitle: [item.publisher, item.isbn ? `ISBN ${item.isbn}` : null].filter(Boolean).join(" · ") || item.note,
    });
  }

  for (const item of data.copyrights) {
    lookup.set(item.id, {
      id: item.id,
      anchorId: anchors.get(item.id) ?? item.id,
      category: "hak-cipta",
      categoryLabel: "Hak cipta",
      title: item.title,
      periodLabel: formatIndonesianDate(item.registrationDate),
      subtitle: item.registrationNumber ? `Nomor pencatatan: ${item.registrationNumber}` : undefined,
    });
  }

  for (const item of data.awards ?? []) {
    lookup.set(item.id, {
      id: item.id,
      anchorId: anchors.get(item.id) ?? item.id,
      category: "penghargaan",
      categoryLabel: "Penghargaan",
      title: item.title,
      periodLabel: formatSingleYear(item.year),
      subtitle: [item.giver, item.description].filter(Boolean).join(" · ") || undefined,
    });
  }

  const uniqueFeaturedIds = [...new Set(data.featuredWorkIds)];
  return uniqueFeaturedIds
    .slice(0, 3)
    .map((id) => lookup.get(id))
    .filter((item): item is FeaturedWorkItem => Boolean(item));
}
