import { z } from "zod";
import { HttpError } from "./security";
export const phoneSchema = z
  .string()
  .regex(
    /^\+[1-9]\d{7,14}$/,
    "Use an international number, e.g. +919876543210",
  );
export function phoneConfigured() {
  return !!(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_VERIFY_SERVICE_SID
  );
}
export async function phoneVerification(phone: string, code?: string) {
  if (!phoneConfigured())
    throw new HttpError(
      503,
      "Mobile sign-in is awaiting SMS service setup. Please use email for now.",
    );
  const response = await fetch(
    `https://verify.twilio.com/v2/Services/${process.env.TWILIO_VERIFY_SERVICE_SID}/${code ? "VerificationCheck" : "Verifications"}`,
    {
      method: "POST",
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(
            process.env.TWILIO_ACCOUNT_SID +
              ":" +
              process.env.TWILIO_AUTH_TOKEN,
          ).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(
        code ? { To: phone, Code: code } : { To: phone, Channel: "sms" },
      ),
      signal: AbortSignal.timeout(10000),
    },
  );
  if (!response.ok)
    throw new HttpError(
      400,
      "Verification could not be completed. Check your number or code and try again.",
    );
  const data = await response.json();
  return code ? data.status === "approved" : data.status === "pending";
}
