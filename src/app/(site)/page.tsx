import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CopyEmailButton } from "@/components/layout/copy-email-button";
import { getContact, getPosts } from "@/lib/cms";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getFeaturedWorks, getValidatedPortfolio } from "@/lib/academic-works";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dr. Novelti, M.Hum. · Dosen Bahasa Indonesia",
  description:
    "Beranda akademik Dr. Novelti, M.Hum.: bidang kepakaran, biografi singkat, dan karya pilihan.",
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const data = getValidatedPortfolio();
  const { profile } = data;
  const [contact, posts] = await Promise.all([getContact(), getPosts(3)]);
  const featuredWorks = getFeaturedWorks(data);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    jobTitle: profile.role,
    affiliation: {
      "@type": "Organization",
      name: profile.affiliation,
    },
    ...(contact?.email ? { email: `mailto:${contact.email}` } : {}),
  };

  return (
    <main
      id="konten-utama"
      tabIndex={-1}
      className="site-container flex-1 py-7 sm:py-10 md:py-14"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className={cn(
        "grid items-start gap-x-4 md:grid-cols-[minmax(0,1fr)_11.5rem] md:grid-rows-[auto_auto_1fr] md:gap-x-10 lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-x-14",
        profile.photo ? "grid-cols-[minmax(0,1fr)_auto]" : "grid-cols-[auto_minmax(0,1fr)]",
      )}>
        <h1
          className={cn(
            "page-title md:col-span-1",
            profile.photo ? "col-start-1 row-start-1 self-end md:self-start" : "col-span-2",
          )}
        >
          {profile.fullName}
        </h1>
        <div className="row-start-2 mt-3 md:col-start-1">
          <p className="font-serif text-lg leading-snug text-primary italic sm:text-xl md:text-2xl">
            {profile.role}
          </p>
          <p className="mt-1 text-[0.9375rem] leading-snug text-balance text-muted-foreground sm:text-base md:text-lg">
            {profile.affiliation}
          </p>
        </div>
        <div className="col-span-2 row-start-3 md:col-span-1">
          <p className="mt-5 max-w-[68ch] text-[1.0625rem] leading-relaxed md:text-lg">
            {profile.shortBio}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 md:mt-7">
            <Link
              href="/karya/"
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-11 gap-2 rounded-md text-base focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-ring",
              )}
            >
              Telusuri karya
              <ArrowRight
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover/button:translate-x-0.5"
              />
            </Link>
            <Link
              href="/profil/"
              className="entry-link inline-flex min-h-11 items-center font-medium"
            >
              Lihat profil
            </Link>
          </div>
        </div>

        {profile.photo ? (
          <Image
            src={profile.photo.src}
            alt={profile.photo.alt}
            width={profile.photo.width}
            height={profile.photo.height}
            className="col-start-2 row-span-2 row-start-1 aspect-4/5 w-[clamp(5rem,23vw,8.5rem)] self-center rounded-xl border border-border object-cover md:row-span-3 md:w-full"
          />
        ) : (
          <div
            aria-hidden="true"
            className="relative col-start-1 row-start-2 mt-3 grid size-11 place-items-center rounded-lg border border-border bg-card font-serif text-[1.75rem] leading-none text-primary italic md:col-start-2 md:row-span-3 md:row-start-1 md:mt-0 md:aspect-4/5 md:h-auto md:w-full md:self-center md:rounded-xl md:text-[6.5rem] lg:text-[7.5rem] md:before:absolute md:before:inset-3 md:before:rounded-lg md:before:border md:before:border-primary/25"
          >
            N
          </div>
        )}
      </section>

      <Card role="region" aria-labelledby="karya-pilihan" className="mt-10 gap-3 rounded-[0.875rem] border border-border bg-card py-5 shadow-none ring-0 md:mt-14 md:gap-4 md:py-6">
        <CardHeader className="flex flex-wrap items-center justify-between gap-x-4 gap-y-0 px-4 md:px-7">
          <CardTitle>
            <h2 id="karya-pilihan" className="section-title">Karya pilihan</h2>
          </CardTitle>
          <Link
            href="/karya/"
            className="entry-link inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-medium whitespace-nowrap sm:gap-2 sm:text-base"
          >
            Semua karya
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </CardHeader>

        <CardContent className="px-4 md:px-7">
          {featuredWorks.length > 0 ? (
            <ul className="entry-list mt-0 border-b-0">
              {featuredWorks.map((work) => (
                <li
                  key={work.id}
                  className="entry-row px-0 last:pb-1"
                >
                  <span className="entry-meta">
                    {work.categoryLabel} · {work.periodLabel}
                  </span>
                  <div>
                    <h3 className="entry-title">
                      {/* Native navigation gives the archive entry focus and activates :target. */}
                      <a
                        href={`/karya/#${work.id}`}
                        className="entry-link"
                      >
                        {work.title}
                      </a>
                    </h3>
                    {work.subtitle ? (
                      <p className="mt-1 text-sm text-muted-foreground md:text-base">
                        {work.subtitle}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">
              Daftar karya dapat ditelusuri pada halaman{" "}
              <Link href="/karya/" className="text-primary underline underline-offset-4">
                Penelitian &amp; Karya
              </Link>
              .
            </p>
          )}
        </CardContent>
      </Card>

      <section className="home-section">
        <h2 className="section-title">Bidang kepakaran</h2>
        <ul className="divide-y divide-border">
          {profile.expertise.map((item) => (
            <li key={item.id} className="grid gap-1 py-3 first:pt-0 last:pb-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-6">
              <h3 className="font-serif text-lg leading-snug font-semibold md:text-xl">{item.label}</h3>
              {item.description ? (
                <p className="text-base leading-snug text-muted-foreground">
                  {item.description}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
      {posts.length > 0 && (
        <section className="home-section">
          <h2 className="section-title">Tulisan terbaru</h2>
          <div>
            <ul className="divide-y divide-border">
              {posts.map((post) => (
                <li key={post.id} className="entry-title py-3 first:pt-0">
                  <Link className="entry-link" href={`/tulisan/${post.slug}/`}>{post.title}</Link>
                </li>
              ))}
            </ul>
            <Link href="/tulisan/" className="entry-link inline-flex min-h-11 items-center gap-2">
              Semua tulisan <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>
      )}

      {contact && (
        <section id="kontak" tabIndex={-1} className="home-section scroll-mt-6">
          <h2 className="section-title">Kontak</h2>
          <div className="min-w-0">
            {contact.email && (
              <>
                <p className="text-lg">Untuk undangan atau kerja sama akademik, hubungi Dr. Novelti melalui email.</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <a href={`mailto:${contact.email}`} className="entry-link inline-flex min-h-11 items-center text-lg font-semibold wrap-anywhere">
                    {contact.email}
                  </a>
                  <CopyEmailButton email={contact.email} />
                </div>
              </>
            )}
            {contact.links.length > 0 && (
              <ul className="flex flex-wrap gap-x-6" aria-label="Profil profesional">
                {contact.links.map(({ label, url }) => (
                  <li key={label}>
                    <a href={url} className="entry-link inline-flex min-h-11 items-center gap-1">
                      {label} <ArrowUpRight aria-hidden="true" className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
