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

  return (
    <main
      id="konten-utama"
      tabIndex={-1}
      className="site-container flex-1 py-9 md:py-14"
    >
      <section>
        <h1 className="page-title">Penelitian &amp; Karya</h1>
        <p className="mt-4 max-w-[68ch] text-[1.0625rem] leading-relaxed md:text-lg">
          Daftar disusun dari terbaru per kategori dengan mempertahankan judul asli. Entri tanpa tahun terkonfirmasi diletakkan di bagian akhir kategori.
        </p>

        <nav
          aria-label="Kategori karya"
          className="mt-6 flex flex-wrap gap-x-5 gap-y-0.5 border-y border-border bg-card px-3 py-1 md:gap-x-7 md:px-5 print:hidden"
        >
          <a
            href="#penelitian"
            className="entry-link inline-flex min-h-11 items-center font-medium"
          >
            Penelitian
          </a>
          <a
            href="#buku"
            className="entry-link inline-flex min-h-11 items-center font-medium"
          >
            Buku
          </a>
          <a
            href="#hak-cipta"
            className="entry-link inline-flex min-h-11 items-center font-medium"
          >
            Hak cipta
          </a>
        </nav>
      </section>

      <section id="penelitian" className="mt-10 scroll-mt-8">
        <h2 className="section-title">Pengalaman penelitian</h2>
        {research.length > 0 ? (
          <ul className="entry-list">
            {research.map((item) => {
              const safeUrl = getSafeExternalUrl(item.url);
              const yearMeta = [
                item.activityYear ? `Tahun kegiatan: ${item.activityYear}` : null,
                item.publicationYear ? `Terbit: ${item.publicationYear}` : null,
                item.doi ? `DOI: ${item.doi}` : null,
                item.note ?? null,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <li
                  key={item.id}
                  id={item.id}
                  className="entry-row scroll-mt-8"
                >
                  <span className="entry-meta">
                    {formatSingleYear(item.activityYear ?? item.publicationYear)}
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
                    {yearMeta ? (
                      <p className="mt-1 text-sm text-muted-foreground md:text-base">
                        {yearMeta}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-muted-foreground">
            Belum ada entri penelitian yang dapat ditampilkan.
          </p>
        )}
      </section>

      <section id="buku" className="mt-10 scroll-mt-8 md:mt-14">
        <h2 className="section-title">Buku</h2>
        {books.length > 0 ? (
          <ul className="entry-list">
            {books.map((item) => {
              const safeUrl = getSafeExternalUrl(item.url);
              const details = [
                item.publisher ?? null,
                item.isbn ? `ISBN ${item.isbn}` : null,
                item.note ?? null,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <li
                  key={item.id}
                  id={item.id}
                  className="entry-row scroll-mt-8"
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
                    {details ? (
                      <p className="mt-1 text-sm text-muted-foreground md:text-base">
                        {details}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-muted-foreground">
            Belum ada buku yang dapat ditampilkan.
          </p>
        )}
      </section>

      <section id="hak-cipta" className="mt-10 scroll-mt-8 md:mt-14">
        <h2 className="section-title">Pencatatan hak cipta</h2>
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
                    {item.registrationNumber ? (
                      <p className="mt-1 text-sm text-muted-foreground md:text-base">
                        Nomor pencatatan: {item.registrationNumber}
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
          </p>
        )}
      </section>
    </main>
  );
}
