import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { cn } from "@/lib/utils";
import { getSiteDisplayName, getSiteTitle, getVisibleContact } from "@/lib/academic-works";
import { getPortfolio } from "@/lib/portfolio";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

const sourceSerif = localFont({
  src: [
    {
      path: "../../../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2",
      weight: "200 900",
      style: "normal",
    },
    {
      path: "../../../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-italic.woff2",
      weight: "200 900",
      style: "italic",
    },
  ],
  variable: "--font-source-serif",
  display: "swap",
});

const sourceSans = localFont({
  src: [
    {
      path: "../../../node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2",
      weight: "200 900",
      style: "normal",
    },
    {
      path: "../../../node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-italic.woff2",
      weight: "200 900",
      style: "italic",
    },
  ],
  variable: "--font-source-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://novelti.example";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPortfolio();
  const name = getSiteDisplayName(profile);
  const role = profile.role.trim();
  const affiliation = profile.affiliation.trim();
  return {
    metadataBase: new URL(siteUrl),
    title: getSiteTitle(profile),
    description: [
      `Portofolio akademik ${name}`,
      role,
      affiliation,
    ].filter(Boolean).join(" · "),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { profile, contact } = await getPortfolio();
  const fullName = getSiteDisplayName(profile);
  const { email, academicLinks } = getVisibleContact(contact);
  const showContact = Boolean(email || academicLinks.length > 0);

  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={cn(
        "h-full antialiased",
        sourceSerif.variable,
        sourceSans.variable
      )}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <SiteHeader fullName={fullName} showContact={showContact} />
        <div className="flex flex-1 flex-col print:block">{children}</div>
        <SiteFooter fullName={fullName} contact={contact} />
      </body>
    </html>
  );
}
