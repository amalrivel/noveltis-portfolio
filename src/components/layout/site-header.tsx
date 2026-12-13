import Link from "next/link";
import { SiteNav } from "./site-nav";

interface SiteHeaderProps {
  fullName: string;
  showContact: boolean;
}

export function SiteHeader({ fullName, showContact }: SiteHeaderProps) {
  return (
    <>
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground print:hidden"
      >
        Lewati ke konten utama
      </a>
      <header id="awal-halaman" tabIndex={-1} className="border-t-[3px] border-t-primary border-b border-b-border print:hidden">
        <div className="site-container relative grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-x-4 py-2 sm:py-3 md:grid-cols-[minmax(0,1fr)_auto]">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-self-start font-serif text-lg font-semibold tracking-tight text-foreground hover:text-primary sm:text-xl"
          >
            {fullName}
          </Link>
          <SiteNav showContact={showContact} />
        </div>
      </header>
    </>
  );
}
