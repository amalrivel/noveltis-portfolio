import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import type { AuthStrategy, Payload } from "payload";
import { parseCookies } from "payload/shared";

const projectId = "demo-local-app";

export function isEmulatorAuthEnabled() {
  return process.env.NODE_ENV !== "production"
    && /^127\.0\.0\.1:\d+$/.test(process.env.FIREBASE_AUTH_EMULATOR_HOST ?? "");
}

export function getEmulatorAuth() {
  if (!isEmulatorAuthEnabled()) {
    throw new Error("Firebase Auth Emulator must be enabled on a loopback port in development.");
  }

  const app = getApps().find(({ name }) => name === projectId)
    ?? initializeApp({ projectId }, projectId);
  return getAuth(app);
}

export async function authenticateGoogleToken(payload: Payload, token: string) {
  const auth = getEmulatorAuth();
  const claims = await auth.verifyIdToken(token, true).catch(() => null);
  if (!claims || claims.firebase.sign_in_provider !== "google.com" || !claims.email_verified) {
    return null;
  }

  const { docs: [user] } = await payload.find({
    collection: "users",
    where: { firebaseUid: { equals: claims.uid } },
    limit: 1,
  });
  if (user?.role !== "admin" && user?.role !== "author") return null;
  return { user: { ...user, collection: "users" as const }, expiresAt: claims.exp };
}

export const firebaseStrategy: AuthStrategy = {
  name: "firebase-google",
  async authenticate({ headers, payload }) {
    const origin = headers.get("origin");
    const host = headers.get("host");
    if (origin && origin !== `http://${host}` && origin !== `https://${host}`) {
      return { user: null };
    }

    const token = parseCookies(headers).get(`${payload.config.cookiePrefix}-token`);
    if (!token || !isEmulatorAuthEnabled()) {
      return { user: null };
    }

    const session = await authenticateGoogleToken(payload, token);
    return { user: session?.user ?? null };
  },
};
