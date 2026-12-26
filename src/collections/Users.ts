import { APIError, type Access, type CollectionConfig } from "payload";
import { firebaseStrategy, isMvpRole } from "../lib/firebase-cms-auth";

export { isMvpRole };

export const isAdmin: Access = ({ req }) => req.user?.role === "admin";
export const canManagePortfolio: Access = ({ req }) => isMvpRole(req.user?.role);

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Akun", plural: "Akun" },
  admin: {
    useAsTitle: "email",
    hidden: ({ user }) => (user as { role?: unknown } | null)?.role !== "admin",
  },
  auth: {
    disableLocalStrategy: { enableFields: true },
    cookies: { sameSite: "Strict" },
    removeTokenFromResponses: true,
    strategies: [firebaseStrategy],
  },
  access: {
    admin: ({ req }) => isMvpRole(req.user?.role),
    create: isAdmin,
    delete: isAdmin,
    read: ({ req }) => req.user?.role === "admin" || (req.user ? { id: { equals: req.user.id } } : false),
    update: isAdmin,
  },
  hooks: {
    // Only Firebase can renew its tokens. Payload must never replace the session cookie with its own JWT.
    refresh: [() => { throw new APIError("Sign in again with Google to renew your session.", 401); }],
  },
  fields: [
    {
      name: "firebaseUid",
      label: "Firebase UID",
      type: "text",
      unique: true,
      index: true,
    },
    {
      name: "role",
      label: "Peran",
      type: "select",
      defaultValue: "author",
      options: [
        { label: "Administrator", value: "admin" },
        { label: "Pemilik", value: "owner" },
        { label: "Penulis", value: "author" },
      ],
      admin: {
        description: "Administrator mengelola seluruh konten dan akun. Pemilik mengelola profil, karya, dan foto profil.",
      },
    },
  ],
};
