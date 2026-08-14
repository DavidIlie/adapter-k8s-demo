import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";

export const SESSION_COOKIE = "shoo_session";
const SHOO_ISSUER = "https://shoo.dev";
const jwks = createRemoteJWKSet(new URL("/.well-known/jwks.json", SHOO_ISSUER));

export type DemoUser = {
  id: string;
  email: string | null;
  name: string | null;
  picture: string | null;
  expiresAt: number;
};

function appOrigin() {
  return new URL(process.env.APP_ORIGIN ?? "http://localhost:3000").origin;
}

export function isSameOrigin(origin: string | null) {
  return origin === appOrigin();
}

export async function verifyShooToken(idToken: string) {
  const { payload } = await jwtVerify(idToken, jwks, {
    issuer: SHOO_ISSUER,
    audience: `origin:${appOrigin()}`,
  });

  if (typeof payload.pairwise_sub !== "string" || typeof payload.exp !== "number") {
    throw new Error("Shoo token is missing required identity claims");
  }

  return payload;
}

export function userFromPayload(payload: JWTPayload): DemoUser {
  return {
    id: payload.pairwise_sub as string,
    email: typeof payload.email === "string" ? payload.email : null,
    name: typeof payload.name === "string" ? payload.name : null,
    picture: typeof payload.picture === "string" ? payload.picture : null,
    expiresAt: payload.exp as number,
  };
}

export async function getCurrentUser(): Promise<DemoUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    return userFromPayload(await verifyShooToken(token));
  } catch {
    return null;
  }
}
