import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { getContact } from "@/lib/cms";
import { cn } from "@/lib/utils";
import { getValidatedPortfolio } from "@/lib/academic-works";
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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Dr. Novelti, M.Hum. · Dosen Bahasa Indonesia",
  description:
    "Portofolio akademik Dr. Novelti, M.Hum., dosen Bahasa Indonesia di Universitas Muhammadiyah Sumatera Barat.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { profile } = getValidatedPortfolio();
  const contact = await getContact();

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
        <SiteHeader fullName={profile.fullName} showContact={Boolean(contact)} />
        <div className="flex flex-1 flex-col print:block">{children}</div>
        <SiteFooter fullName={profile.fullName} />
      </body>
    </html>
  );
}
