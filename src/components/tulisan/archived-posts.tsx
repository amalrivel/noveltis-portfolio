import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { RichText, type JSXConvertersFunction } from "@payloadcms/richtext-lexical/react";
import { cache } from "react";
import type { Media } from "@/payload-types";
import { formatPostDate, getPublishedPosts } from "@/lib/posts";

// Archived public post views kept outside the route entry points while Tulisan is hidden for the MVP.
const getPost = cache(async (slug: string) => {
  const { docs: [post] } = await getPublishedPosts({ slug, limit: 1 });
  return post;
});

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: ({ node }) => {
    const media = node.value as Media | number | null;
    if (!media || typeof media !== "object" || !media.url) return null;
    if (media.mimeType?.startsWith("image/") && media.width && media.height) {
      return <Image src={media.url} width={media.width} height={media.height} alt={media.alt} className="h-auto max-w-full" />;
    }
    return <a href={media.url}>{media.filename || media.alt}</a>;
  },
});

export const tulisanPageMetadata: Metadata = {
  title: "Tulisan",
};

type PostProps = { params: Promise<{ slug: string }> };

export async function archivedPostMetadata({ params }: PostProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return {
    title: post.title,
    alternates: { canonical: `/tulisan/${encodeURIComponent(slug)}/` },
  };
}

export async function ArchivedPostPage({ params }: PostProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <main id="konten-utama" tabIndex={-1} className="site-container flex-1 py-7 sm:py-10 md:py-14">
      <article className="mx-auto max-w-[68ch]">
        <Link href="/tulisan/" className="entry-link inline-flex min-h-11 items-center">Semua tulisan</Link>
        <h1 className="page-title mt-3">{post.title}</h1>
        {post.publishedAt && (
          <time className="entry-meta mt-3 block" dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
        )}
        <RichText
          data={post.body}
          converters={converters}
          className="mt-7 space-y-4 text-lg leading-relaxed [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_h2]:font-serif [&_h2]:text-2xl [&_h3]:font-serif [&_h3]:text-xl [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
        />
      </article>
    </main>
  );
}

export async function ArchivedPostsPage({ searchParams }: {
  searchParams: Promise<{ halaman?: string | string[] }>;
}) {
  const { halaman } = await searchParams;
  const requestedPage = Number(halaman);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const result = await getPublishedPosts({ page });

  return (
    <main id="konten-utama" tabIndex={-1} className="site-container flex-1 py-7 sm:py-10 md:py-14">
      <h1 className="page-title">Tulisan</h1>
      {result.docs.length ? (
        <ul className="entry-list mt-6 max-w-[68ch]">
          {result.docs.map((post) => (
            <li key={post.id} className="entry-row">
              {post.publishedAt && (
                <time className="entry-meta" dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
              )}
              <h2 className="entry-title">
                <Link className="entry-link" href={`/tulisan/${encodeURIComponent(post.slug)}/`}>{post.title}</Link>
              </h2>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-muted-foreground">
          {result.totalDocs ? "Tidak ada tulisan di halaman ini." : "Belum ada tulisan terbit."}
        </p>
      )}
      {result.totalPages > 1 && (
        <nav aria-label="Halaman tulisan" className="mt-6 flex gap-6">
          {page > result.totalPages ? (
            <Link className="entry-link inline-flex min-h-11 items-center" href="/tulisan/">Halaman pertama</Link>
          ) : result.prevPage && (
            <Link className="entry-link inline-flex min-h-11 items-center" href={`/tulisan/?halaman=${result.prevPage}`}>Sebelumnya</Link>
          )}
          {result.nextPage && (
            <Link className="entry-link inline-flex min-h-11 items-center" href={`/tulisan/?halaman=${result.nextPage}`}>Berikutnya</Link>
          )}
        </nav>
      )}
    </main>
  );
}
