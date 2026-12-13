import type { MetadataRoute } from "next";

import { getPosts } from "@/lib/cms";

export const dynamic = "force-dynamic";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://novelti.example").replace(/\/+$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  return [
    {
      url: `${siteUrl}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteUrl}/profil/`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/karya/`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    { url: `${siteUrl}/tulisan/` },
    ...posts.map((post) => ({
      url: `${siteUrl}/tulisan/${post.slug}/`,
      lastModified: post.updatedAt,
    })),
  ];
}
