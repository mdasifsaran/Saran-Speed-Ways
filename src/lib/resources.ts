import { z } from "zod";
const s = z.string().trim().min(1).max(5000),
  n = z.coerce.number().nonnegative(),
  date = z.coerce.date();
export const resources = {
  vehicles: {
    model: "vehicle",
    title: "Vehicles",
    fields: {
      registration: s,
      category: s,
      model: s,
      capacity: n,
      fuelType: s,
      insuranceExpiry: date,
      permitExpiry: date,
    },
  },
  drivers: {
    model: "driver",
    title: "Drivers",
    fields: {
      name: s,
      phone: s,
      licenseNumber: s,
      licenseExpiry: date,
      emergencyContact: s,
    },
  },
  routes: {
    model: "route",
    title: "Routes",
    fields: {
      name: s,
      origin: s,
      destination: s,
      distance: n,
      duration: n,
      toll: n,
    },
  },
  branches: {
    model: "branch",
    title: "Branches",
    fields: {
      name: s,
      code: s,
      address: s,
      city: s,
      state: s,
      pin: s,
      phone: s,
    },
  },
  warehouses: {
    model: "warehouse",
    title: "Warehouses",
    fields: { name: s, branchId: s, capacity: n },
  },
  maintenance: {
    model: "vehicleMaintenance",
    title: "Fleet maintenance",
    fields: { vehicleId: s, description: s, cost: n, date },
  },
  expenses: {
    model: "expense",
    title: "Expenses",
    fields: { description: s, category: s, amount: n, date, branchId: s },
  },
  quotations: {
    model: "quotation",
    title: "Quotations",
    fields: { origin: s, destination: s, goods: s, weight: n, service: s },
  },
  support: {
    model: "supportTicket",
    title: "Support tickets",
    fields: { subject: s, category: s, description: s },
  },
  addresses: {
    model: "customerAddress",
    title: "Saved addresses",
    fields: { label: s, address: s, city: s, state: s, pin: s, contact: s },
  },
  blogs: {
    model: "blog",
    title: "Blog posts",
    fields: {
      title: s,
      slug: z.string().regex(/^[a-z0-9-]+$/),
      description: s,
      body: s,
      status: z.enum(["DRAFT", "PUBLISHED"]),
    },
  },
  cms: {
    model: "websiteContent",
    title: "Website content",
    fields: {
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: s,
      body: s,
      description: s,
      status: z.enum(["DRAFT", "PUBLISHED"]),
    },
  },
  testimonials: {
    model: "testimonial",
    title: "Testimonials",
    fields: {
      name: s,
      company: s,
      quote: s,
      status: z.enum(["DRAFT", "PUBLISHED"]),
    },
  },
  faqs: {
    model: "fAQ",
    title: "Frequently asked questions",
    fields: { question: s, answer: s, status: z.enum(["DRAFT", "PUBLISHED"]) },
  },
  coupons: {
    model: "coupon",
    title: "Discount codes",
    fields: { code: s, discount: n, expiresAt: date },
  },
  templates: {
    model: "notificationTemplate",
    title: "Notification templates",
    fields: {
      name: s,
      channel: z.enum(["EMAIL", "SMS", "WHATSAPP", "IN_APP"]),
      body: s,
    },
  },
  contact: {
    model: "contactEnquiry",
    title: "Contact enquiries",
    fields: { name: s, email: z.email(), phone: s, subject: s, message: s },
  },
};
export type ResourceName = keyof typeof resources;
