import { NextResponse } from "next/server";
import {
  isSameOrigin,
  SESSION_COOKIE,
  userFromPayload,
  verifyShooToken,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as { idToken?: unknown } | null;
  if (typeof body?.idToken !== "string" || body.idToken.length > 16_384) {
    return NextResponse.json({ error: "Missing idToken" }, { status: 400 });
  }

  try {
    const user = userFromPayload(await verifyShooToken(body.idToken));
    const response = NextResponse.json({ user });
    response.cookies.set(SESSION_COOKIE, body.idToken, {
      httpOnly: true,
      secure: new URL(process.env.APP_ORIGIN ?? "http://localhost:3000").protocol === "https:",
      sameSite: "lax",
      path: "/",
      expires: new Date(user.expiresAt * 1000),
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid Shoo token" }, { status: 401 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed" }, { status: 403 });
  }
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
