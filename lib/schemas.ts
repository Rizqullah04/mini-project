import { z } from "zod";

export const productSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  description: z.string(),
  price: z.number().nonnegative(),
  image_url: z.string().url(),
  stock: z.number().int().nonnegative(),
  is_active: z.boolean(),
});

export const cartItemSchema = z.object({
  productId: z.uuid(),
  name: z.string().min(1),
  price: z.number().nonnegative(),
  imageUrl: z.string().url(),
  stock: z.number().int().nonnegative(),
  quantity: z.number().int().positive().max(99),
});

export const cartItemsSchema = z
  .array(cartItemSchema)
  .max(50)
  .refine(
    (items) => items.every((item) => item.quantity <= item.stock),
    "Jumlah produk melebihi stok",
  );

export const orderReceiptSchema = z.object({
  orderId: z.uuid(),
  customerName: z.string(),
  customerPhone: z.string(),
  notes: z.string(),
  total: z.number().nonnegative(),
  items: z.array(
    z.object({
      productId: z.uuid(),
      productName: z.string(),
      unitPrice: z.number().nonnegative(),
      quantity: z.number().int().positive(),
      subtotal: z.number().nonnegative(),
    }),
  ),
});
