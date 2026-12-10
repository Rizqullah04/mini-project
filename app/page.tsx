import { ProductCard } from "@/components/product-card";
import { productSchema } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

export const instant = false;

export default async function Home() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, description, price, image_url, stock, is_active")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  const productsResult = z.array(productSchema).safeParse(data ?? []);
  const products = productsResult.success ? productsResult.data : [];

  return (
    <main className="mx-auto min-h-[calc(100vh-81px)] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-white sm:px-10 lg:px-14">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-400">
          Pilihan terbaik hari ini
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
          Belanja mudah, pesanan langsung diproses.
        </h1>
        <p className="mt-4 max-w-xl text-slate-300">
          Pilih produk favoritmu, masukkan data penerima, dan selesai tanpa perlu
          membuat akun.
        </p>
      </section>

      <section className="py-10" aria-labelledby="products-heading">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
              Koleksi
            </p>
            <h2
              id="products-heading"
              className="mt-2 text-2xl font-semibold text-slate-950"
            >
              Produk tersedia
            </h2>
          </div>
          <p className="text-sm text-slate-500">{products.length} produk</p>
        </div>

        {error || !productsResult.success ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            Produk gagal dimuat. Silakan muat ulang halaman.
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
            Belum ada produk yang tersedia.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
