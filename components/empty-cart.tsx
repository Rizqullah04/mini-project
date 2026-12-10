import { ShoppingBag } from "lucide-react";
import Link from "next/link";

export function EmptyCart() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <ShoppingBag className="mx-auto text-slate-300" size={48} />
      <h1 className="mt-4 text-2xl font-semibold text-slate-950">
        Keranjang masih kosong
      </h1>
      <p className="mt-2 text-slate-500">
        Pilih produk yang kamu butuhkan sebelum checkout.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
      >
        Lihat produk
      </Link>
    </div>
  );
}
