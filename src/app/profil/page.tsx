import type { Metadata } from "next";
import {
  formatIndonesianDate,
  formatSingleYear,
  formatYearRange,
  getSortedCareer,
  getSortedEducation,
  getSortedTraining,
  getValidatedPortfolio,
} from "@/lib/academic-works";

export const metadata: Metadata = {
  title: "Profil · Dr. Novelti, M.Hum.",
  description:
    "Biografi, jabatan akademik, pendidikan, perjalanan karier, dan pelatihan profesional Dr. Novelti, M.Hum.",
  alternates: {
    canonical: "/profil/",
  },
};

export default function ProfilPage() {
  const data = getValidatedPortfolio();
  const { profile } = data;
  const education = getSortedEducation(data.education);
  const career = getSortedCareer(data.career);
  const training = getSortedTraining(data.training);

  return (
    <main
      id="konten-utama"
      tabIndex={-1}
      className="site-container flex-1 py-7 sm:py-10 md:py-14"
    >
      <section>
        <h1 className="page-title">Profil akademik</h1>
        <p className="mt-4 max-w-[68ch] text-[1.0625rem] leading-relaxed md:text-lg">
          {profile.fullBio}
        </p>
        <dl className="mt-5 grid max-w-[68ch] gap-x-5 gap-y-2 text-muted-foreground sm:grid-cols-[max-content_1fr]">
          <div className="sm:contents">
            <dt className="font-semibold text-foreground">Jabatan akademik</dt>
            <dd>{profile.academicRank} · berlaku sejak {formatIndonesianDate(profile.rankEffectiveDate)}</dd>
          </div>
          <div className="sm:contents">
            <dt className="font-semibold text-foreground">Pekerjaan</dt>
            <dd>{profile.occupation}</dd>
          </div>
          <div className="sm:contents">
            <dt className="font-semibold text-foreground">Program studi</dt>
            <dd>{profile.studyProgram} · konsentrasi {profile.concentration}</dd>
          </div>
        </dl>
      </section>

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

      <section className="mt-10 md:mt-14">
        <h2 className="section-title">Pelatihan profesional</h2>
        {training.length > 0 ? (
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
        ) : (
          <p className="mt-4 text-muted-foreground">
            Belum ada entri pelatihan profesional yang dapat ditampilkan.
          </p>
        )}
      </section>
    </main>
  );
}
