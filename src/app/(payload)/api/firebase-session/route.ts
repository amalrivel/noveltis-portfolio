import config from "@payload-config";
import { getPayload } from "payload";
import { NextResponse, type NextRequest } from "next/server";
import { authenticateGoogleToken, isEmulatorAuthEnabled } from "@/lib/firebase-cms-auth";

export async function POST(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const origin = request.headers.get("origin");
  // Next can normalize its internal request URL to localhost.
  if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)
    || (origin !== `http://${host}` && origin !== `https://${host}`)) {
    return new NextResponse(null, { status: 403 });
  }
  if (!isEmulatorAuthEnabled()) {
    return new NextResponse(null, { status: 503 });
  }

  const token = await request.json().catch(() => null);
  if (typeof token !== "string" || token.length > 3800) {
    return new NextResponse(null, { status: 400 });
  }

  const payload = await getPayload({ config });
  const session = await authenticateGoogleToken(payload, token);
  if (!session) return new NextResponse(null, { status: 403 });

  // Payload's existing logout endpoint clears this cookie.
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(`${payload.config.cookiePrefix}-token`, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: origin.startsWith("https:"),
    path: "/",
    expires: new Date(session.expiresAt * 1000),
  });
  return response;
}
