import type { Metadata } from "next";
import {
  formatIndonesianDate,
  formatSingleYear,
  formatYearRange,
  getArchiveWorkAnchors,
  getSafeExternalUrl,
  getSiteDisplayName,
  getSortedAwards,
} from "@/lib/academic-works";
import { getPortfolio } from "@/lib/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPortfolio();
  const name = getSiteDisplayName(profile);
  return {
    title: `Profil · ${name}`,
    description: `Biografi, jabatan akademik, pendidikan, perjalanan karier, dan pelatihan profesional ${name}`,
    alternates: {
      canonical: "/profil/",
    },
  };
}

export default async function ProfilPage() {
  const data = await getPortfolio();
  const { profile } = data;
  const { education, career, training } = data;
  const awards = getSortedAwards(data.awards ?? []);
  const awardAnchors = getArchiveWorkAnchors(awards.map((item) => item.id));

  const fullBio = profile.fullBio.trim();
  const rank = profile.academicRank.trim();
  const rankDate = profile.rankEffectiveDate.trim();
  const occupation = profile.occupation.trim();
  const studyProgram = profile.studyProgram.trim();
  const concentration = profile.concentration.trim();
  const details = [
    {
      term: "Jabatan akademik",
      value: [
        rank,
        rankDate ? `berlaku sejak ${formatIndonesianDate(rankDate)}` : null,
      ].filter(Boolean).join(" · "),
    },
    { term: "Pekerjaan", value: occupation },
    {
      term: "Program studi",
      value: [
        studyProgram,
        concentration ? `konsentrasi ${concentration}` : null,
      ].filter(Boolean).join(" · "),
    },
  ].filter((item) => item.value);

  return (
    <main
      id="konten-utama"
      tabIndex={-1}
      className="site-container flex-1 py-7 sm:py-10 md:py-14"
    >
      <section>
        <h1 className="page-title">Profil akademik</h1>
        {fullBio ? (
          <p className="mt-4 max-w-[68ch] text-[1.0625rem] leading-relaxed md:text-lg">
            {fullBio}
          </p>
        ) : null}
        {details.length > 0 ? (
          <dl className="mt-5 grid max-w-[68ch] gap-x-5 gap-y-2 text-muted-foreground sm:grid-cols-[max-content_1fr]">
            {details.map((item) => (
              <div key={item.term} className="sm:contents">
                <dt className="font-semibold text-foreground">{item.term}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>

      {education.length > 0 ? (
        <section className="mt-10 md:mt-14">
          <h2 className="section-title">Pendidikan</h2>
          <ul className="entry-list">
            {education.map((item) => (
              <li
                key={item.id}
                className="entry-row"
              >
                <span className="entry-meta">
                  {item.degree} · {formatYearRange(item.startYear, item.endYear)}
                </span>
                <div>
                  <h3 className="entry-title">
                    {item.institution}
                  </h3>
                  {item.field ? (
                    <p className="mt-1 text-sm text-muted-foreground md:text-base">
                      {item.field}
                    </p>
                  ) : null}
                  {item.thesis ? (
                    <p className="mt-2">
                      <span className="font-semibold">Karya akhir</span> · {item.thesis}
                    </p>
                  ) : null}
                  {item.advisors?.length ? (
                    <p className="mt-1 text-sm text-muted-foreground md:text-base">
                      Pembimbing · {item.advisors.join(" · ")}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {career.length > 0 ? (
        <section className="mt-10 md:mt-14">
          <h2 className="section-title">Perjalanan karier</h2>
          <ul className="entry-list">
            {career.map((item) => (
              <li
                key={item.id}
                className="entry-row"
              >
                <span className="entry-meta">
                  {formatYearRange(item.startYear, item.endYear, item.isCurrent)}
                </span>
                <div>
                  <h3 className="entry-title">{item.role}</h3>
                  {item.institution ? (
                    <p className="mt-1 text-sm text-muted-foreground md:text-base">
                      {item.institution}
                    </p>
                  ) : null}
                  {item.note ? (
                    <p className="mt-1 text-sm text-muted-foreground">{item.note}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {training.length > 0 ? (
        <section className="mt-10 md:mt-14">
          <h2 className="section-title">Pelatihan profesional</h2>
          <ul className="entry-list">
            {training.map((item) => (
              <li
                key={item.id}
                className="entry-row"
              >
                <span className="entry-meta">
                  {formatSingleYear(item.year)}
                </span>
                <div>
                  <h3 className="entry-title">
                    {item.title}
                  </h3>
                  {item.organizer ? (
                    <p className="mt-1 text-sm text-muted-foreground md:text-base">
                      {item.organizer}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {awards.length > 0 ? (
        <section className="mt-10 md:mt-14">
          <h2 className="section-title">Penghargaan</h2>
          <ul className="entry-list">
            {awards.map((item) => {
              const safeUrl = getSafeExternalUrl(item.url);
              return (
                <li
                  key={item.id}
                  id={awardAnchors.get(item.id) ?? item.id}
                  className="entry-row scroll-mt-8"
                  tabIndex={-1}
                >
                  <span className="entry-meta">{formatSingleYear(item.year)}</span>
                  <div>
                    <h3 className="entry-title">
                      {safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="entry-link"
                        >
                          {item.title}
                        </a>
                      ) : (
                        item.title
                      )}
                    </h3>
                    {item.giver ? (
                      <p className="mt-1 text-sm text-muted-foreground md:text-base">
                        {item.giver}
                      </p>
                    ) : null}
                    {item.description ? (
                      <p className="mt-1 text-sm text-muted-foreground md:text-base">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
