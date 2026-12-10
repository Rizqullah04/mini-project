import { z } from "zod";
import { connection } from "next/server";

import { AdminDashboard } from "@/components/admin-dashboard";
import { orderSchema } from "@/lib/admin-schemas";
import { createClient } from "@/lib/supabase/server";

export default async function AdminDashboardPage() {
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  const result = z.array(orderSchema).safeParse(data ?? []);

  return (
    <AdminDashboard
      initialOrders={result.success ? result.data : []}
      initialError={
        error || !result.success
          ? "Data order gagal dimuat. Gunakan tombol Refresh untuk mencoba lagi."
          : null
      }
    />
  );
}
