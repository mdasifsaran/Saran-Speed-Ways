"use client";
import { useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";

type Field = "name" | "email" | "phone" | "subject" | "message";
const empty = { name: "", email: "", phone: "", subject: "", message: "" };
export function ContactEnquiryForm({
  initialMessage = "",
  initialSubject = "",
}: { initialMessage?: string; initialSubject?: string } = {}) {
  const [values, setValues] = useState({
      ...empty,
      message: initialMessage,
      subject: initialSubject,
    }),
    [errors, setErrors] = useState<Partial<Record<Field, string>>>({}),
    [pending, setPending] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const update = (name: Field, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
    setError("");
    setSuccess("");
  };
  const accessibility = (name: Field) => ({
    id: `enquiry-${name}`,
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `enquiry-${name}-error` : undefined,
  });
  const fieldError = (name: Field) =>
    errors[name] ? (
      <span className="contact-field-error" id={`enquiry-${name}-error`}>
        {errors[name]}
      </span>
    ) : null;
  return (
    <form
      ref={form}
      className="contact-enquiry-form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        setError("");
        setSuccess("");
        const data = Object.fromEntries(
          Object.entries(values).map(([key, value]) => [key, value.trim()]),
        ) as typeof empty;
        const next: Partial<Record<Field, string>> = {};
        if (data.name.length < 2) next.name = "Enter your full name.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
          next.email = "Enter a valid email address.";
        if (
          !/^[+\d\s().-]+$/.test(data.phone) ||
          data.phone.replace(/\D/g, "").length < 7 ||
          data.phone.replace(/\D/g, "").length > 15
        )
          next.phone = "Enter a valid contact number.";
        if (!data.subject)
          next.subject = "Choose what you would like help with.";
        if (data.message.length < 10)
          next.message =
            "Please add at least 10 characters about your enquiry.";
        setErrors(next);
        const first = Object.keys(next)[0] as Field | undefined;
        if (first) {
          form.current
            ?.querySelector<HTMLElement>(`[name="${first}"]`)
            ?.focus();
          return;
        }
        setPending(true);
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...data, email: data.email.toLowerCase() }),
          });
          const result = await res.json().catch(() => null);
          if (!res.ok)
            throw Error(
              result?.error ||
                "We couldn’t send your enquiry. Please try again.",
            );
          setSuccess(
            result?.message || "Thank you. Your enquiry has been received.",
          );
          setValues(empty);
        } catch (e) {
          setError(
            e instanceof Error
              ? e.message
              : "We couldn’t send your enquiry. Please try again.",
          );
        } finally {
          setPending(false);
        }
      }}
    >
      <fieldset disabled={pending}>
        <legend className="faq-sr-only">
          Your contact and shipment details
        </legend>
        <div className="contact-fields-grid">
          <label htmlFor="enquiry-name">
            Full name <span>*</span>
            <input
              {...accessibility("name")}
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              autoComplete="name"
              placeholder="Your full name"
              maxLength={120}
              required
            />
            {fieldError("name")}
          </label>
          <label htmlFor="enquiry-email">
            Email address <span>*</span>
            <input
              {...accessibility("email")}
              type="email"
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
              autoComplete="email"
              placeholder="you@company.com"
              maxLength={254}
              required
            />
            {fieldError("email")}
          </label>
          <label htmlFor="enquiry-phone">
            Phone number <span>*</span>
            <input
              {...accessibility("phone")}
              type="tel"
              value={values.phone}
              onChange={(e) => update("phone", e.target.value)}
              autoComplete="tel"
              placeholder="Your contact number"
              maxLength={25}
              required
            />
            {fieldError("phone")}
          </label>
          <label htmlFor="enquiry-subject">
            How can we help? <span>*</span>
            <select
              {...accessibility("subject")}
              value={values.subject}
              onChange={(e) => update("subject", e.target.value)}
              required
            >
              <option value="">Select an enquiry type</option>
              {[
                "Transport quotation",
                "Booking enquiry",
                "Existing shipment",
                "Warehousing & logistics",
                "Partnerships",
                "Careers",
                "General enquiry",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            {fieldError("subject")}
          </label>
          <label htmlFor="enquiry-message" className="contact-message-field">
            Tell us what you need <span>*</span>
            <textarea
              {...accessibility("message")}
              value={values.message}
              onChange={(e) => update("message", e.target.value)}
              placeholder="Share your pickup and delivery locations, goods, approximate weight and preferred date. For an existing shipment, include your LR number."
              rows={5}
              maxLength={5000}
              required
            />
            {fieldError("message")}
          </label>
        </div>
      </fieldset>
      {error && (
        <p className="contact-submit-error" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="contact-submit-success" role="status">
          <CheckCircle2 size={20} />
          {success}
        </p>
      )}
      <button className="marketing-button contact-submit" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" size={19} />
            Sending enquiry…
          </>
        ) : (
          <>
            Send enquiry
            <ArrowRight size={19} />
          </>
        )}
      </button>
      <p className="contact-form-note">
        <ShieldCheck size={16} aria-hidden="true" />
        Your details help our team respond to your enquiry.
      </p>
    </form>
  );
}
