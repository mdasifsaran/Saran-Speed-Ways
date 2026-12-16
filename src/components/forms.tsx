"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import { loginContinuation } from "@/lib/login-return";
import {
  ArrowRight,
  Loader2,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";
import authStyles from "./auth-form.module.css";
export const label = (s: string) =>
  s.replace(/([A-Z])/g, " $1").replace(/^./, (x) => x.toUpperCase());
export function SimpleForm({
  endpoint,
  fields,
  submit = "Save",
  initial = {},
  method = "POST",
  onDone,
  conversion = false,
  options = {},
  optionalFields = [],
}: {
  endpoint: string;
  fields: string[];
  optionalFields?: string[];
  submit?: string;
  initial?: Record<string, unknown>;
  method?: string;
  onDone?: () => void;
  conversion?: boolean;
  options?: Record<string, { value: string; label: string }[]>;
}) {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({ defaultValues: initial });
  const [message, setMessage] = useState(""),
    [error, setError] = useState("");
  const router = useRouter();
  return (
    <form
      onSubmit={handleSubmit(async (data) => {
        setError("");
        setMessage("");
        try {
          const res = await fetch(endpoint, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(
              conversion ? { action: "CONVERT", booking: data } : data,
            ),
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json.error ?? "Unable to save");
          setMessage(
            json.message ??
              `Saved successfully${json.number ? ": " + json.number : ""}.`,
          );
          router.refresh();
          onDone?.();
        } catch (e) {
          setError((e as Error).message);
        }
      })}
    >
      <div className={fields.length > 3 ? "form-grid" : ""}>
        {fields.map((name) => (
          <label className="field" key={name} style={{ marginBottom: 14 }}>
            {label(name)}
            {optionalFields.includes(name) ? " (optional)" : ""}
            {options[name] ? (
              <select
                {...register(name, {
                  required: !optionalFields.includes(name),
                })}
              >
                <option value="">
                  Select {label(name)}
                  {optionalFields.includes(name) ? " (optional)" : ""}
                </option>
                {options[name].map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : ["fragile", "insurance", "present", "active"].includes(name) ? (
              <input type="checkbox" {...register(name)} />
            ) : [
                "message",
                "description",
                "body",
                "instructions",
                "answer",
                "quote",
                "signature",
              ].includes(name) ? (
              <textarea
                {...register(name, {
                  required: !optionalFields.includes(name),
                })}
              />
            ) : name === "status" ? (
              <select {...register(name)}>
                <option>DRAFT</option>
                <option>PUBLISHED</option>
              </select>
            ) : (
              <input
                {...register(name, {
                  required: !optionalFields.includes(name),
                })}
                type={
                  name.toLowerCase().includes("password")
                    ? "password"
                    : name.toLowerCase().includes("email")
                      ? "email"
                      : /Date|Expiry|expiresAt|^date$/.test(name)
                        ? "date"
                        : /amount|weight|capacity|distance|duration|cost|toll|discount|subtotal|taxRate/i.test(
                              name,
                            )
                          ? "number"
                          : "text"
                }
                step="any"
                min={
                  /amount|weight|capacity|distance|duration|cost|toll|discount|subtotal|taxRate/i.test(
                    name,
                  )
                    ? 0
                    : undefined
                }
                minLength={name === "password" ? 12 : undefined}
              />
            )}
          </label>
        ))}
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div className="success" role="status">
          {message}
        </div>
      )}
      <button className="btn" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : null}
        {submit}
        <ArrowRight size={15} />
      </button>
    </form>
  );
}
export function AuthForm({
  mode,
  callbackUrl,
  compact = false,
}: {
  mode: "login" | "register";
  callbackUrl?: string;
  compact?: boolean;
}) {
  const inputId = useId();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(""),
    [pending, setPending] = useState(false);
  if (mode === "register")
    return (
      <SimpleForm
        endpoint="/api/register"
        fields={["name", "email", "phone", "password"]}
        submit="Create account"
      />
    );
  return (
    <form
      className={authStyles.form}
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setError("");
        const data = new FormData(e.currentTarget);
        try {
          const result = await signIn("credentials", {
            email: data.get("email"),
            password: data.get("password"),
            redirect: false,
          });
          if (result?.error)
            setError(
              "Unable to sign in. Check your credentials or try again later.",
            );
          else {
            window.location.assign(loginContinuation(callbackUrl));
          }
        } catch {
          setError("Unable to connect. Please try again.");
        }
        setPending(false);
      }}
    >
      <div className={authStyles.field}>
        <label htmlFor={`${inputId}-email`}>Email address</label>
        <div className={authStyles.inputShell}>
          <Mail size={17} aria-hidden="true" />
          <input
            id={`${inputId}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Enter your email address"
            autoCapitalize="none"
            spellCheck={false}
          />
        </div>
      </div>
      <div className={authStyles.field}>
        <div className={authStyles.labelRow}>
          <label htmlFor={`${inputId}-password`}>Password</label>
          <Link href="/forgot-password">Forgot password?</Link>
        </div>
        <div className={authStyles.inputShell}>
          <LockKeyhole size={17} aria-hidden="true" />
          <input
            id={`${inputId}-password`}
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Enter your password"
          />
          <button
            className={authStyles.toggle}
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>
      {error && (
        <div className={authStyles.error} role="alert">
          {error}
        </div>
      )}
      <button className={authStyles.submit} disabled={pending}>
        {pending ? "Signing in…" : compact ? "Sign in" : "Sign in securely"}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
export function Logout({ mobile = false }: { mobile?: boolean }) {
  return (
    <button
      className="btn secondary small"
      onClick={async () => {
        await signOut({
          callbackUrl:
            mobile || navigator.userAgent.includes("SaranAndroid/")
              ? "/app"
              : "/",
        });
      }}
    >
      Sign out
    </button>
  );
}
export function BookingForm({
  customer,
  quoteId,
  options = {},
}: {
  customer: boolean;
  quoteId?: string;
  options?: Record<string, { value: string; label: string }[]>;
}) {
  const fields = [
    "pickupAddress",
    "pickupCity",
    "pickupState",
    "pickupPin",
    "pickupContact",
    "pickupPhone",
    "deliveryAddress",
    "deliveryCity",
    "deliveryState",
    "deliveryPin",
    "deliveryContact",
    "deliveryPhone",
    "pickupDate",
    "expectedDelivery",
    "goods",
    "category",
    "packages",
    "weight",
    "dimensions",
    "volume",
    "declaredValue",
    "service",
    "vehicleType",
    "instructions",
    "fragile",
    "insurance",
  ];
  return (
    <SimpleForm
      endpoint={quoteId ? "/api/quotations/" + quoteId : "/api/bookings"}
      method={quoteId ? "PATCH" : "POST"}
      conversion={!!quoteId}
      options={options}
      fields={customer ? fields : ["customerId", ...fields]}
      initial={{
        fragile: false,
        insurance: false,
        packages: 1,
        declaredValue: 0,
        volume: 0,
        service: "FTL",
        vehicleType: "Truck",
        instructions: "Standard handling",
      }}
      submit="Submit booking"
    />
  );
}
