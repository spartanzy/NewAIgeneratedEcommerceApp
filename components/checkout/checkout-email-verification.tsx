"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { cn } from "@/lib/utils";

const RESEND_COOLDOWN_MS = 45_000;

function formatMmSs(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

type Props = {
  onVerified: (email: string) => void;
};

export function CheckoutEmailVerification({ onVerified }: Props) {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [resendReadyAt, setResendReadyAt] = useState(0);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const refreshTimer = useCallback(() => {
    if (!expiresAt) {
      setSecondsLeft(0);
      return;
    }
    setSecondsLeft(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)));
  }, [expiresAt]);

  useEffect(() => {
    refreshTimer();
    const id = window.setInterval(refreshTimer, 1000);
    return () => window.clearInterval(id);
  }, [refreshTimer]);

  useEffect(() => {
    const tick = () => {
      setResendSecondsLeft(Math.max(0, Math.ceil((resendReadyAt - Date.now()) / 1000)));
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [resendReadyAt]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/checkout/verification", { credentials: "include" });
        const data = (await res.json()) as { verified?: boolean; email?: string };
        if (!cancelled && data.verified && data.email) {
          onVerified(data.email);
        }
      } catch {
        /* ignore */
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onVerified]);

  const otpExpired = otpSent && secondsLeft <= 0;
  const canResend = Date.now() >= resendReadyAt && !sending;
  const resendDisabled = !canResend || sending;

  const handleSend = async (isResend = false) => {
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/checkout/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; expiresAt?: number; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not send code.");
        return;
      }
      if (data.expiresAt) {
        setExpiresAt(data.expiresAt);
        setSecondsLeft(Math.max(0, Math.ceil((data.expiresAt - Date.now()) / 1000)));
      }
      setOtpSent(true);
      setOtp("");
      setResendReadyAt(Date.now() + RESEND_COOLDOWN_MS);
      if (isResend && process.env.NODE_ENV === "development") {
        setError(null);
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSending(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otp.length !== 6) {
      setError("Enter the full 6-digit code.");
      return;
    }
    if (otpExpired) {
      setError("This code has expired. Request a new one.");
      return;
    }
    setVerifying(true);
    try {
      const res = await fetch("/api/checkout/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, otp }),
      });
      const data = (await res.json()) as { ok?: boolean; email?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Verification failed.");
        return;
      }
      if (data.email) {
        onVerified(data.email);
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setVerifying(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
        Checking verification…
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl p-6 lg:p-8"
    >
      <div className="flex items-start gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-semibold">Verify your email</h2>
          <p className="text-sm text-muted-foreground mt-1">
            We send a 6-digit code to your inbox. You can continue to checkout after you confirm
            it.
          </p>
        </div>
      </div>

      <form onSubmit={handleVerify} className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="checkout-verify-email">Email</Label>
            {otpSent && (
              <button
                type="button"
                className="text-xs text-primary hover:underline"
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                  setExpiresAt(null);
                  setSecondsLeft(0);
                  setError(null);
                }}
              >
                Change email
              </button>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="checkout-verify-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={otpSent && !otpExpired}
                required
              />
            </div>
            <Button
              type="button"
              variant={otpSent ? "outline" : "default"}
              className="sm:w-40 shrink-0"
              disabled={sending || !email.trim() || (otpSent && resendDisabled)}
              onClick={() => handleSend(otpSent)}
            >
              {sending ? (
                "Sending…"
              ) : otpSent ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Resend
                </>
              ) : (
                "Send code"
              )}
            </Button>
          </div>
          {otpSent && resendSecondsLeft > 0 && (
            <p className="text-xs text-muted-foreground">
              Resend available in {formatMmSs(resendSecondsLeft)}
            </p>
          )}
        </div>

        {otpSent && (
          <div className="space-y-3">
            <Label>6-digit code</Label>
              <InputOTP
              maxLength={6}
              value={otp}
              onChange={(v) => {
                setError(null);
                setOtp(v);
              }}
              disabled={otpExpired}
              containerClassName="gap-2"
            >
              <InputOTPGroup>
                {Array.from({ length: 6 }).map((_, i) => (
                  <InputOTPSlot key={i} index={i} className="h-11 w-10 rounded-md" />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <div
              className={cn(
                "flex flex-wrap items-center gap-x-4 gap-y-2 text-sm",
                otpExpired ? "text-destructive" : "text-muted-foreground"
              )}
            >
              <span>
                {otpExpired ? "Code expired." : `Code expires in ${formatMmSs(secondsLeft)}`}
              </span>
              <Button
                type="button"
                variant="link"
                className="h-auto p-0 text-primary"
                disabled={resendDisabled}
                onClick={() => handleSend(true)}
              >
                Resend code
              </Button>
            </div>
          </div>
        )}

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        {otpSent && (
          <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={verifying || otpExpired || otp.length !== 6}>
            {verifying ? "Verifying…" : "Verify & continue"}
          </Button>
        )}
      </form>

      {process.env.NODE_ENV === "development" && (
        <p className="mt-6 text-xs text-muted-foreground border-t border-border pt-4">
          Development: the OTP is printed in the server terminal when you send the code.
        </p>
      )}
    </motion.div>
  );
}
