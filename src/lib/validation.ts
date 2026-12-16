import { z } from "zod";
const str = z.string().trim().min(1).max(500);
const pin = z.string().regex(/^\d{6}$/);
const phone = z.string().regex(/^[+\d ()-]{10,18}$/);
export const bookingSchema = z.object({
  pickupAddress: str,
  pickupCity: str,
  pickupState: str,
  pickupPin: pin,
  pickupContact: str,
  pickupPhone: phone,
  deliveryAddress: str,
  deliveryCity: str,
  deliveryState: str,
  deliveryPin: pin,
  deliveryContact: str,
  deliveryPhone: phone,
  pickupDate: z.coerce.date(),
  expectedDelivery: z.coerce.date().optional(),
  goods: str,
  category: str,
  packages: z.coerce.number().int().positive().max(100000),
  weight: z.coerce.number().positive(),
  dimensions: z.string().max(100).optional(),
  volume: z.coerce.number().nonnegative().optional(),
  declaredValue: z.coerce.number().nonnegative().max(100000000),
  fragile: z.boolean().default(false),
  insurance: z.boolean().default(false),
  instructions: z.string().max(2000).optional(),
  service: str,
  vehicleType: str,
});
export const registrationSchema = z.object({
  name: str,
  email: z.email(),
  password: z.string().min(12).max(128),
  phone: phone.optional(),
});
export function invoiceAmounts(
  subtotal: number,
  discount: number,
  taxRate: number,
) {
  if (
    subtotal < 0 ||
    discount < 0 ||
    discount > subtotal ||
    taxRate < 0 ||
    taxRate > 100
  )
    throw new Error("Invalid invoice amounts");
  const taxable = Math.round((subtotal - discount) * 100);
  const tax = Math.round((taxable * taxRate) / 100);
  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discount,
    taxRate,
    tax: tax / 100,
    total: (taxable + tax) / 100,
  };
}
