import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize } from "@/lib/data";
import { apiError, sameOrigin, HttpError } from "@/lib/security";
async function ticket(id: string) {
  const u = await authorize("support");
  const t = await db.supportTicket.findFirst({
    where: { id, ...(u.role === "CUSTOMER" ? { customerId: u.id } : {}) },
    include: {
      messages: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!t) throw new HttpError(404, "Ticket not found");
  return { u, t };
}
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    return NextResponse.json((await ticket((await params).id)).t);
  } catch (e) {
    return apiError(e);
  }
}
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    sameOrigin(req);
    const { u, t } = await ticket((await params).id);
    const data = z
      .object({
        body: z.string().min(1).max(5000),
        status: z
          .enum([
            "OPEN",
            "IN_PROGRESS",
            "WAITING_FOR_CUSTOMER",
            "RESOLVED",
            "CLOSED",
          ])
          .optional(),
      })
      .parse(await req.json());
    await db.$transaction(async (tx) => {
      await tx.supportMessage.create({
        data: { ticketId: t.id, userId: u.id, body: data.body },
      });
      if (data.status && u.role !== "CUSTOMER")
        await tx.supportTicket.update({
          where: { id: t.id },
          data: { status: data.status },
        });
    });
    return NextResponse.json({ message: "Reply saved" });
  } catch (e) {
    return apiError(e);
  }
}
