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
  product_id: z.uuid(),
  product_name: z.string(),
  unit_price: z.coerce.number().nonnegative(),
  quantity: z.coerce.number().int().positive(),
  subtotal: z.coerce.number().nonnegative(),
});

export const orderBaseSchema = z.object({
  id: z.uuid(),
  customer_name: z.string(),
  customer_phone: z.string(),
  notes: z.string(),
  total: z.coerce.number().nonnegative(),
  status: orderStatusSchema,
  created_at: z.string(),
});

export const orderSchema = orderBaseSchema.extend({
  order_items: z.array(orderItemSchema),
});

export type AdminOrder = z.infer<typeof orderSchema>;
