"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  CloudCheck,
  Headphones,
  Loader2,
  LockKeyhole,
  Mail,
  RefreshCw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import {
  changedCustomerProfile,
  customerProfileChanges,
  customerProfileFields,
  normalizeCustomerProfile,
  type CustomerProfileDraft,
  type CustomerProfileField,
} from "@/lib/customer-profile";
import styles from "./customer-account-form.module.css";

type Profile = {
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  gstin: string | null;
};
type SaveState = "idle" | "waiting" | "saving" | "saved" | "error" | "invalid";

export function CustomerAccountForm({ user }: { user: Profile }) {
  const router = useRouter();
  const initial = {
    name: user.name,
    phone: user.phone ?? "",
    company: user.company ?? "",
    gstin: user.gstin ?? "",
  };
  const [draft, setDraft] = useState<CustomerProfileDraft>(initial);
  const [status, setStatus] = useState<SaveState>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<
    Partial<Record<CustomerProfileField, string>>
  >({});
  const draftRef = useRef(draft);
  const savedRef = useRef(normalizeCustomerProfile(initial));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flight = useRef<Promise<boolean> | null>(null);
  const mounted = useRef(true);

  const persist = useCallback(
    function saveChanges(): Promise<boolean> {
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
      // A second edit waits for the current write, then saves only the latest changes.
      if (flight.current)
        return flight.current.then((ok) => (ok ? saveChanges() : false));
      const changes = changedCustomerProfile(
        draftRef.current,
        savedRef.current,
      );
      if (!Object.keys(changes).length) {
        if (mounted.current) {
          setStatus("saved");
          setErrors({});
          setMessage("");
        }
        return Promise.resolve(true);
      }
      const parsed = customerProfileChanges.safeParse(changes);
      if (!parsed.success) {
        if (mounted.current) {
          const fieldErrors: Partial<Record<CustomerProfileField, string>> = {};
          for (const issue of parsed.error.issues)
            if (issue.path[0])
              fieldErrors[issue.path[0] as CustomerProfileField] =
                issue.message;
          setErrors(fieldErrors);
          setStatus("invalid");
        }
        return Promise.resolve(false);
      }
      if (mounted.current) {
        setStatus("saving");
        setErrors({});
        setMessage("");
      }
      const task = (async () => {
        try {
          const response = await fetch("/api/customer-profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(parsed.data),
            keepalive: true,
          });
          const data = await response.json();
          if (!response.ok) {
            if (mounted.current && data.issues) {
              const fieldErrors: Partial<Record<CustomerProfileField, string>> =
                {};
              for (const key of customerProfileFields)
                if (data.issues[key]?.[0])
                  fieldErrors[key] = data.issues[key][0];
              setErrors(fieldErrors);
            }
            throw new Error(
              data.error ?? "We couldn’t save your changes. Please retry.",
            );
          }
          const latest = { ...draftRef.current };
          for (const key of customerProfileFields) {
            if (!(key in parsed.data)) continue;
            const saved = data.profile[key] ?? "";
            savedRef.current[key] = saved;
            // Never replace text entered while this request was in progress.
            if (normalizeCustomerProfile(latest)[key] === parsed.data[key])
              latest[key] = saved;
          }
          draftRef.current = latest;
          if (mounted.current) {
            setDraft(latest);
            const pending =
              Object.keys(changedCustomerProfile(latest, savedRef.current))
                .length > 0;
            setStatus(pending ? "waiting" : "saved");
            if (!pending) router.refresh();
          }
          return true;
        } catch (error) {
          if (mounted.current) {
            setStatus("error");
            setMessage(
              error instanceof Error
                ? error.message
                : "Unable to save. Check your connection and retry.",
            );
          }
          return false;
        } finally {
          flight.current = null;
        }
      })();
      flight.current = task;
      return task.then((ok) =>
        ok &&
        Object.keys(changedCustomerProfile(draftRef.current, savedRef.current))
          .length
          ? saveChanges()
          : ok,
      );
    },
    [router],
  );

  useEffect(() => {
    mounted.current = true;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (
        flight.current ||
        Object.keys(changedCustomerProfile(draftRef.current, savedRef.current))
          .length
      ) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      mounted.current = false;
      window.removeEventListener("beforeunload", beforeUnload);
      // Flush a pending debounce when navigating to another customer page.
      void persist();
    };
  }, [persist]);

  function update(field: CustomerProfileField, value: string) {
    const next = { ...draftRef.current, [field]: value };
    draftRef.current = next;
    setDraft(next);
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setMessage("");
    setStatus(flight.current ? "saving" : "waiting");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void persist(), 900);
  }
  const dirty =
    Object.keys(changedCustomerProfile(draft, savedRef.current)).length > 0;
  const summaryName = draft.name.trim() || user.name;
  const initials = summaryName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const statusText = {
    idle: "Auto-save is on",
    waiting: "Unsaved changes",
    saving: "Saving your changes…",
    saved: "All changes saved",
    error: "Changes haven’t been saved",
    invalid: "Check the highlighted fields",
  }[status];

  function field(
    key: CustomerProfileField,
    label: string,
    placeholder: string,
    maxLength: number,
    autoComplete?: string,
  ) {
    return (
      <div className={styles.field}>
        <label htmlFor={`profile-${key}`}>
          {label}
          {key !== "name" && <span>Optional</span>}
        </label>
        <input
          id={`profile-${key}`}
          name={key}
          value={draft[key]}
          placeholder={placeholder}
          maxLength={maxLength}
          autoComplete={autoComplete}
          type={key === "phone" ? "tel" : "text"}
          required={key === "name"}
          onChange={(event) => update(key, event.target.value)}
          onBlur={() => void persist()}
          aria-invalid={!!errors[key]}
          aria-describedby={errors[key] ? `profile-${key}-error` : undefined}
          spellCheck={key === "gstin" ? false : undefined}
          autoCapitalize={key === "gstin" ? "characters" : undefined}
        />
        {errors[key] && (
          <p className={styles.fieldError} id={`profile-${key}-error`}>
            {errors[key]}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className={styles.layout}>
      <aside className={styles.summary}>
        <div className={styles.summaryTop}>
          <span className={styles.avatar}>{initials}</span>
          <span className={styles.customerBadge}>
            <ShieldCheck size={14} />
            Customer
          </span>
        </div>
        <h2>{summaryName}</h2>
        <p className={styles.email}>{user.email}</p>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <CloudCheck size={21} />
          <div>
            <strong>Always up to date</strong>
            <p>Your changes save automatically to your account.</p>
          </div>
        </div>
        <div className={styles.summaryItem}>
          <LockKeyhole size={20} />
          <div>
            <strong>Your personal space</strong>
            <p>Your profile stays connected to your bookings and shipments.</p>
          </div>
        </div>
        <Link href="/contact" className={styles.help}>
          <Headphones size={18} />
          Need a hand?
          <ArrowUpRight size={17} />
        </Link>
      </aside>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          void persist();
        }}
      >
        <section className={styles.card}>
          <div className={styles.cardHeading}>
            <span className={styles.sectionIcon}>
              <UserRound size={23} />
            </span>
            <div>
              <h2>Personal details</h2>
              <p>A little about you, so we can stay connected.</p>
            </div>
            <span className={styles.editable}>Editable</span>
          </div>
          <div className={styles.fields}>
            {field("name", "Full name", "Enter your full name", 200, "name")}
            {field("phone", "Phone number", "+91 98765 43210", 20, "tel")}
          </div>
          <div className={styles.loginEmail}>
            <Mail size={21} />
            <div>
              <span>Login email</span>
              <strong>{user.email}</strong>
              <p>Contact our team if you need to change your sign-in email.</p>
            </div>
            <LockKeyhole size={17} />
          </div>
        </section>
        <section className={styles.card}>
          <div className={styles.cardHeading}>
            <span className={`${styles.sectionIcon} ${styles.businessIcon}`}>
              <Building2 size={23} />
            </span>
            <div>
              <h2>Business details</h2>
              <p>Keep your company information in one place.</p>
            </div>
            <span className={styles.editable}>Editable</span>
          </div>
          <div className={styles.fields}>
            {field(
              "company",
              "Company name",
              "Enter company name",
              200,
              "organization",
            )}
            {field("gstin", "GSTIN", "Enter GSTIN, if applicable", 15)}
          </div>
        </section>
        <div className={styles.saveBar} data-state={status}>
          <div className={styles.saveStatus} role="status" aria-live="polite">
            {status === "saving" ? (
              <Loader2 className={styles.spinner} size={21} />
            ) : status === "saved" ? (
              <CheckCircle2 size={21} />
            ) : (
              <CloudCheck size={21} />
            )}
            <div>
              <strong>{statusText}</strong>
              <p>
                {status === "error" || status === "invalid"
                  ? "Your edits are still here. Correct them or retry."
                  : "Changes save when you finish typing."}
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={status === "saving" || (!dirty && status !== "error")}
          >
            {status === "error" ? (
              <RefreshCw size={17} />
            ) : status === "saved" && !dirty ? (
              <Check size={17} />
            ) : (
              <Save size={17} />
            )}
            {status === "error"
              ? "Retry save"
              : status === "saving"
                ? "Saving…"
                : status === "saved" && !dirty
                  ? "Saved"
                  : "Save now"}
          </button>
        </div>
        {message && (
          <p className={styles.error} role="alert">
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
