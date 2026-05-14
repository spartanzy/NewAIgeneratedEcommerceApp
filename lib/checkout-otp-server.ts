import "server-only";

import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";

export const OTP_CHALLENGE_COOKIE = "checkout_otp_challenge";
export const EMAIL_VERIFIED_COOKIE = "checkout_email_verified";

export const OTP_TTL_MS = 5 * 60 * 1000;
export const VERIFIED_TTL_MS = 2 * 60 * 60 * 1000;

function secret(): string {
  return (
    process.env.CHECKOUT_OTP_SECRET ??
    "development-only-checkout-otp-secret-set-CHECKOUT_OTP_SECRET-in-production"
  );
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function hashOtp(email: string, otp: string): string {
  return createHash("sha256")
    .update(`${secret()}|otp|${normalizeEmail(email)}|${otp}`)
    .digest("hex");
}

export function generateOtp(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

type ChallengePayload = { v: 1; e: string; exp: number; h: string };

export function encodeSignedChallenge(payload: ChallengePayload): string {
  const payloadStr = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(payloadStr).digest("hex");
  return `${payloadStr}.${sig}`;
}

export function decodeSignedChallenge(cookieVal: string): ChallengePayload | null {
  const dot = cookieVal.lastIndexOf(".");
  if (dot <= 0) return null;
  const payloadStr = cookieVal.slice(0, dot);
  const sig = cookieVal.slice(dot + 1);
  const expectedSig = createHmac("sha256", secret()).update(payloadStr).digest("hex");
  try {
    if (
      sig.length !== expectedSig.length ||
      !timingSafeEqual(Buffer.from(sig, "utf8"), Buffer.from(expectedSig, "utf8"))
    ) {
      return null;
    }
  } catch {
    return null;
  }
  try {
    const obj = JSON.parse(Buffer.from(payloadStr, "base64url").toString("utf8")) as ChallengePayload;
    if (obj.v !== 1 || typeof obj.e !== "string" || typeof obj.exp !== "number" || typeof obj.h !== "string") {
      return null;
    }
    return obj;
  } catch {
    return null;
  }
}

type VerifiedPayload = { v: 1; e: string; exp: number };

export function encodeSignedVerified(payload: VerifiedPayload): string {
  const payloadStr = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(payloadStr).digest("hex");
  return `${payloadStr}.${sig}`;
}

export function decodeSignedVerified(cookieVal: string): VerifiedPayload | null {
  const dot = cookieVal.lastIndexOf(".");
  if (dot <= 0) return null;
  const payloadStr = cookieVal.slice(0, dot);
  const sig = cookieVal.slice(dot + 1);
  const expectedSig = createHmac("sha256", secret()).update(payloadStr).digest("hex");
  try {
    if (
      sig.length !== expectedSig.length ||
      !timingSafeEqual(Buffer.from(sig, "utf8"), Buffer.from(expectedSig, "utf8"))
    ) {
      return null;
    }
  } catch {
    return null;
  }
  try {
    const obj = JSON.parse(Buffer.from(payloadStr, "base64url").toString("utf8")) as VerifiedPayload;
    if (obj.v !== 1 || typeof obj.e !== "string" || typeof obj.exp !== "number") {
      return null;
    }
    return obj;
  } catch {
    return null;
  }
}

export function safeEqualHash(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, "hex");
    const bb = Buffer.from(b, "hex");
    if (ba.length !== bb.length) return false;
    return timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}
