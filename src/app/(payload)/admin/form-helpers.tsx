"use client";

import { Link, TextField, useAuth, useConfig, useRowLabel } from "@payloadcms/ui";
import { formatAdminURL } from "payload/shared";
import type { TextFieldClientComponent } from "payload";

type RowData = Record<string, unknown>;

const readText = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/**
 * Renders a text field only for administrators while leaving the field in form state for everyone.
 * This hides the public ID input from the owner without changing server validation or API access.
 */
export const AdminOnlyTextField: TextFieldClientComponent = ({
  field,
  path,
  permissions,
  readOnly,
  schemaPath,
}) => {
  const { user } = useAuth();
  const role = user && typeof user === "object" && "role" in user
    ? (user as { role?: unknown }).role
    : null;

  if (role !== "admin") return null;

  return (
    <TextField
      field={field}
      path={path}
      permissions={permissions}
      readOnly={readOnly}
      schemaPath={schemaPath}
    />
  );
};

/**
 * Uses existing row content as the array row label instead of Payload's numbered default.
 * The first meaningful text field becomes the primary label and an institution/organizer is appended.
 */
export const FieldRowLabel = () => {
  const { data } = useRowLabel<RowData>();
  const row = data && typeof data === "object" ? data : {};
  const primary =
    readText(row.title) ||
    readText(row.label) ||
    readText(row.role) ||
    readText(row.degree) ||
    readText(row.name);
  const secondary = readText(row.institution) || readText(row.organizer);
  const label = [primary, secondary].filter(Boolean).join(" — ");

  return <span className="admin-row-label">{label || "Entri baru"}</span>;
};

/**
 * Keeps a media management path visible from the profile photo field after a photo is detached.
 * Payload's Link keeps the built-in unsaved-changes warning active for this navigation.
 */
export const MediaManagementLink = () => {
  const { config } = useConfig();
  const mediaHref = formatAdminURL({ adminRoute: config.routes.admin, path: "/collections/media" });
  const href = mediaHref.endsWith("/") ? mediaHref : `${mediaHref}/`;

  return (
    <p className="admin-media-link">
      <Link href={href} prefetch={false}>Buka pengelolaan Media</Link>
      {" "}untuk mengelola dan menghapus permanen berkas yang sudah tidak dipakai. Pemilik hanya dapat mengubah atau menghapus media dengan Tujuan Foto profil sesuai perlindungan yang berlaku; Administrator memiliki kewenangan berbeda. Berkas yang masih aktif atau dipakai konten lain akan ditolak.
    </p>
  );
};
