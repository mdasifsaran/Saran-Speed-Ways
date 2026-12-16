import { NextResponse } from "next/server";
import { authorize } from "@/lib/data";
import { apiError } from "@/lib/security";
export async function GET() {
  try {
    await authorize("settings");
    return NextResponse.json(
      [
        "Razorpay",
        "Google Maps",
        "GPS provider",
        "S3 storage",
        "Email",
        "SMS",
        "WhatsApp",
      ].map((name) => ({
        name,
        status: "SETUP_REQUIRED",
        message: "Provider credentials and end-to-end verification required.",
      })),
    );
  } catch (e) {
    return apiError(e);
  }
}
