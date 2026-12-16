"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, KeyRound, UserPlus, Check, Share2 } from "lucide-react";
import type { Options } from "@/lib/form-options";
type Credentials = {
  email: string;
  password: string;
  loginPath: string;
  message: string;
};
function CredentialCard({ value }: { value: Credentials }) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState("");
  const invitation = () =>
    `SARAN SPEED WAYS — Your account\nLogin: ${window.location.origin}${value.loginPath}\nEmail: ${value.email}\nPassword: ${value.password}\nSign in and change your password in My profile. Please keep these details private.`;
  async function copyInvitation() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(invitation());
      } else {
        const field = document.createElement("textarea");
        field.value = invitation();
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const success = document.execCommand("copy");
        field.remove();
        if (!success) throw new Error("Clipboard unavailable");
      }
      setCopied(true);
      setFeedback(
        "Invitation copied. Paste it into a private message to the account holder.",
      );
    } catch {
      setFeedback(
        "Clipboard is unavailable. Select and copy the login details above.",
      );
    }
  }
  return (
    <section className="credential-card" aria-label="Generated credentials">
      <h2>
        <KeyRound size={22} /> Login credentials
      </h2>
      <p role="status">{value.message}</p>
      <dl>
        <dt>Login page</dt>
        <dd>
          <Link href={value.loginPath}>{value.loginPath}</Link>
        </dd>
        <dt>Email</dt>
        <dd>{value.email}</dd>
        <dt>Password</dt>
        <dd>
          <code>{value.password}</code>
        </dd>
      </dl>
      <p className="muted">
        Copy these details before leaving this page. Passwords are stored as
        hashes. Employees can change their password from Profile after signing
        in.
      </p>
      <div className="flex" style={{ flexWrap: "wrap" }}>
        <button
          type="button"
          className="btn secondary"
          onClick={copyInvitation}
        >
          {copied ? <Check size={17} /> : <Copy size={17} />}
          {copied ? "Copied" : "Copy credentials"}
        </button>
        <button
          type="button"
          className="btn"
          onClick={async () => {
            if (!navigator.share) {
              await copyInvitation();
              return;
            }
            try {
              await navigator.share({
                title: "Saran Speed Ways account",
                text: invitation(),
              });
              setFeedback("Invitation handed to your selected sharing app.");
            } catch (error) {
              if (error instanceof Error && error.name === "AbortError") return;
              setFeedback(
                "Sharing is unavailable. Use Copy credentials to forward the invitation.",
              );
            }
          }}
        >
          <Share2 size={17} /> Share invitation
        </button>
      </div>
      {feedback && (
        <p className="muted spacer" role="status">
          {feedback}
        </p>
      )}
    </section>
  );
}
export function AccountForm({
  options,
  customer = false,
}: {
  options: Options;
  customer?: boolean;
}) {
  const [credentials, setCredentials] = useState<Credentials | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [role, setRole] = useState("BOOKING_EXECUTIVE");
  const router = useRouter();
  if (credentials)
    return (
      <>
        <CredentialCard value={credentials} />
        <button
          className="btn secondary spacer"
          onClick={() => setCredentials(null)}
        >
          Create another account
        </button>
      </>
    );
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError("");
        const data = Object.fromEntries(new FormData(event.currentTarget));
        try {
          const response = await fetch(
            customer ? "/api/customers" : "/api/employees",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(data),
            },
          );
          const result = await response.json();
          if (!response.ok) throw new Error(result.error);
          setCredentials(result);
          router.refresh();
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="form-grid">
        <label className="field">
          Full name
          <input name="name" required maxLength={100} autoComplete="off" />
        </label>
        <label className="field">
          Email address
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="off"
          />
        </label>
        {!customer && (
          <>
            <label className="field">
              Role
              <select
                aria-label="Role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                {options.role?.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Branch {role === "BRANCH_MANAGER" ? "(required)" : "(optional)"}
              <select name="branchId" required={role === "BRANCH_MANAGER"}>
                <option value="">Select branch</option>
                {options.branchId?.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      <p className="notice spacer">
        {customer
          ? "This account can only track its own shipments on the home page. Assign this customer when creating a booking."
          : "The selected role controls this employee’s dashboard and access. A secure password is generated automatically."}
      </p>
      {error && (
        <p role="alert" className="error spacer">
          {error}
        </p>
      )}
      <button disabled={busy} className="btn spacer">
        <UserPlus size={18} />
        {busy ? "Creating account…" : "Create account & generate credentials"}
      </button>
    </form>
  );
}
export function ResetEmployeePassword({ id }: { id: string }) {
  const [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [credentials, setCredentials] = useState<Credentials | null>(null);
  return (
    <section className="card spacer">
      <h2>Employee password</h2>
      <p className="muted">
        Generate a replacement password if the employee cannot sign in. This
        signs them out on all devices.
      </p>
      {credentials ? (
        <CredentialCard value={credentials} />
      ) : confirm ? (
        <div className="spacer">
          <p>Replace this employee’s password now?</p>
          <div className="flex spacer">
            <button
              className="btn"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError("");
                try {
                  const response = await fetch("/api/users/reset-password", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id }),
                  });
                  const result = await response.json();
                  if (!response.ok) throw new Error(result.error);
                  setCredentials(result);
                } catch (e) {
                  setError((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "Generating…" : "Generate new password"}
            </button>
            <button
              className="btn secondary"
              disabled={busy}
              onClick={() => setConfirm(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          className="btn secondary spacer"
          onClick={() => setConfirm(true)}
        >
          <KeyRound size={17} />
          Reset password
        </button>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </section>
  );
}
