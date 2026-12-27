"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { Link, useConfig } from "@payloadcms/ui";
import { ChevronDown } from "lucide-react";
import { formatAdminURL } from "payload/shared";

import { activeAdminSection, type AdminSection } from "@/lib/admin-navigation";

interface AdminHeaderNavProps {
  displayName: string;
}

interface NavItem {
  key: AdminSection;
  label: string;
  href: string;
}

const withTrailingSlash = (href: string): string => (href.endsWith("/") ? href : `${href}/`);

/**
 * Horizontal admin navigation. It mirrors the public header, hides the Payload
 * sidebar, and falls back to a Menu disclosure on narrow headers or long names.
 */
export function AdminHeaderNav({ displayName }: AdminHeaderNavProps) {
  const { config } = useConfig();
  const adminRoute = config.routes.admin;
  const logoutRoute = config.admin.routes.logout;
  const pathname = usePathname() ?? "";
  const activeSection = activeAdminSection(pathname);

  const [compact, setCompact] = useState(false);
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const desktopNavRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navWidthRef = useRef(0);
  const menuOpen = compact && menuPath === pathname;

  const navItems: NavItem[] = [
    {
      key: "dashboard",
      label: "Dasbor",
      href: withTrailingSlash(formatAdminURL({ adminRoute, path: "/" })),
    },
    {
      key: "profile",
      label: "Profil",
      href: withTrailingSlash(formatAdminURL({ adminRoute, path: "/globals/profile" })),
    },
    {
      key: "works",
      label: "Karya",
      href: withTrailingSlash(formatAdminURL({ adminRoute, path: "/collections/works" })),
    },
  ];
  const logoutHref = formatAdminURL({ adminRoute, path: logoutRoute });

  useEffect(() => {
    const inner = innerRef.current;
    const measure = measureRef.current;
    if (!inner || !measure) return;

    const update = () => {
      const nav = desktopNavRef.current;
      if (nav) {
        const width = nav.getBoundingClientRect().width;
        if (width > 0) navWidthRef.current = width;
      }

      const style = window.getComputedStyle(inner);
      const horizontalPadding =
        (Number.parseFloat(style.paddingLeft) || 0) +
        (Number.parseFloat(style.paddingRight) || 0);
      // Use the desktop gap so compact mode does not oscillate near the breakpoint.
      const gap = 24;
      const available = inner.getBoundingClientRect().width - horizontalPadding;
      const required = measure.getBoundingClientRect().width + navWidthRef.current + gap;
      const nextCompact = required > available + 1;

      setCompact(nextCompact);
      if (!nextCompact) setMenuPath(null);
    };

    // Defer the first measurement out of the effect body to keep state updates
    // outside the synchronous effect phase.
    const frame = window.requestAnimationFrame(update);
    const observer = new ResizeObserver(update);
    observer.observe(inner);
    observer.observe(measure);
    window.addEventListener("resize", update);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [compact, displayName]);

  const closeMobileMenu = () => {
    setMenuPath(null);
    menuButtonRef.current?.focus({ preventScroll: true });
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape" || !menuOpen || event.defaultPrevented) return;
    event.preventDefault();
    closeMobileMenu();
  };

  return (
    <div className={`admin-header${compact ? " admin-header--compact" : ""}`}>
      <div className="admin-header__inner" ref={innerRef}>
        <Link
          href={withTrailingSlash(formatAdminURL({ adminRoute, path: "/" }))}
          className="admin-header__brand"
          aria-label={`Dasbor ${displayName}`}
        >
          <span className="admin-header__name">{displayName}</span>
        </Link>
        <span className="admin-header__measure" aria-hidden="true">
          <span ref={measureRef} className="admin-header__name-measure">
            {displayName}
          </span>
        </span>

        {compact ? (
          <button
            ref={menuButtonRef}
            type="button"
            className="admin-header__menu-toggle"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? "admin-mobile-navigation" : undefined}
            onClick={() => setMenuPath((current) => (current === pathname ? null : pathname))}
            onKeyDown={handleMenuKeyDown}
          >
            Menu
            <ChevronDown aria-hidden="true" className="admin-header__menu-icon" />
          </button>
        ) : (
          <nav ref={desktopNavRef} className="admin-header__desktop" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const active = activeSection === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`admin-header__link${active ? " admin-header__link--active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
            <NextLink
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              prefetch={false}
              className="admin-header__link"
            >
              Lihat situs <span aria-hidden="true">↗</span>
            </NextLink>
            <Link href={logoutHref} prefetch={false} className="admin-header__link">
              Keluar
            </Link>
          </nav>
        )}
      </div>

      {compact && menuOpen ? (
        <nav
          id="admin-mobile-navigation"
          className="admin-header__mobile"
          aria-label="Navigasi utama"
          onKeyDown={handleMenuKeyDown}
        >
          {navItems.map((item) => {
            const active = activeSection === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`admin-header__mobile-link${active ? " admin-header__mobile-link--active" : ""}`}
                onClick={() => setMenuPath(null)}
              >
                {item.label}
              </Link>
            );
          })}
          <NextLink
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            prefetch={false}
            className="admin-header__mobile-link"
            onClick={closeMobileMenu}
          >
            Lihat situs <span aria-hidden="true">↗</span>
          </NextLink>
          <Link
            href={logoutHref}
            prefetch={false}
            className="admin-header__mobile-link"
            onClick={() => setMenuPath(null)}
          >
            Keluar
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
