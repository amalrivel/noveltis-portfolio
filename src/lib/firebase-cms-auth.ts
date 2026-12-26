import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import type { AuthStrategy, Payload } from "payload";
import { parseCookies } from "payload/shared";

const projectId = "demo-local-app";

export function isMvpRole(role: unknown): boolean {
  return role === "admin" || role === "owner";
}

interface GoogleClaims {
  uid?: string;
  email?: string;
  email_verified?: boolean;
  exp?: number;
  firebase?: { sign_in_provider?: string };
}

export async function authenticateGoogleClaims(payload: Payload, claims: GoogleClaims | null | undefined) {
  if (!claims?.uid || claims.firebase?.sign_in_provider !== "google.com" || !claims.email_verified) {
    return null;
  }

  // Re-read the stored account on every request so role changes take effect without a new login.
  const { docs: [user] } = await payload.find({
    collection: "users",
    where: { firebaseUid: { equals: claims.uid } },
    limit: 1,
  });
  if (!isMvpRole(user?.role)) return null;
  return { user: { ...user, collection: "users" as const }, expiresAt: claims.exp ?? 0 };
}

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
  return authenticateGoogleClaims(payload, claims);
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
