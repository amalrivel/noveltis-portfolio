import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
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

export default function HomePage() {
  const data = getValidatedPortfolio();
  const { profile, contact } = data;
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
    ...(contact.email ? { email: `mailto:${contact.email}` } : {}),
  };

  return (
    <main
      id="konten-utama"
      tabIndex={-1}
      className="site-container flex-1 py-9 md:py-14"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      <section className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 md:grid-cols-[minmax(0,1fr)_13rem] md:grid-rows-[auto_auto_1fr] md:gap-x-14 lg:grid-cols-[minmax(0,1fr)_14rem]">
        <h1 className="page-title col-span-2 md:col-span-1">{profile.fullName}</h1>
        <div className={cn("mt-3", profile.photo ? "col-span-2 md:col-span-1" : undefined)}>
          <p className="font-serif text-xl leading-snug text-primary italic md:text-2xl">
            {profile.role}
          </p>
          <p className="mt-1 text-base leading-snug text-muted-foreground md:text-lg">
            {profile.affiliation}
          </p>
        </div>
        <div className="col-span-2 row-start-3 md:col-span-1">
          <p className="mt-5 max-w-[68ch] text-[1.0625rem] leading-relaxed md:text-lg">
            {profile.shortBio}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 md:mt-7">
            <Link
              href="/karya"
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-11 gap-2 rounded-md text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none",
              )}
            >
              Telusuri karya
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link
              href="/profil"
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
            className="col-span-2 mt-6 aspect-[4/5] w-full max-w-55 border border-border object-cover md:col-span-1 md:col-start-2 md:row-span-3 md:row-start-1 md:mt-0 md:max-w-none"
          />
        ) : (
          <div
            aria-hidden="true"
            className="relative col-start-2 row-start-2 mt-3 grid size-13 place-items-center border border-primary/35 bg-card font-serif text-[2rem] leading-none text-primary italic md:row-span-3 md:row-start-1 md:mt-0 md:aspect-[4/5] md:h-auto md:w-full md:self-center md:text-[7.5rem] md:before:absolute md:before:inset-3 md:before:border md:before:border-primary/25"
          >
            N
          </div>
        )}
      </section>

      <section className="mt-10 grid gap-4 border-t border-border pt-6 md:mt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] md:gap-10 md:pt-8">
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

      <section className="mt-10 border-y border-border bg-card px-4 py-5 md:mt-14 md:px-7 md:py-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h2 className="section-title">Karya pilihan</h2>
          <Link
            href="/karya"
            className="entry-link inline-flex min-h-11 items-center gap-2 font-medium"
          >
            Semua karya
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        {featuredWorks.length > 0 ? (
          <ul className="entry-list mt-2 border-b-0">
            {featuredWorks.map((work) => (
              <li
                key={work.id}
                className="entry-row px-0 pb-2"
              >
                <span className="entry-meta">
                  {work.categoryLabel} · {work.periodLabel}
                </span>
                <div>
                  <h3 className="entry-title">
                    {/* Native fragment navigation updates :target even after visiting another category. */}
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
          <p className="mt-4 text-muted-foreground">
            Daftar karya dapat ditelusuri pada halaman{" "}
            <Link href="/karya" className="text-primary underline underline-offset-4">
              Penelitian &amp; Karya
            </Link>
            .
          </p>
        )}
      </section>
    </main>
  );
}
