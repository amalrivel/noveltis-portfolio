export type AdminSection = "dashboard" | "profile" | "works";

export type AdminGreeting = "owner" | "admin" | "neutral";

export interface AdminAccessPermissions {
  canReadProfile?: boolean;
  canReadWorks?: boolean;
  canCreateWorks?: boolean;
  canReadUsers?: boolean;
  canReadMedia?: boolean;
}

export interface AdminShortcutPolicy {
  greeting: AdminGreeting;
  showProfileTask: boolean;
  showWorksTask: boolean;
  showCreateWork: boolean;
  showAccountsShortcut: boolean;
  showMediaShortcut: boolean;
}

const normalizePathname = (pathname: string): string => {
  const withoutQuery = pathname.split(/[?#]/, 1)[0] ?? "";
  const trimmed = withoutQuery.replace(/\/+$/, "");
  return trimmed || "/";
};

/**
 * Maps an admin pathname to the main navigation item that owns it.
 * Works stay active on create and edit routes while similar slugs do not match.
 */
export function activeAdminSection(pathname: string): AdminSection | null {
  const path = normalizePathname(pathname);

  if (path === "/admin") return "dashboard";
  if (path === "/admin/globals/profile") return "profile";
  if (path === "/admin/collections/works" || path.startsWith("/admin/collections/works/")) {
    return "works";
  }
  return null;
}

/**
 * Derives dashboard tasks and administrator shortcuts from the role and the
 * permissions resolved on the server. Administrator shortcuts require an
 * explicit read permission so a role change cannot expose them prematurely.
 */
export function adminShortcutPolicy(
  role: string | null | undefined,
  permissions: AdminAccessPermissions = {},
): AdminShortcutPolicy {
  const isOwner = role === "owner";
  const isAdmin = role === "admin";
  const canAccessAdmin = isOwner || isAdmin;

  const canReadProfile = permissions.canReadProfile ?? canAccessAdmin;
  const canReadWorks = permissions.canReadWorks ?? canAccessAdmin;
  const canCreateWorks = permissions.canCreateWorks ?? canReadWorks;

  return {
    greeting: isOwner ? "owner" : isAdmin ? "admin" : "neutral",
    showProfileTask: canAccessAdmin && canReadProfile,
    showWorksTask: canAccessAdmin && canReadWorks,
    showCreateWork: canAccessAdmin && canCreateWorks,
    showAccountsShortcut: isAdmin && permissions.canReadUsers === true,
    showMediaShortcut: isAdmin && permissions.canReadMedia === true,
  };
}
