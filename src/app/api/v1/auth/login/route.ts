import { NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().min(6).optional(),
});

/**
 * Mock auth — sets an HttpOnly cookie so middleware can gate `/admin/*`.
 * Replace with real JWT issuance when backend exists.
 */
export async function POST(req: Request) {
  const json = await req.json().catch(() => ({}));
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const res = NextResponse.json({
    ok: true,
    accessToken: "mock_access",
    refreshToken: "mock_refresh",
    expiresIn: 3600,
  });
  res.cookies.set("uc_session", "mock", {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
