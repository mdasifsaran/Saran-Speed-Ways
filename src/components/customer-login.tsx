"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { Smartphone, Apple, ArrowRight } from "lucide-react";
import { loginContinuation } from "@/lib/login-return";
import { AuthForm } from "./forms";
export function CustomerLogin({
  google,
  apple,
  phone,
  callbackUrl,
}: {
  google: boolean;
  apple: boolean;
  phone: boolean;
  callbackUrl?: string;
}) {
  const [mobile, setMobile] = useState(false),
    [sent, setSent] = useState(false),
    [number, setNumber] = useState(""),
    [code, setCode] = useState(""),
    [error, setError] = useState(""),
    [pending, setPending] = useState(false);
  async function social(provider: string, ready: boolean) {
    if (!ready) {
      setError(
        `${provider === "google" ? "Google" : "Apple"} sign-in is awaiting provider setup. Email sign-in is available below.`,
      );
      return;
    }
    await signIn(provider, { callbackUrl: loginContinuation(callbackUrl) });
  }
  return (
    <>
      <AuthForm mode="login" callbackUrl={callbackUrl} />
      {(google || apple || phone) && (
        <div className="auth-divider">Or continue with</div>
      )}
      {google && (
        <button
          type="button"
          className="provider-button"
          onClick={() => social("google", google)}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.6a4.8 4.8 0 0 1-2.1 3.2v2.6h3.4c2-1.9 3.1-4.5 3.1-7.7Z"
            />
            <path
              fill="#34A853"
              d="M12 22c2.7 0 5-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.9-5.8-4.4H2.7v2.7A10 10 0 0 0 12 22Z"
            />
            <path
              fill="#FBBC05"
              d="M6.2 13.5a6 6 0 0 1 0-3V7.8H2.7a10 10 0 0 0 0 8.4Z"
            />
            <path
              fill="#EA4335"
              d="M12 6.1c1.6 0 3 .5 4.1 1.6l3.1-3A10 10 0 0 0 2.7 7.8l3.5 2.7A6.1 6.1 0 0 1 12 6.1Z"
            />
          </svg>
          Continue with Google
        </button>
      )}
      {apple && (
        <button
          type="button"
          className="provider-button"
          onClick={() => social("apple", apple)}
        >
          <Apple size={20} />
          Continue with Apple
        </button>
      )}
      {phone && (
        <button
          type="button"
          aria-expanded={mobile}
          aria-controls="phone-signin-form"
          className="provider-button"
          onClick={() => {
            setMobile(!mobile);
            setError(
              phone
                ? ""
                : "Mobile OTP is awaiting SMS service setup. Email sign-in is available below.",
            );
          }}
        >
          <Smartphone size={19} />
          Continue with mobile
        </button>
      )}
      {mobile && phone && (
        <form
          id="phone-signin-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setPending(true);
            setError("");
            try {
              if (!sent) {
                const r = await fetch("/api/auth/phone/send", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ phone: number }),
                  }),
                  j = await r.json();
                if (!r.ok) throw new Error(j.error);
                setSent(true);
              } else {
                const r = await signIn("phone", {
                  phone: number,
                  code,
                  redirect: false,
                });
                if (r?.error)
                  throw new Error(
                    "Incorrect or expired code. Please try again.",
                  );
                window.location.assign(loginContinuation(callbackUrl));
              }
            } catch (e) {
              setError((e as Error).message);
            }
            setPending(false);
          }}
        >
          <label className="field">
            Mobile number
            <input
              type="tel"
              required
              placeholder="+91 9876543210"
              value={number}
              readOnly={sent}
              onChange={(e) => setNumber(e.target.value.replaceAll(" ", ""))}
            />
          </label>
          {sent && (
            <label className="field">
              Verification code
              <input
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
          )}
          <button className="btn navy" disabled={pending}>
            {pending
              ? "Please wait…"
              : sent
                ? "Verify & sign in"
                : "Send verification code"}
            <ArrowRight size={16} />
          </button>
          {sent && (
            <button
              className="provider-button"
              type="button"
              onClick={() => {
                setSent(false);
                setCode("");
              }}
            >
              Change number / resend
            </button>
          )}
        </form>
      )}
      {error && (
        <div className="notice" role="status">
          {error}
        </div>
      )}
    </>
  );
}
