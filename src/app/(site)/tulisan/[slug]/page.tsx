import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  // Posts stay archived during the MVP; the detail archive view lives in components/tulisan.
  notFound();
}

export default async function ArtikelPage() {
  notFound();
}
