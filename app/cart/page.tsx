import { CartView } from "@/components/cart-view";

export const instant = false;

export default function CartPage() {
  return (
    <main className="mx-auto min-h-[calc(100vh-81px)] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
          Keranjang
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">
          Produk pilihanmu
        </h1>
      </div>
      <CartView />
    </main>
  );
}
