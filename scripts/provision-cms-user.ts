import { deleteApp } from "firebase-admin/app";
import { BasePayload } from "payload";
import { getEmulatorAuth } from "../src/lib/firebase-cms-auth";

const [uid, role] = process.argv.slice(2);
if (!uid || (role !== "admin" && role !== "author")) {
  throw new Error("Usage: bun run cms:grant <firebase-uid> <admin|author>");
}

const auth = getEmulatorAuth();
const account = await auth.getUser(uid).finally(() => deleteApp(auth.app));
if (!account.email || !account.emailVerified || !account.providerData.some(({ providerId }) => providerId === "google.com")) {
  throw new Error("Use the UID of a verified Google account from the Auth Emulator.");
}

// The development server prepares the schema. Granting roles only changes account records.
process.env.CMS_SKIP_SCHEMA_PUSH = "1";
const { default: config } = await import("../src/payload.config");
const payload = await new BasePayload().init({ config });
try {
  const { docs: [existing] } = await payload.find({
    collection: "users",
    where: { email: { equals: account.email } },
    limit: 1,
  });

  if (existing?.firebaseUid && existing.firebaseUid !== uid) {
    throw new Error("This email is already linked to another Firebase UID.");
  }

  if (existing) {
    await payload.update({ collection: "users", id: existing.id, data: { firebaseUid: uid, role } });
  } else {
    await payload.create({ collection: "users", data: { email: account.email, firebaseUid: uid, role } });
  }
  console.log(`Granted CMS role: ${role}`);
} finally {
  await payload.destroy();
}
