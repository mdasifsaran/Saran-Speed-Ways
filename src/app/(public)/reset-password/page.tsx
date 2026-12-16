import { SimpleForm } from "@/components/forms";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <div className="auth card">
      <h1>Choose a new password</h1>
      <p className="muted">Use at least 12 characters.</p>
      <SimpleForm
        endpoint="/api/account"
        fields={["password"]}
        initial={{ token }}
        submit="Reset password"
      />
    </div>
  );
}
