import { z } from "zod";

export const orderStatusSchema = z.enum([
  "pending",
  "processing",
  "completed",
  "cancelled",
]);

export const orderItemSchema = z.object({
  id: z.uuid(),
  order_id: z.uuid(),
  product_id: z.uuid().nullable(),
  product_name: z.string(),
  unit_price: z.coerce.number().nonnegative(),
  quantity: z.coerce.number().int().positive(),
  subtotal: z.coerce.number().nonnegative(),
});

export const orderBaseSchema = z.object({
  id: z.uuid(),
  customer_name: z.string(),
  customer_phone: z.string(),
  notes: z.string().nullable(),
  total: z.coerce.number().nonnegative(),
  status: orderStatusSchema,
  created_at: z.string(),
});

export const orderSchema = orderBaseSchema.extend({
  order_items: z.array(orderItemSchema),
});

export type AdminOrder = z.infer<typeof orderSchema>;

export const productAdminSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(3).max(120),
  description: z.string().nullish().transform((value) => value ?? ""),
  price: z.coerce.number().int().nonnegative(),
  image_url: z
    .string()
    .url()
    .nullish()
    .transform(
      (value) => value ?? "https://placehold.co/600x400?text=Produk",
    ),
  stock: z.coerce.number().int().nonnegative().max(999999),
  is_active: z.boolean(),
  created_at: z.string(),
});

export type AdminProduct = z.infer<typeof productAdminSchema>;
