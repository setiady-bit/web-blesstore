import crypto from "crypto";

export const USER_SESSION_COOKIE = "blesstore_session";
const SESSION_TTL_SECONDS = 30 * 60;

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  exp: number;
};

const base64url = (input: Buffer | string) => Buffer.from(input).toString("base64url");

const getSecret = () => process.env.SESSION_SECRET || "dev-only-insecure-session-secret";

const sign = (data: string) => {
  const hmac = crypto.createHmac("sha256", getSecret());
  hmac.update(data);
  return base64url(hmac.digest());
};

export const createSessionToken = (user: { id: number; name: string; email: string }) => {
  const payload: SessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadEncoded = base64url(JSON.stringify(payload));
  const signature = sign(payloadEncoded);
  return `${payloadEncoded}.${signature}`;
};

export const verifySessionToken = (token?: string | null): SessionUser | null => {
  if (!token) return null;
  const [payloadEncoded, signature] = token.split(".");
  if (!payloadEncoded || !signature) return null;

  const expected = sign(payloadEncoded);
  if (expected !== signature) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadEncoded, "base64url").toString("utf-8")) as SessionUser;
    if (!payload?.id || !payload?.exp || Math.floor(Date.now() / 1000) > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
};

const parseCookies = (cookieHeader: string | null) => {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (!key) continue;
    out[key] = decodeURIComponent(rest.join("=") || "");
  }
  return out;
};

export const getSessionUserFromRequest = (req: Request): SessionUser | null => {
  const cookies = parseCookies(req.headers.get("cookie"));
  const token = cookies[USER_SESSION_COOKIE];
  return verifySessionToken(token);
};

export const getSessionCookieOptions = (maxAge = SESSION_TTL_SECONDS) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});
