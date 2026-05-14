import { NextResponse } from "next/server";
import {
  decodeSignedVerified,
  EMAIL_VERIFIED_COOKIE,
  encodeSignedChallenge,
  generateOtp,
  hashOtp,
  normalizeEmail,
  OTP_CHALLENGE_COOKIE,
  OTP_TTL_MS,
} from "@/lib/checkout-otp-server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email =
    typeof body === "object" && body !== null && "email" in body
      ? String((body as { email: unknown }).email)
      : "";
  const normalized = normalizeEmail(email);

  if (!normalized || !EMAIL_RE.test(normalized)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const otp = generateOtp();
  const exp = Date.now() + OTP_TTL_MS;
  const payload = { v: 1 as const, e: normalized, exp, h: hashOtp(normalized, otp) };
  const cookieValue = encodeSignedChallenge(payload);

  if (process.env.NODE_ENV === "development") {
    console.info(`[checkout-otp] Simulated email to ${normalized} — code: ${otp}`);
  }

  const res = NextResponse.json({
    ok: true as const,
    expiresAt: exp,
    email: normalized,
  });

  res.cookies.set(OTP_CHALLENGE_COOKIE, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.ceil(OTP_TTL_MS / 1000),
  });

  const existingVerified = request.cookies.get(EMAIL_VERIFIED_COOKIE)?.value;
  if (existingVerified) {
    const verified = decodeSignedVerified(existingVerified);
    if (verified && verified.e !== normalized) {
      res.cookies.set(EMAIL_VERIFIED_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
    }
  }

  return res;
}
