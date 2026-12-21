import { APIError, type Access, type CollectionConfig } from "payload";
import { firebaseStrategy } from "../lib/firebase-cms-auth";

export const isAdmin: Access = ({ req }) => req.user?.role === "admin";
export const isEditor: Access = ({ req }) =>
  req.user?.role === "admin" || req.user?.role === "author";

export const Users: CollectionConfig = {
  slug: "users",
  admin: { useAsTitle: "email" },
  auth: {
    disableLocalStrategy: { enableFields: true },
    cookies: { sameSite: "Strict" },
    removeTokenFromResponses: true,
    strategies: [firebaseStrategy],
  },
  access: {
    admin: ({ req }) => req.user?.role === "admin" || req.user?.role === "author",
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
        { label: "Penulis", value: "author" },
      ],
    },
  ],
};
