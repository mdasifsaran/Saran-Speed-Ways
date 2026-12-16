import { z } from "zod";

export const customerProfileFields = [
  "name",
  "phone",
  "company",
  "gstin",
] as const;
export type CustomerProfileField = (typeof customerProfileFields)[number];
export type CustomerProfileDraft = Record<CustomerProfileField, string>;
export const customerProfileChanges = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Enter your full name.")
      .max(200, "Use 200 characters or fewer."),
    phone: z
      .string()
      .trim()
      .max(20, "Use 20 characters or fewer.")
      .refine(
        (value) =>
          !value ||
          (/^[+\d\s().-]+$/.test(value) &&
            value.replace(/\D/g, "").length >= 7 &&
            value.replace(/\D/g, "").length <= 15),
        "Enter a valid phone number, including the country code if needed.",
      ),
    company: z.string().trim().max(200, "Use 200 characters or fewer."),
    gstin: z
      .string()
      .trim()
      .toUpperCase()
      .max(15, "Use 15 characters or fewer."),
  })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, "No changes to save.");

export function normalizeCustomerProfile(
  value: CustomerProfileDraft,
): CustomerProfileDraft {
  return {
    name: value.name.trim(),
    phone: value.phone.trim(),
    company: value.company.trim(),
    gstin: value.gstin.trim().toUpperCase(),
  };
}
export function changedCustomerProfile(
  draft: CustomerProfileDraft,
  saved: CustomerProfileDraft,
) {
  const value = normalizeCustomerProfile(draft);
  const changes: Partial<CustomerProfileDraft> = {};
  for (const key of customerProfileFields)
    if (value[key] !== saved[key]) changes[key] = value[key];
  return changes;
}
