import type { ContactData } from "@/types/portfolio";
import { getSafeExternalUrl } from "@/lib/academic-works";
import { CopyEmailButton } from "./copy-email-button";

interface SiteFooterProps {
  fullName: string;
  contact: ContactData;
}

export function SiteFooter({ fullName, contact }: SiteFooterProps) {
  const email = contact.email?.trim() || null;
  const academicLinks = (contact.academicLinks ?? [])
    .map((item) => ({
      label: item.label,
      url: getSafeExternalUrl(item.url),
    }))
    .filter((item): item is { label: string; url: string } => Boolean(item.url));

  return (
    <footer className="mt-auto border-t border-border">
      <div className="site-container flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-sm text-muted-foreground sm:py-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span>{fullName}</span>
          {email ? (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${email}`}
                className="inline-flex min-h-[44px] items-center text-primary underline underline-offset-4 hover:text-primary/80"
              >
                {email}
              </a>
              <CopyEmailButton email={email} />
            </div>
          ) : null}
          {academicLinks.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center text-primary underline underline-offset-4 hover:text-primary/80"
            >
              {link.label}
            </a>
          ))}
        </div>
        <a
          href="#awal-halaman"
          className="inline-flex min-h-[44px] items-center text-primary underline underline-offset-4 hover:text-primary/80 print:hidden"
        >
          Kembali ke atas
        </a>
      </div>
    </footer>
  );
}
