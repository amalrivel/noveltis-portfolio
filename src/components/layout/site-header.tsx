import Link from "next/link";
import { SiteNav } from "./site-nav";

interface SiteHeaderProps {
  fullName: string;
}

export function SiteHeader({ fullName }: SiteHeaderProps) {
  return (
    <>
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground print:hidden"
      >
        Lewati ke konten utama
      </a>
      <header className="border-t-[3px] border-t-primary border-b border-b-border print:hidden">
        <div className="site-container flex flex-wrap items-center justify-between gap-x-6 gap-y-0.5 py-1 sm:py-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center font-serif text-xl font-semibold tracking-tight text-foreground hover:text-primary"
          >
            {fullName}
          </Link>
          <SiteNav />
        </div>
      </header>
    </>
  );
}
