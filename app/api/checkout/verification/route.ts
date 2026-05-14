import { NextResponse } from "next/server";
import { decodeSignedVerified, EMAIL_VERIFIED_COOKIE } from "@/lib/checkout-otp-server";

export async function GET(request: Request) {
  const raw = request.cookies.get(EMAIL_VERIFIED_COOKIE)?.value;
  if (!raw) {
    return NextResponse.json({ verified: false as const });
  }

  const payload = decodeSignedVerified(raw);
  if (!payload || Date.now() > payload.exp) {
    const res = NextResponse.json({ verified: false as const });
    res.cookies.set(EMAIL_VERIFIED_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
    return res;
  }

  return NextResponse.json({ verified: true as const, email: payload.e });
}
