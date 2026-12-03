import { z } from "zod";

export const email = z.string().trim().toLowerCase().email("Enter a valid email").max(120);
export const password = z.string().min(8, "Use at least 8 characters").max(100);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email,
  password,
});
export const loginSchema = z.object({ email, password: z.string().min(1).max(100) });

export const cartItems = z
  .array(
    z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).max(20),
    }),
  )
  .min(1, "Your cart is empty")
  .max(50);

export const priceSchema = z.object({
  items: cartItems,
  couponCode: z.string().trim().max(40).optional().nullable(),
});

export const addressSchema = z.object({
  line1: z.string().trim().min(3, "Enter a street address").max(120),
  line2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(3).max(12),
  country: z.string().trim().min(2).max(60).default("United States"),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerEmail: email,
  address: addressSchema,
  items: cartItems,
  couponCode: z.string().trim().max(40).optional().nullable(),
});

export const productQuery = z.object({
  q: z.string().trim().max(80).optional(),
  category: z.string().trim().max(60).optional(),
  sort: z.enum(["featured", "newest", "price-asc", "price-desc", "name"]).default("featured"),
  inStock: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
});

export const productInput = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only")
    .max(80),
  description: z.string().trim().min(10).max(2000),
  categoryId: z.string().min(1),
  imageUrl: z.string().trim().min(1).max(500),
  priceCents: z.number().int().min(0).max(10_000_000),
  compareAtCents: z.number().int().min(0).max(10_000_000).nullable().optional(),
  stock: z.number().int().min(0).max(100_000),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
});

export const orderStatus = z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]);
