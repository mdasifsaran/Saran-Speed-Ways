"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function QuoteActions({
  id,
  status,
  customer,
}: {
  id: string;
  status: string;
  customer: boolean;
}) {
  const router = useRouter(),
    [message, setMessage] = useState(""),
    [pending, setPending] = useState(false);
  async function act(action: string, amount?: string) {
    setPending(true);
    const r = await fetch("/api/quotations/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, amount }),
    });
    const j = await r.json();
    setMessage(j.message ?? j.error);
    setPending(false);
    router.refresh();
  }
  return (
    <div className="spacer">
      {!customer && ["NEW", "UNDER_REVIEW", "QUOTED"].includes(status) && (
        <form
          className="flex"
          onSubmit={(e) => {
            e.preventDefault();
            act("QUOTE", String(new FormData(e.currentTarget).get("amount")));
          }}
        >
          <label className="field">
            Total quoted amount (INR)
            <input name="amount" type="number" step=".01" min=".01" required />
          </label>
          <button className="btn" disabled={pending}>
            Issue quotation
          </button>
        </form>
      )}
      {status === "QUOTED" && (
        <div className="button-row">
          <button
            className="btn"
            onClick={() => act("ACCEPT")}
            disabled={pending}
          >
            Accept quotation
          </button>
          <button
            className="btn secondary"
            onClick={() => act("REJECT")}
            disabled={pending}
          >
            Reject quotation
          </button>
        </div>
      )}
      {message && (
        <p className="notice spacer" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
