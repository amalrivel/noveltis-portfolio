"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil" },
  { href: "/karya", label: "Penelitian & Karya" },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  if (href === "/") {
    return normalizedPath === "/";
  }
  return normalizedPath === href;
}

export function SiteNav() {
  const pathname = usePathname() ?? "/";

  return (
    <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-6" aria-label="Navigasi utama">
      {NAV_ITEMS.map((item) => {
        const active = isRouteActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center border-b-2 text-base transition-colors motion-reduce:transition-none",
              active
                ? "border-primary font-semibold text-primary"
                : "border-transparent text-foreground hover:text-primary"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
