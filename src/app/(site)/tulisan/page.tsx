import type { Metadata } from "next";
import Link from "next/link";
import { formatPostDate, getPublishedPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Tulisan",
};

export default async function TulisanPage({ searchParams }: {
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
