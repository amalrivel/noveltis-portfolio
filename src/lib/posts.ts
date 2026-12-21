import config from "@payload-config";
import { connection } from "next/server";
import { getPayload } from "payload";

export async function getPublishedPosts({ slug, limit = 12, page = 1 }: {
  slug?: string;
  limit?: number;
  page?: number;
} = {}) {
  await connection();
  const payload = await getPayload({ config });

  // Keep the visitor's access policy even when running inside the CMS process.
  return payload.find({
    collection: "posts",
    overrideAccess: false,
    draft: false,
    depth: slug ? 1 : 0,
    where: slug ? { slug: { equals: slug } } : undefined,
    sort: ["-publishedAt", "-id"],
    limit,
    page,
  });
}

const postDate = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "long",
  timeZone: "Asia/Jakarta",
});

export function formatPostDate(date: string) {
  return postDate.format(new Date(date));
}
