import { z } from "zod";
import { connection } from "next/server";

import { ProductManager } from "@/components/product-manager";
import { productAdminSchema } from "@/lib/admin-schemas";
import {
  createAdminClient,
  createClient,
} from "@/lib/supabase/server";

export default async function ProductsPage() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <ProductManager
        initialProducts={[]}
        initialError="Sesi admin tidak valid. Silakan login ulang."
      />
    );
  }

  const adminSupabase = createAdminClient();
  const { data, error } = await adminSupabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  const result = z.array(productAdminSchema).safeParse(data ?? []);

  return (
    <ProductManager
      initialProducts={result.success ? result.data : []}
      initialError={
        error || !result.success
          ? "Data produk gagal dimuat. Muat ulang halaman untuk mencoba lagi."
          : null
      }
    />
  );
}
