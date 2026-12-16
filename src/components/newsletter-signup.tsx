"use client";

import { useRef, useState } from "react";
import { ArrowRight, Loader2, Mail } from "lucide-react";

export function NewsletterSignup() {
  const input = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  return (
    <form
      className="faq-newsletter-form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        setError("");
        setMessage("");
        const value = email.trim();
        if (!value || !input.current?.validity.valid) {
          setError("Enter a valid email address to subscribe.");
          input.current?.focus();
          return;
        }
        setPending(true);
        try {
          const response = await fetch("/api/newsletter", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: value.toLowerCase() }),
          });
          const result = await response.json();
          if (!response.ok)
            throw new Error(
              result.error ?? "Unable to subscribe. Please try again.",
            );
          setMessage(result.message ?? "Subscription saved.");
          setEmail("");
        } catch (error) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to subscribe. Please try again.",
          );
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="faq-newsletter-fields">
        <label className={`faq-newsletter-email${error ? " has-error" : ""}`}>
          <Mail size={18} aria-hidden="true" />
          <span className="faq-sr-only">Email address for updates</span>
          <input
            ref={input}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Enter your email address"
            maxLength={254}
            value={email}
            required
            disabled={pending}
            aria-invalid={!!error}
            aria-describedby={error ? "faq-newsletter-error" : undefined}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
              setMessage("");
            }}
          />
        </label>
        <button type="submit" disabled={pending}>
          {pending ? "Subscribing…" : "Subscribe"}
          {pending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <ArrowRight size={19} />
          )}
        </button>
      </div>
      {error && (
        <p
          className="faq-newsletter-error"
          id="faq-newsletter-error"
          role="alert"
        >
          {error}
        </p>
      )}
      {message && (
        <p className="faq-newsletter-success" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
