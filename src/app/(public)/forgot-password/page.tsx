import { SimpleForm } from "@/components/forms";
export default function Page() {
  return (
    <div className="auth card">
      <h1>Reset your password</h1>
      <p className="muted">
        We’ll email a time-limited reset link when your email provider is
        configured.
      </p>
      <SimpleForm
        endpoint="/api/account"
        fields={["email"]}
        submit="Request reset link"
      />
    </div>
  );
}
