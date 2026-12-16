import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { authorize } from "@/lib/data";
import { apiError, sameOrigin } from "@/lib/security";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const u = await authorize("notifications");
    await db.notification.updateMany({
      where: { userId: u.id, read: false },
      data: { read: true },
    });
    return NextResponse.json({ message: "All notifications marked as read." });
  } catch (e) {
    return apiError(e);
  }
}
