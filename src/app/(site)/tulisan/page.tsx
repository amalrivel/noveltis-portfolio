import { notFound } from "next/navigation";

export default async function TulisanPage() {
  // Posts stay archived during the MVP; the list archive view lives in components/tulisan.
  notFound();
}
