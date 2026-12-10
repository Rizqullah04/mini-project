"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { orderStatusSchema } from "@/lib/admin-schemas";
import {
  createAdminClient,
  createClient,
} from "@/lib/supabase/server";

const updateStatusSchema = z.object({
  orderId: z.uuid(),
  status: orderStatusSchema,
});

export type UpdateStatusResult =
  | { success: true; status: z.infer<typeof orderStatusSchema> }
  | { success: false; message: string };

export async function updateOrderStatus(
  orderId: string,
  status: string,
): Promise<UpdateStatusResult> {
  const result = updateStatusSchema.safeParse({ orderId, status });
  if (!result.success) {
    return { success: false, message: "Status order tidak valid." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Sesi admin tidak valid." };
  }

  const adminSupabase = createAdminClient();
  const { error } = await adminSupabase
    .from("orders")
    .update({ status: result.data.status })
    .eq("id", result.data.orderId);

  if (error) {
    return {
      success: false,
      message: "Status order gagal diperbarui. Silakan coba lagi.",
    };
  }

  revalidatePath("/admin/dashboard");
  return { success: true, status: result.data.status };
}
