import Link from "next/link";
import { AuthForm } from "@/components/forms";
export const metadata = { title: "Create an account" };
export default function Page() {
  return (
    <div className="auth card">
      <span className="section-label">Get moving</span>
      <h1>Create your account.</h1>
      <p className="muted">Use at least 12 characters for your password.</p>
      <AuthForm mode="register" />
      <p className="muted spacer">
        Already registered? <Link href="/login">Sign in →</Link>
      </p>
    </div>
  );
}
