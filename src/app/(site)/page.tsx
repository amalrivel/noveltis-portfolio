import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CopyEmailButton } from "@/components/layout/copy-email-button";
import {
  getFeaturedWorkHref,
  getFeaturedWorks,
  getSiteDisplayName,
  getSiteTitle,
  getVisibleContact,
} from "@/lib/academic-works";
import { getPortfolio } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPortfolio();
  const name = getSiteDisplayName(profile);
  return {
    title: getSiteTitle(profile),
    description:
      profile.shortBio.trim()
      || `Beranda akademik ${name}: bidang kepakaran, biografi singkat, dan karya pilihan.`,
    alternates: {
      canonical: "/",
    },
  };
}

export default async function HomePage() {
  const data = await getPortfolio();
  const { profile } = data;
  const featuredWorks = getFeaturedWorks(data);
  const { email, academicLinks } = getVisibleContact(data.contact);
  const fullName = getSiteDisplayName(profile);
  const role = profile.role.trim();
  const affiliation = profile.affiliation.trim();
  const shortBio = profile.shortBio.trim();
  const hasContact = Boolean(email || academicLinks.length > 0);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: fullName,
    ...(role ? { jobTitle: role } : {}),
    ...(affiliation ? { affiliation: { "@type": "Organization", name: affiliation } } : {}),
    ...(email ? { email: `mailto:${email}` } : {}),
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
          {fullName}
        </h1>
        <div className="row-start-2 mt-3 md:col-start-1">
          {role ? (
            <p className="font-serif text-lg leading-snug text-primary italic sm:text-xl md:text-2xl">
              {role}
            </p>
          ) : null}
          {affiliation ? (
            <p className="mt-1 text-[0.9375rem] leading-snug text-balance text-muted-foreground sm:text-base md:text-lg">
              {affiliation}
            </p>
          ) : null}
        </div>
        <div className="col-span-2 row-start-3 md:col-span-1">
          {shortBio ? (
            <p className="mt-5 max-w-[68ch] text-[1.0625rem] leading-relaxed md:text-lg">
              {shortBio}
            </p>
          ) : null}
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
            className="col-start-2 row-span-2 row-start-1 aspect-[4/5] w-[clamp(5rem,23vw,8.5rem)] self-center rounded-xl border border-border object-cover md:row-span-3 md:w-full"
          />
        ) : (
          <div
            aria-hidden="true"
            className="relative col-start-1 row-start-2 mt-3 grid size-11 place-items-center rounded-lg border border-border bg-card font-serif text-[1.75rem] leading-none text-primary italic md:col-start-2 md:row-span-3 md:row-start-1 md:mt-0 md:aspect-[4/5] md:h-auto md:w-full md:self-center md:rounded-xl md:text-[6.5rem] lg:text-[7.5rem] md:before:absolute md:before:inset-3 md:before:rounded-lg md:before:border md:before:border-primary/25"
          >
            N
          </div>
        )}
      </section>

      {featuredWorks.length > 0 ? (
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
                      {/* Native navigation gives the target entry focus and activates :target. */}
                      <a
                        href={getFeaturedWorkHref(work)}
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
          </CardContent>
        </Card>
      ) : null}

      {profile.expertise.length > 0 ? (
        <section className="mt-10 grid gap-4 border-t border-border pt-6 md:mt-14 md:grid-cols-[minmax(0,15.5rem)_minmax(0,1fr)] md:gap-10 md:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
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
      ) : null}

      {hasContact ? (
        <section
          id="kontak"
          aria-labelledby="judul-kontak"
          tabIndex={-1}
          className="mt-10 scroll-mt-8 grid gap-4 border-t border-border pt-6 md:mt-14 md:grid-cols-[minmax(0,15.5rem)_minmax(0,1fr)] md:gap-10 md:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]"
        >
          <h2 id="judul-kontak" className="section-title">Kontak</h2>
          <div className="grid content-start gap-4">
            {email ? (
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${email}`}
                  className="entry-link inline-flex min-h-11 items-center break-all"
                >
                  {email}
                </a>
                <CopyEmailButton email={email} />
              </div>
            ) : null}
            {academicLinks.length > 0 ? (
              <ul className="grid gap-2">
                {academicLinks.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="entry-link inline-flex min-h-11 items-center"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}
    </main>
  );
}
