import { NextResponse } from "next/server";
import { getSessionCookieOptions, USER_SESSION_COOKIE } from "../../../../lib/user-session";

export async function POST() {
  const res = NextResponse.json({ ok: true, message: "Logout berhasil" });
  res.cookies.set(USER_SESSION_COOKIE, "", getSessionCookieOptions(0));
  return res;
}
