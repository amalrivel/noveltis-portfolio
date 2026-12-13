import type { Metadata } from "next";
import Link from "next/link";
import { formatPostDate, getPosts } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Tulisan · Dr. Novelti, M.Hum.",
  description: "Artikel dan pemikiran Dr. Novelti, M.Hum.",
  alternates: { canonical: "/tulisan/" },
};

export default async function PostsPage() {
  const posts = await getPosts();

  return (
    <main id="konten-utama" tabIndex={-1} className="site-container flex-1 py-7 sm:py-10 md:py-14">
      <h1 className="page-title">Tulisan</h1>
      {posts.length ? (
        <ol className="entry-list mt-8">
          {posts.map((post) => (
            <li key={post.id} className="entry-row">
              <div className="entry-meta">
                {post.publishedAt && <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>}
              </div>
              <div>
                <h2 className="entry-title">
                  <Link href={`/tulisan/${post.slug}/`} className="entry-link">{post.title}</Link>
                </h2>
                {post.summary && <p className="mt-2 max-w-[65ch] text-muted-foreground">{post.summary}</p>}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-6 text-lg">
          Belum ada tulisan yang diterbitkan. Jelajahi{" "}
          <Link href="/karya/" className="entry-link">penelitian dan buku Dr. Novelti</Link>.
        </p>
      )}
    </main>
  );
}
