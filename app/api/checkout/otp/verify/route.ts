import { NextResponse } from "next/server";
import {
  decodeSignedChallenge,
  EMAIL_VERIFIED_COOKIE,
  encodeSignedVerified,
  hashOtp,
  normalizeEmail,
  OTP_CHALLENGE_COOKIE,
  VERIFIED_TTL_MS,
  safeEqualHash,
} from "@/lib/checkout-otp-server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const b = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
  const email = typeof b.email === "string" ? b.email : "";
  const otp = typeof b.otp === "string" ? b.otp.replace(/\s/g, "") : "";
  const normalized = normalizeEmail(email);

  if (!normalized || !EMAIL_RE.test(normalized)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  if (!/^\d{6}$/.test(otp)) {
    return NextResponse.json({ error: "Enter the 6-digit code." }, { status: 400 });
  }

  const raw = request.cookies.get(OTP_CHALLENGE_COOKIE)?.value;
  if (!raw) {
    return NextResponse.json({ error: "No active code. Request a new one." }, { status: 400 });
  }

  const challenge = decodeSignedChallenge(raw);
  if (!challenge || challenge.e !== normalized) {
    return NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
  }

  if (Date.now() > challenge.exp) {
    const res = NextResponse.json({ error: "This code has expired. Request a new one." }, { status: 400 });
    res.cookies.set(OTP_CHALLENGE_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
    return res;
  }

  const candidateHash = hashOtp(normalized, otp);
  if (!safeEqualHash(candidateHash, challenge.h)) {
    return NextResponse.json({ error: "Incorrect code. Try again." }, { status: 400 });
  }

  const verifiedExp = Date.now() + VERIFIED_TTL_MS;
  const verifiedPayload = { v: 1 as const, e: normalized, exp: verifiedExp };
  const verifiedCookie = encodeSignedVerified(verifiedPayload);

  const res = NextResponse.json({ ok: true as const, email: normalized });

  res.cookies.set(OTP_CHALLENGE_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  res.cookies.set(EMAIL_VERIFIED_COOKIE, verifiedCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.ceil(VERIFIED_TTL_MS / 1000),
  });

  return res;
}
