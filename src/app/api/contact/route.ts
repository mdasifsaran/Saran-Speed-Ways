import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { resources } from "@/lib/resources";
import { apiError, sameOrigin, limit } from "@/lib/security";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    await limit(
      "contact:" + (req.headers.get("x-forwarded-for") ?? "local"),
      10,
    );
    const data = z.object(resources.contact.fields).parse(await req.json());
    await db.contactEnquiry.create({ data });
    return NextResponse.json(
      { message: "Thank you. Your enquiry has been received." },
      { status: 201 },
    );
  } catch (e) {
    return apiError(e);
  }
}
