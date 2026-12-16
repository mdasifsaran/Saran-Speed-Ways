import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  const users = await db.user.findMany({
    where: {
      email: { endsWith: "@example.test" },
      name: { startsWith: "TEST " },
    },
    select: { id: true },
  });
  const ids = users.map((u) => u.id);
  if (!ids.length) return;
  await db.$transaction(async (tx) => {
    const bookings = await tx.booking.findMany({
        where: { customerId: { in: ids } },
        select: { id: true },
      }),
      bids = bookings.map((b) => b.id);
    const shipments = await tx.shipment.findMany({
        where: { bookingId: { in: bids } },
        select: { id: true },
      }),
      sids = shipments.map((s) => s.id);
    await tx.proofOfDelivery.deleteMany({
      where: { delivery: { shipmentId: { in: sids } } },
    });
    await tx.delivery.deleteMany({ where: { shipmentId: { in: sids } } });
    await tx.shipmentAssignment.deleteMany({
      where: { shipmentId: { in: sids } },
    });
    await tx.shipmentTracking.deleteMany({
      where: { shipmentId: { in: sids } },
    });
    await tx.shipmentDocument.deleteMany({
      where: { shipmentId: { in: sids } },
    });
    await tx.shipment.deleteMany({ where: { id: { in: sids } } });
    await tx.paymentTransaction.deleteMany({
      where: { payment: { invoice: { customerId: { in: ids } } } },
    });
    await tx.refund.deleteMany({
      where: { payment: { invoice: { customerId: { in: ids } } } },
    });
    await tx.payment.deleteMany({
      where: { invoice: { customerId: { in: ids } } },
    });
    await tx.invoiceItem.deleteMany({
      where: { invoice: { customerId: { in: ids } } },
    });
    await tx.invoice.deleteMany({ where: { customerId: { in: ids } } });
    await tx.quotation.deleteMany({ where: { customerId: { in: ids } } });
    await tx.bookingItem.deleteMany({ where: { bookingId: { in: bids } } });
    await tx.booking.deleteMany({ where: { id: { in: bids } } });
    await tx.supportMessage.deleteMany({
      where: { ticket: { customerId: { in: ids } } },
    });
    await tx.supportTicket.deleteMany({ where: { customerId: { in: ids } } });
    await tx.notification.deleteMany({ where: { userId: { in: ids } } });
    await tx.auditLog.deleteMany({ where: { userId: { in: ids } } });
    await tx.authToken.deleteMany({ where: { userId: { in: ids } } });
    await tx.customerAddress.deleteMany({ where: { userId: { in: ids } } });
    await tx.driver.deleteMany({ where: { userId: { in: ids } } });
    await tx.vehicle.deleteMany({
      where: { registration: { startsWith: "TEST-" } },
    });
    await tx.user.deleteMany({ where: { id: { in: ids } } });
  });
  console.log("Removed isolated TEST accounts and their workflow records.");
}
main().finally(() => db.$disconnect());
