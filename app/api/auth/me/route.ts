import { NextResponse } from "next/server";
import { getSessionUserFromRequest } from "../../../../lib/user-session";

export async function GET(req: Request) {
  const user = getSessionUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    user: { id: user.id, name: user.name, email: user.email },
  });
}
