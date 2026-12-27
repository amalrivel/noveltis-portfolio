import type { Payload, PayloadRequest } from "payload";

import { getSiteDisplayName } from "@/lib/academic-works";

import { AdminHeaderNav } from "./admin-header-nav";

interface AdminHeaderProps {
  payload: Payload;
  req?: Partial<PayloadRequest>;
}

/**
 * Loads only the profile name for the header with the active user context and
 * passes a plain string to the client so no document or token is serialized.
 */
export async function AdminHeader({ payload, req }: AdminHeaderProps) {
  const profile = req
    ? await payload.findGlobal({
        slug: "profile",
        depth: 0,
        overrideAccess: false,
        req,
        select: { profile: { fullName: true } },
      })
    : null;
  const profileSection = profile?.profile;
  const rawName =
    profileSection && typeof profileSection === "object" && "fullName" in profileSection
      ? (profileSection as { fullName?: unknown }).fullName
      : undefined;
  const displayName = getSiteDisplayName({
    fullName: typeof rawName === "string" ? rawName : "",
  });

  return <AdminHeaderNav displayName={displayName} />;
}

// The default sidebar is intentionally removed; the horizontal header owns navigation.
export function AdminNav() {
  return null;
}
