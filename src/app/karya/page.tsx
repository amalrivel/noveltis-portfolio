import type { Metadata } from "next";
import {
  formatIndonesianDate,
  formatSingleYear,
  getSafeExternalUrl,
  getSortedBooks,
  getSortedCopyrights,
  getSortedResearch,
  getValidatedPortfolio,
} from "@/lib/academic-works";

export const metadata: Metadata = {
  title: "Penelitian & Karya · Dr. Novelti, M.Hum.",
  description:
    "Arsip pengalaman penelitian, buku, dan pencatatan hak cipta Dr. Novelti, M.Hum.",
  alternates: {
    canonical: "/karya/",
  },
};

export default function KaryaPage() {
  const data = getValidatedPortfolio();
  const research = getSortedResearch(data.research);
  const books = getSortedBooks(data.books);
  const copyrights = getSortedCopyrights(data.copyrights);
  const archiveSections = [
    { id: "penelitian", label: "Penelitian", count: research.length },
    { id: "buku", label: "Buku", count: books.length },
    { id: "hak-cipta", label: "Hak cipta", count: copyrights.length },
  ];
  const availableSection = archiveSections.find(({ count }) => count > 0);
  const availableLink = availableSection && (
    <>
      {" "}
      <a href={`#${availableSection.id}`} className="entry-link">
        Lihat kategori {availableSection.label}
      </a>
      .
    </>
  );

  return (
    <main
      id="konten-utama"
      tabIndex={-1}
      className="site-container flex-1 py-7 sm:py-10 md:py-14"
    >
      <section>
        <h1 className="page-title">Penelitian &amp; Karya</h1>
        <p className="mt-4 max-w-[68ch] text-[1.0625rem] leading-relaxed md:text-lg">
          Arsip ini memuat pengalaman penelitian, buku, dan pencatatan hak cipta. Tahun pada kolom penelitian mengikuti catatan CV. Rincian penerbitan dicantumkan jika tersedia.
        </p>

        <nav
          aria-labelledby="daftar-isi-karya"
          className="mt-6 flex w-fit max-w-full flex-wrap items-center gap-x-5 rounded-xl border border-border bg-card px-4 py-2 print:hidden"
        >
          <p id="daftar-isi-karya" className="text-sm font-semibold text-muted-foreground">
            Daftar isi
          </p>
          <ul className="flex flex-wrap gap-x-4">
            {archiveSections.map(({ id, label, count }) => (
              <li key={id}>
                <a href={`#${id}`} className="entry-link inline-flex min-h-11 min-w-11 items-center justify-center font-medium">
                  {label}
                  {count === 0 ? <span className="ml-1 text-sm font-normal text-muted-foreground"> (belum ada)</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section id="penelitian" aria-labelledby="judul-penelitian" tabIndex={-1} className="mt-10 scroll-mt-8">
        <h2 id="judul-penelitian" className="section-title">Pengalaman penelitian</h2>
        {research.length > 0 ? (
          <ul className="entry-list">
            {research.map((item) => {
              const safeUrl = getSafeExternalUrl(item.url);
              const publicationDetails = [
                item.venue,
                item.publisher,
                item.series,
                item.volume ? `Vol. ${item.volume}` : null,
                item.issue ? `No. ${item.issue}` : null,
                item.pages ? `hlm. ${item.pages}` : null,
                item.publicationDate || item.publicationYear
                  ? `Terbit ${item.publicationDate ? formatIndonesianDate(item.publicationDate) : item.publicationYear}`
                  : null,
              ].filter(Boolean).join(" · ");
              const identifiers = [
                item.issn ? `ISSN ${item.issn}` : null,
                item.electronicIssn ? `e-ISSN ${item.electronicIssn}` : null,
                item.printIssn ? `p-ISSN ${item.printIssn}` : null,
                item.isbn ? `ISBN ${item.isbn}` : null,
                item.doi ? `DOI: ${item.doi}` : null,
              ].filter(Boolean).join(" · ");

              return (
                <li
                  key={item.id}
                  id={item.id}
                  className="entry-row scroll-mt-8"
                  tabIndex={-1}
                >
                  <span className="entry-meta">
                    {formatSingleYear(item.cvYear ?? item.publicationYear)}
                  </span>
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
                    {[publicationDetails, identifiers, item.note].filter(Boolean).map((detail) => (
                      <p key={detail} className="mt-1 text-sm wrap-anywhere text-muted-foreground md:text-base">
                        {detail}
                      </p>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-muted-foreground">
            Belum ada entri penelitian yang dapat ditampilkan.
            {availableLink}
          </p>
        )}
      </section>

      <section id="buku" aria-labelledby="judul-buku" tabIndex={-1} className="mt-10 scroll-mt-8 md:mt-14">
        <h2 id="judul-buku" className="section-title">Buku</h2>
        {books.length > 0 ? (
          <ul className="entry-list">
            {books.map((item) => {
              const safeUrl = getSafeExternalUrl(item.url);
              const details = [
                [item.publisher, item.city].filter(Boolean).join(", "),
                item.isbn ? `ISBN ${item.isbn}` : null,
                item.cvYear && item.cvYear !== item.publicationYear ? `Tahun dalam CV ${item.cvYear}` : null,
                item.note ?? null,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <li
                  key={item.id}
                  id={item.id}
                  className="entry-row scroll-mt-8"
                  tabIndex={-1}
                >
                  <span className="entry-meta">
                    {formatSingleYear(item.publicationYear)}
                  </span>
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
                    {item.authors ? (
                      <p className="mt-1 text-sm text-muted-foreground md:text-base">{item.authors}</p>
                    ) : null}
                    {details ? (
                      <p className="mt-1 text-sm text-muted-foreground md:text-base">
                        {details}
                      </p>
                    ) : null}
                    <a
                      href={`#${item.id}`}
                      aria-label={`Tautan entri: ${item.title}`}
                      className="entry-link inline-flex min-h-11 items-center text-sm print:hidden"
                    >
                      Tautan entri
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-muted-foreground">
            Belum ada buku yang dapat ditampilkan.
            {availableLink}
          </p>
        )}
      </section>

      <section id="hak-cipta" aria-labelledby="judul-hak-cipta" tabIndex={-1} className="mt-10 scroll-mt-8 md:mt-14">
        <h2 id="judul-hak-cipta" className="section-title">Pencatatan hak cipta</h2>
        {copyrights.length > 0 ? (
          <ul className="entry-list">
            {copyrights.map((item) => {
              const safeUrl = getSafeExternalUrl(item.url);
              return (
                <li
                  key={item.id}
                  id={item.id}
                  className="entry-row scroll-mt-8"
                >
                  <span className="entry-meta">
                    {formatIndonesianDate(item.registrationDate)}
                  </span>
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
                    {item.documentType || item.registrationNumber ? (
                      <p className="mt-1 text-sm text-muted-foreground md:text-base">
                        {[
                          item.documentType,
                          item.registrationNumber ? `Nomor pencatatan ${item.registrationNumber}` : null,
                        ].filter(Boolean).join(" · ")}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-muted-foreground">
            Belum ada entri hak cipta yang dapat ditampilkan.
            {availableLink}
          </p>
        )}
      </section>
    </main>
  );
}
