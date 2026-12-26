import { connection } from "next/server";
import { getPayload, type Payload } from "payload";
import { cache } from "react";
import type {
  AwardEntry,
  BookEntry,
  CareerEntry,
  CopyrightEntry,
  EducationEntry,
  PortfolioData,
  ProfilePhoto,
  ResearchEntry,
  TrainingEntry,
} from "@/types/portfolio";

const relationId = (value: unknown): string | null => {
  if (typeof value === "number" || typeof value === "string") return String(value);
  if (value && typeof value === "object" && "id" in value) {
    const id = (value as { id?: unknown }).id;
    return typeof id === "number" || typeof id === "string" ? String(id) : null;
  }
  return null;
};

/**
 * Payload returns date fields as ISO strings. Keep the calendar date using the UTC components
 * that the import writes, so the day never shifts with the server or browser timezone.
 */
const toCalendarDate = (value: string | null | undefined): string | undefined => {
  if (value === null || value === undefined) return undefined;
  return value.slice(0, 10);
};

/**
 * Reads fresh CMS content on each incoming request and shares one read within that request.
 * Read errors propagate instead of being replaced with empty data or the JSON fixture.
 */
export const getPortfolio = cache(async (): Promise<PortfolioData> => {
  await connection();
  const { default: config } = await import("@payload-config");
  const payload = await getPayload({ config });
  return readPortfolio(payload);
});

/**
 * Reads the portfolio through the public Payload access rules without falling back to JSON.
 */
export async function readPortfolio(payload: Payload): Promise<PortfolioData> {
  const profileDoc = await payload.findGlobal({
    slug: "profile",
    depth: 0,
    overrideAccess: false,
  });
  const worksResult = await payload.find({
    collection: "works",
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: false,
  });
  // Numeric Payload IDs preserve the insertion order used by the one-time import.
  const works = [...worksResult.docs].sort((a, b) => Number(a.id) - Number(b.id));

  const publicIdByWorkId = new Map<string, string>();
  for (const work of works) {
    publicIdByWorkId.set(String(work.id), work.publicId ?? String(work.id));
  }

  const profileGroup: NonNullable<typeof profileDoc.profile> = profileDoc.profile ?? {};
  const contactGroup: NonNullable<typeof profileDoc.contact> = profileDoc.contact ?? {};

  const photoId = relationId(profileGroup.photo);
  let photo: ProfilePhoto | null = null;
  if (photoId) {
    // A missing relation means the photo was removed; a failed lookup is an error, not an empty photo.
    const media = await payload.findByID({
      collection: "media",
      id: photoId,
      depth: 0,
      overrideAccess: false,
    });
    if (!media) throw new Error(`Profile photo media ${photoId} was not found.`);
    photo = {
      src: media.url ?? "",
      alt: media.alt,
      width: media.width ?? 0,
      height: media.height ?? 0,
    };
  }

  const expertise = (profileGroup.expertise ?? []).map((item, index) => ({
    id: item.id ?? `expertise-${index + 1}`,
    label: item.label,
    ...(item.description !== null && item.description !== undefined ? { description: item.description } : {}),
  }));

  const education: EducationEntry[] = (profileDoc.education ?? []).map((entry, index) => ({
    id: entry.id ?? `education-${index + 1}`,
    degree: entry.degree,
    institution: entry.institution,
    ...(entry.field !== null && entry.field !== undefined ? { field: entry.field } : {}),
    ...(entry.thesis !== null && entry.thesis !== undefined ? { thesis: entry.thesis } : {}),
    ...(entry.advisors && entry.advisors.length > 0 ? { advisors: entry.advisors } : {}),
    startYear: entry.startYear ?? null,
    endYear: entry.endYear ?? null,
  }));

  const career: CareerEntry[] = (profileDoc.career ?? []).map((entry, index) => ({
    id: entry.id ?? `career-${index + 1}`,
    role: entry.role,
    institution: entry.institution ?? null,
    startYear: entry.startYear ?? null,
    endYear: entry.endYear ?? null,
    ...(entry.isCurrent ? { isCurrent: true } : {}),
    ...(entry.note !== null && entry.note !== undefined ? { note: entry.note } : {}),
  }));

  const training: TrainingEntry[] = (profileDoc.training ?? []).map((entry, index) => ({
    id: entry.id ?? `training-${index + 1}`,
    title: entry.title,
    ...(entry.organizer !== null && entry.organizer !== undefined ? { organizer: entry.organizer } : {}),
    year: entry.year ?? null,
  }));

  const featuredWorkIds: string[] = [];
  const seenFeatured = new Set<string>();
  for (const item of profileDoc.featuredWorks ?? []) {
    const id = relationId(item);
    if (!id) continue;
    const publicId = publicIdByWorkId.get(id);
    if (!publicId || seenFeatured.has(publicId)) continue;
    seenFeatured.add(publicId);
    featuredWorkIds.push(publicId);
  }

  const research: ResearchEntry[] = works
    .filter((work) => work.kind === "research" || work.kind === "publication")
    .map((work) => {
      const publicationDate = toCalendarDate(work.publicationDate);
      return {
        id: work.publicId ?? String(work.id),
        title: work.title,
        ...(work.kind === "publication" ? { isSelfPublication: true } : {}),
        ...(work.cvYear !== null && work.cvYear !== undefined ? { cvYear: work.cvYear } : {}),
        ...(work.publicationYear !== null && work.publicationYear !== undefined ? { publicationYear: work.publicationYear } : {}),
        ...(publicationDate !== undefined ? { publicationDate } : {}),
        ...(work.venue !== null && work.venue !== undefined ? { venue: work.venue } : {}),
        ...(work.publisher !== null && work.publisher !== undefined ? { publisher: work.publisher } : {}),
        ...(work.series !== null && work.series !== undefined ? { series: work.series } : {}),
        ...(work.volume !== null && work.volume !== undefined ? { volume: work.volume } : {}),
        ...(work.issue !== null && work.issue !== undefined ? { issue: work.issue } : {}),
        ...(work.pages !== null && work.pages !== undefined ? { pages: work.pages } : {}),
        ...(work.issn !== null && work.issn !== undefined ? { issn: work.issn } : {}),
        ...(work.electronicIssn !== null && work.electronicIssn !== undefined ? { electronicIssn: work.electronicIssn } : {}),
        ...(work.printIssn !== null && work.printIssn !== undefined ? { printIssn: work.printIssn } : {}),
        ...(work.isbn !== null && work.isbn !== undefined ? { isbn: work.isbn } : {}),
        ...(work.doi !== null && work.doi !== undefined ? { doi: work.doi } : {}),
        ...(work.url !== null && work.url !== undefined ? { url: work.url } : {}),
        ...(work.note !== null && work.note !== undefined ? { note: work.note } : {}),
      };
    });

  const books: BookEntry[] = works
    .filter((work) => work.kind === "book")
    .map((work) => ({
      id: work.publicId ?? String(work.id),
      title: work.title,
      ...(work.authors !== null && work.authors !== undefined ? { authors: work.authors } : {}),
      ...(work.publisher !== null && work.publisher !== undefined ? { publisher: work.publisher } : {}),
      ...(work.city !== null && work.city !== undefined ? { city: work.city } : {}),
      ...(work.isbn !== null && work.isbn !== undefined ? { isbn: work.isbn } : {}),
      ...(work.cvYear !== null && work.cvYear !== undefined ? { cvYear: work.cvYear } : {}),
      ...(work.publicationYear !== null && work.publicationYear !== undefined ? { publicationYear: work.publicationYear } : {}),
      ...(work.url !== null && work.url !== undefined ? { url: work.url } : {}),
      ...(work.note !== null && work.note !== undefined ? { note: work.note } : {}),
    }));

  const copyrights: CopyrightEntry[] = works
    .filter((work) => work.kind === "copyright")
    .map((work) => {
      const registrationDate = toCalendarDate(work.registrationDate);
      return {
        id: work.publicId ?? String(work.id),
        title: work.title,
        ...(work.registrationNumber !== null && work.registrationNumber !== undefined
          ? { registrationNumber: work.registrationNumber }
          : {}),
        ...(registrationDate !== undefined ? { registrationDate } : {}),
        ...(work.documentType !== null && work.documentType !== undefined ? { documentType: work.documentType } : {}),
        ...(work.url !== null && work.url !== undefined ? { url: work.url } : {}),
      };
    });

  const awards: AwardEntry[] = works
    .filter((work) => work.kind === "award")
    .map((work) => ({
      id: work.publicId ?? String(work.id),
      title: work.title,
      ...(work.giver !== null && work.giver !== undefined ? { giver: work.giver } : {}),
      ...(work.year !== null && work.year !== undefined ? { year: work.year } : {}),
      ...(work.description !== null && work.description !== undefined ? { description: work.description } : {}),
      ...(work.url !== null && work.url !== undefined ? { url: work.url } : {}),
    }));

  return {
    profile: {
      fullName: profileGroup.fullName ?? "",
      role: profileGroup.role ?? "",
      affiliation: profileGroup.affiliation ?? "",
      shortBio: profileGroup.shortBio ?? "",
      fullBio: profileGroup.fullBio ?? "",
      academicRank: profileGroup.academicRank ?? "",
      rankEffectiveDate: toCalendarDate(profileGroup.rankEffectiveDate) ?? "",
      occupation: profileGroup.occupation ?? "",
      studyProgram: profileGroup.studyProgram ?? "",
      concentration: profileGroup.concentration ?? "",
      expertise,
      photo,
    },
    contact: {
      email: contactGroup.email ?? null,
      academicLinks: (contactGroup.academicLinks ?? []).map((link) => ({
        label: link.label,
        url: link.url,
      })),
    },
    featuredWorkIds,
    education,
    career,
    training,
    research,
    books,
    copyrights,
    awards,
  };
}
