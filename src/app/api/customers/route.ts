import { NextResponse } from "next/server";
import { sameOrigin, apiError } from "@/lib/security";
import { authorize, records } from "@/lib/data";
import { createAccount } from "@/lib/account-management";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    return NextResponse.json(await createAccount(await req.json(), true), {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function GET() {
  try {
    return NextResponse.json(
      await records("customers", await authorize("customers")),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
