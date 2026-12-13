import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText, type JSXConvertersFunction } from "@payloadcms/richtext-lexical/react";
import { formatPostDate, getPost } from "@/lib/cms";
import type { Media } from "@/payload-types";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return {
    title: `${post.title} · Dr. Novelti, M.Hum.`,
    description: post.summary || post.title,
    alternates: { canonical: `/tulisan/${post.slug}/` },
  };
}

// Payload can return just the ID when the media relation isn't populated.
function renderImage(image?: Media | number | null) {
  if (!image || typeof image === "number" || !image.url || !image.width || !image.height) return null;
  return (
    <Image src={image.url} alt={image.alt} width={image.width} height={image.height}
      className="mx-auto my-7 h-auto max-w-full rounded-lg" />
  );
}

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: ({ node }) => renderImage(node.value as Media | number),
});

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  return (
    <main id="konten-utama" tabIndex={-1} className="site-container flex-1 py-7 sm:py-10 md:py-14">
      <article className="mx-auto max-w-[68ch] text-lg wrap-anywhere">
        <Link href="/tulisan/" className="entry-link text-base print:hidden">Semua tulisan</Link>
        <h1 className="page-title mt-6">{post.title}</h1>
        {post.publishedAt && (
          <time className="entry-meta mt-4 block" dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
        )}
        {renderImage(post.cover)}
        <RichText data={post.content} converters={converters} className="article-body mt-8" />
      </article>
    </main>
  );
}
