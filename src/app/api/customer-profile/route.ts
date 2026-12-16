import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { customerProfileChanges } from "@/lib/customer-profile";
import { apiError, HttpError, sameOrigin } from "@/lib/security";

export async function PATCH(req: Request) {
  try {
    sameOrigin(req);
    const user = await currentUser();
    if (!user)
      throw new HttpError(401, "Please sign in again to save your profile.");
    if (user.role !== "CUSTOMER")
      throw new HttpError(403, "This profile is for customer accounts.");
    const result = customerProfileChanges.safeParse(await req.json());
    if (!result.success)
      return NextResponse.json(
        {
          error: "Please check the highlighted fields.",
          issues: result.error.flatten().fieldErrors,
        },
        { status: 400, headers: { "Cache-Control": "private, no-store" } },
      );
    const profile = await db.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: user.id },
        data: result.data,
        select: {
          name: true,
          email: true,
          phone: true,
          company: true,
          gstin: true,
        },
      });
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: "UPDATE_CUSTOMER_PROFILE",
          entity: "users",
          entityId: user.id,
        },
      });
      return updated;
    });
    revalidatePath("/app/(customer)", "layout");
    return NextResponse.json(
      { profile, message: "Changes saved." },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    const response = apiError(error);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
}
