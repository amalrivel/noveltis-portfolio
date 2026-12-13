import config from "@payload-config";
import { getPayload } from "payload";
import { cache } from "react";

// Share reads within a single render, including the header and page metadata.
export const getContact = cache(async () => {
  const cms = await getPayload({ config });
  const { email, linkedin, scholar, sinta } = await cms.findGlobal({
    slug: "contact", overrideAccess: false,
  });
  const links = [
    { label: "LinkedIn", url: linkedin },
    { label: "Google Scholar", url: scholar },
    { label: "SINTA", url: sinta },
  ].filter((link): link is { label: string; url: string } => Boolean(link.url));
  return email || links.length ? { email, links } : null;
});

// Local API calls bypass access control by default. Always use the anonymous reader's permissions.
const publicPosts = {
  collection: "posts",
  overrideAccess: false,
  draft: false,
  sort: "-publishedAt",
} as const;

export async function getPosts(limit?: number) {
  const cms = await getPayload({ config });
  const result = await cms.find({
    ...publicPosts,
    depth: 0,
    limit,
    pagination: Boolean(limit),
    select: { title: true, summary: true, slug: true, publishedAt: true, updatedAt: true },
  });
  return result.docs;
}

export const getPost = cache(async (slug: string) => {
  const cms = await getPayload({ config });
  const result = await cms.find({
    ...publicPosts, where: { slug: { equals: slug } }, limit: 1, depth: 1,
  });
  return result.docs[0];
});

export function formatPostDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" });
}
