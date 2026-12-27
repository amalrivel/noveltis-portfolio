import type { AdminViewServerProps } from "payload";
import { Link } from "@payloadcms/ui";
import { formatAdminURL } from "payload/shared";

import { adminShortcutPolicy, type AdminAccessPermissions } from "@/lib/admin-navigation";

type AdminDashboardProps = Pick<AdminViewServerProps, "clientConfig" | "permissions" | "user">;

const withTrailingSlash = (href: string): string => (href.endsWith("/") ? href : `${href}/`);

const greetingText = (greeting: "owner" | "admin" | "neutral"): string => {
  if (greeting === "owner") return "Selamat datang, Ibu.";
  if (greeting === "admin") return "Selamat datang, Administrator.";
  return "Selamat datang.";
};

/**
 * Replaces the default collection overview with two task-oriented groups.
 * Shortcut visibility is derived from server permissions, never client state.
 */
export function AdminDashboard({ clientConfig, permissions, user }: AdminDashboardProps) {
  const role =
    user && typeof user === "object" && "role" in user
      ? (user as { role?: unknown }).role
      : null;
  const collections = permissions?.collections;
  const globals = permissions?.globals;
  const access: AdminAccessPermissions | undefined = permissions
    ? {
        canReadProfile: Boolean(globals?.profile?.read),
        canReadWorks: Boolean(collections?.works?.read),
        canCreateWorks: Boolean(collections?.works?.create),
        canReadUsers: Boolean(collections?.users?.read),
        canReadMedia: Boolean(collections?.media?.read),
      }
    : undefined;
  const policy = adminShortcutPolicy(typeof role === "string" ? role : null, access);

  const adminRoute = clientConfig.routes.admin;
  const profileHref = withTrailingSlash(formatAdminURL({ adminRoute, path: "/globals/profile" }));
  const worksListHref = withTrailingSlash(
    formatAdminURL({ adminRoute, path: "/collections/works" }),
  );
  const worksCreateHref = withTrailingSlash(
    formatAdminURL({ adminRoute, path: "/collections/works/create" }),
  );
  const accountsHref = withTrailingSlash(formatAdminURL({ adminRoute, path: "/collections/users" }));
  const mediaHref = withTrailingSlash(formatAdminURL({ adminRoute, path: "/collections/media" }));

  return (
    <main className="admin-dashboard" aria-labelledby="admin-dashboard-title">
      <div className="admin-dashboard__header">
        <h1 id="admin-dashboard-title" className="admin-dashboard__title">
          {greetingText(policy.greeting)}
        </h1>
        <p className="admin-dashboard__lead">Pilih tugas yang ingin Anda kerjakan.</p>
      </div>

      {policy.showProfileTask || policy.showWorksTask ? (
        <div className="admin-dashboard__grid">
          {policy.showProfileTask ? (
            <section className="admin-dashboard__card" aria-labelledby="admin-profile-task-title">
              <h2 id="admin-profile-task-title">Profil saya</h2>
              <p className="admin-dashboard__description">
                Foto, biografi, kontak, pendidikan, karier, pelatihan, dan karya pilihan di
                Beranda.
              </p>
              <div className="admin-dashboard__actions">
                <Link
                  href={profileHref}
                  className="admin-dashboard__action admin-dashboard__action--primary"
                >
                  Ubah profil
                </Link>
              </div>
            </section>
          ) : null}

          {policy.showWorksTask ? (
            <section className="admin-dashboard__card" aria-labelledby="admin-works-task-title">
              <h2 id="admin-works-task-title">Penelitian dan karya</h2>
              <p className="admin-dashboard__description">
                Penelitian, publikasi mandiri, buku, hak cipta, dan penghargaan.
              </p>
              <div className="admin-dashboard__actions">
                {policy.showCreateWork ? (
                  <Link
                    href={worksCreateHref}
                    className="admin-dashboard__action admin-dashboard__action--primary"
                  >
                    Tambah karya
                  </Link>
                ) : null}
                <Link href={worksListHref} className="admin-dashboard__action">
                  Lihat daftar karya
                </Link>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {policy.showAccountsShortcut || policy.showMediaShortcut ? (
        <section className="admin-dashboard__shortcuts" aria-labelledby="admin-shortcuts-title">
          <h2 id="admin-shortcuts-title">Pintasan administrator</h2>
          <ul className="admin-dashboard__shortcut-list">
            {policy.showAccountsShortcut ? (
              <li className="admin-dashboard__shortcut">
                <Link href={accountsHref} className="admin-dashboard__shortcut-link">
                  Akun
                </Link>
                <span className="admin-dashboard__shortcut-hint">Kelola akses pengguna.</span>
              </li>
            ) : null}
            {policy.showMediaShortcut ? (
              <li className="admin-dashboard__shortcut">
                <Link href={mediaHref} className="admin-dashboard__shortcut-link">
                  Media
                </Link>
                <span className="admin-dashboard__shortcut-hint">Kelola foto dan berkas.</span>
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}

      <p className="admin-dashboard__note">
        Situs publik hanya menampilkan perubahan yang sudah disimpan.
      </p>
    </main>
  );
}
