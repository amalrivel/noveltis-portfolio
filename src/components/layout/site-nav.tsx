"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/profil/", label: "Profil" },
  { href: "/karya/", label: "Penelitian & Karya" },
  { href: "/tulisan/", label: "Tulisan" },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/tulisan/" && pathname.startsWith(href)) return true;
  return pathname.replace(/\/+$/, "") === href.replace(/\/+$/, "");
}

export function SiteNav({ showContact }: { showContact: boolean }) {
  const items = showContact ? [...NAV_ITEMS, { href: "/#kontak", label: "Kontak" }] : NAV_ITEMS;
  const pathname = usePathname() ?? "/";
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const menuTrigger = useRef<HTMLElement>(null);

  useEffect(() => {
    const menu = mobileMenu.current;
    if (!menu) return;

    const desktop = window.matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) menu.open = false;
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      menu.open = false;
    };
  }, [pathname]);

  function closeMobileMenu() {
    const menu = mobileMenu.current;
    if (!menu?.open) return;

    if (menu.contains(document.activeElement)) {
      menuTrigger.current?.focus({ preventScroll: true });
    }
    menu.open = false;
  }

  function renderItems(mobile: boolean) {
    return items.map(({ href, label }) => {
      const active = isRouteActive(pathname, href);
      const className = mobile
        ? cn("flex min-h-11 items-center rounded-md px-3 text-base motion-safe:transition-colors",
            active ? "bg-card font-semibold text-primary underline underline-offset-4" : "hover:bg-card hover:text-primary")
        : cn("inline-flex min-h-11 items-center border-b-2 text-base motion-safe:transition-colors",
            active ? "border-primary font-semibold text-primary" : "border-transparent hover:text-primary");

      // Native fragment navigation focuses the target even when arriving from another route.
      if (href === "/#kontak") {
        return (
          <a key={href} href={href} className={className} onClick={closeMobileMenu}>
            {label}
          </a>
        );
      }
      return (
        <Link key={href} href={href} className={className} aria-current={active ? "page" : undefined}
          onNavigate={closeMobileMenu}>
          {label}
        </Link>
      );
    });
  }

  return (
    <>
      <nav
        className="hidden items-center gap-x-6 md:flex"
        aria-label="Navigasi utama"
      >
        {renderItems(false)}
      </nav>

      <details
        ref={mobileMenu}
        className="group/mobile-menu col-span-2 md:hidden"
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.preventDefault();
            closeMobileMenu();
          }
        }}
      >
        <summary
          ref={menuTrigger}
          className="absolute top-2 right-5 flex min-h-11 min-w-20 cursor-pointer list-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 text-sm font-semibold text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring group-open/mobile-menu:border-primary/40 group-open/mobile-menu:text-primary sm:top-3 [&::-webkit-details-marker]:hidden"
        >
          Menu
          <ChevronDown
            aria-hidden="true"
            className="size-4 group-open/mobile-menu:rotate-180 motion-safe:transition-transform motion-safe:duration-150"
          />
        </summary>
        <nav
          aria-label="Navigasi utama"
          className="mt-3 grid gap-1 border-t border-border pt-2 pb-1"
        >
          {renderItems(true)}
        </nav>
      </details>
    </>
  );
}
