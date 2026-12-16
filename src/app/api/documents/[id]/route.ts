import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { db } from "@/lib/db";
import { authorize, bookingScope } from "@/lib/data";
import { apiError, HttpError } from "@/lib/security";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const type = new URL(req.url).searchParams.get("type") ?? "lr";
    const u = await authorize(type === "invoice" ? "invoices" : "bookings"),
      { id } = await params;
    const b = await db.booking.findFirst({
      where: { id, ...bookingScope(u) },
      include: {
        customer: { select: { name: true, company: true, gstin: true } },
        shipment: {
          include: {
            delivery: { include: { proof: true } },
            assignments: { include: { vehicle: true, driver: true } },
          },
        },
        invoices: { include: { items: true } },
      },
    });
    if (!b || !b.shipment)
      throw new HttpError(404, "Confirmed shipment document not found");
    const invoice = b.invoices[0];
    if (type === "invoice" && !invoice)
      throw new HttpError(404, "Invoice not yet issued");
    const pdf = await PDFDocument.create(),
      page = pdf.addPage(),
      font = await pdf.embedFont(StandardFonts.Helvetica);
    const title =
      type === "invoice"
        ? "TAX INVOICE"
        : type === "pod"
          ? "PROOF OF DELIVERY"
          : "LORRY RECEIPT";
    const lines = [
      title,
      "SARAN SPEED WAYS",
      b.demo ? "DEMO DOCUMENT" : "",
      `Booking: ${b.number}`,
      `LR: ${b.shipment.lrNumber}`,
      `Customer: ${b.customer.name}`,
      `GSTIN: ${b.customer.gstin ?? "Not provided"}`,
      `Origin: ${b.pickupAddress}, ${b.pickupCity}`,
      `Consignor: ${b.pickupContact} / ${b.pickupPhone}`,
      `Destination: ${b.deliveryAddress}, ${b.deliveryCity}`,
      `Consignee: ${b.deliveryContact} / ${b.deliveryPhone}`,
      `Goods: ${b.goods}`,
      `Packages: ${b.packages} | Weight: ${b.weight} kg`,
      ...b.shipment.assignments.map(
        (a) => `Vehicle: ${a.vehicle.registration} | Driver: ${a.driver.name}`,
      ),
    ];
    if (type === "invoice" && invoice)
      lines.push(
        `Invoice: ${invoice.number}`,
        `Subtotal: INR ${invoice.subtotal}`,
        `Discount: INR ${invoice.discount}`,
        `GST ${invoice.taxRate}%: INR ${invoice.tax}`,
        invoice.interstate
          ? "Tax type: IGST"
          : `CGST: INR ${invoice.tax.div(2)} / SGST: INR ${invoice.tax.div(2)}`,
        `Total: INR ${invoice.total}`,
        `Paid: INR ${invoice.paid}`,
        `Due: ${invoice.dueDate.toISOString().slice(0, 10)}`,
      );
    if (type === "pod") {
      if (!b.shipment.delivery)
        throw new HttpError(404, "Delivery proof not yet available");
      lines.push(
        `Received by: ${b.shipment.delivery.receiver}`,
        `Signed acknowledgement: ${b.shipment.delivery.proof?.signature ?? ""}`,
        `Delivered: ${b.shipment.delivery.deliveredAt.toISOString()}`,
      );
    }
    lines.push(
      "System-generated document. Freight terms are subject to the agreed quotation.",
    );
    let y = 790;
    for (const line of lines) {
      for (const chunk of line.match(/.{1,85}/g) ?? [""]) {
        page.drawText(chunk.replace(/[^\x20-\x7e]/g, " "), {
          x: 45,
          y,
          size: y === 790 ? 21 : 11,
          font,
          color: rgb(0.08, 0.17, 0.29),
        });
        y -= 22;
      }
    }
    await db.auditLog.create({
      data: {
        userId: u.id,
        action: "DOWNLOAD_" + type.toUpperCase(),
        entity: "bookings",
        entityId: id,
      },
    });
    return new Response(Buffer.from(await pdf.save()), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${b.number}-${type}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return apiError(e);
  }
}
