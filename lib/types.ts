import { z } from "zod";

import {
  cartItemSchema,
  orderReceiptSchema,
  productSchema,
} from "@/lib/schemas";

export type Product = z.infer<typeof productSchema>;

export type CartItem = z.infer<typeof cartItemSchema>;

export type OrderReceipt = z.infer<typeof orderReceiptSchema>;

export const orderStatusValues = [
  "pending",
  "processing",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof orderStatusValues)[number];
