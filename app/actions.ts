"use server";

import { z } from "zod";

import { cartItemsSchema } from "@/lib/schemas";
import {
  createAdminClient,
  createClient,
} from "@/lib/supabase/server";
import type { OrderReceipt } from "@/lib/types";

const checkoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(3, "Nama minimal 3 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  customerPhone: z
    .string()
    .trim()
    .regex(/^(\+62|62|0)8[1-9][0-9]{6,10}$/, "Nomor HP tidak valid"),
  notes: z.string().trim().max(500, "Catatan maksimal 500 karakter"),
  items: cartItemsSchema.min(1, "Keranjang tidak boleh kosong"),
});

const orderIdSchema = z.uuid();

const receiptSchema = z.object({
  id: z.uuid(),
  customer_name: z.string(),
  customer_phone: z.string(),
  notes: z.string().nullable(),
  total: z.coerce.number().nonnegative(),
  order_items: z.array(
    z.object({
      product_id: z.uuid().nullable(),
      product_name: z.string(),
      unit_price: z.coerce.number().nonnegative(),
      quantity: z.coerce.number().int().positive(),
      subtotal: z.coerce.number().nonnegative(),
    }),
  ),
});

export type CheckoutState = {
  errors?: {
    customerName?: string[];
    customerPhone?: string[];
    notes?: string[];
    items?: string[];
    form?: string[];
  };
  receipt?: OrderReceipt;
};

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    const message = String(error.message);
    if (message.startsWith("OUT_OF_STOCK:")) {
      return message.replace("OUT_OF_STOCK:", "").trim();
    }
    if (message.startsWith("EMPTY_CART")) {
      return "Keranjang tidak boleh kosong.";
    }
    if (
      message.includes("Stok") ||
      message.includes("tidak ditemukan") ||
      message.includes("tidak aktif")
    ) {
      return message;
    }
  }

  return "Pesanan gagal dibuat. Silakan coba lagi.";
}

export async function createOrder(
  _previousState: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  let parsedItems: unknown;

  try {
    parsedItems = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { errors: { items: ["Data keranjang tidak valid."] } };
  }

  const result = checkoutSchema.safeParse({
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
    notes: formData.get("notes") ?? "",
    items: parsedItems,
  });

  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors;
    return {
      errors: {
        customerName: fieldErrors.customerName,
        customerPhone: fieldErrors.customerPhone,
        notes: fieldErrors.notes,
        items: fieldErrors.items,
      },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_order", {
    p_customer_name: result.data.customerName,
    p_customer_phone: result.data.customerPhone,
    p_items: result.data.items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
    })),
    p_notes: result.data.notes,
  });

  if (error) {
    return { errors: { form: [getErrorMessage(error)] } };
  }

  const orderIdResult = orderIdSchema.safeParse(data);
  if (!orderIdResult.success) {
    return {
      errors: {
        form: ["Respons pesanan tidak valid. Silakan hubungi toko."],
      },
    };
  }

  const adminSupabase = createAdminClient();
  const { data: orderData, error: orderError } = await adminSupabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", orderIdResult.data)
    .single();
  const receiptResult = receiptSchema.safeParse(orderData);

  if (orderError) {
    return {
      errors: {
        form: ["Ringkasan pesanan gagal dimuat. Silakan hubungi toko."],
      },
    };
  }

  if (!receiptResult.success) {
    return {
      errors: {
        form: ["Respons pesanan tidak valid. Silakan hubungi toko."],
      },
    };
  }

  const receipt = receiptResult.data;
  return {
    receipt: {
      orderId: receipt.id,
      customerName: receipt.customer_name,
      customerPhone: receipt.customer_phone,
      notes: receipt.notes ?? "",
      total: receipt.total,
      items: receipt.order_items.map((item, index) => ({
        productId: item.product_id ?? `deleted-product-${index}`,
        productName: item.product_name,
        unitPrice: item.unit_price,
        quantity: item.quantity,
        subtotal: item.subtotal,
      })),
    },
  };
}
