"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useCart } from "@/components/cart-provider";

export function StoreHeader() {
  const pathname = usePathname();
  const { itemCount, isHydrated } = useCart();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <ShoppingBag size={20} aria-hidden="true" />
          </span>
          <span>
            <span className="block font-semibold text-slate-950">
              Quick Order
            </span>
            <span className="block text-xs text-slate-500">
              Belanja cepat tanpa login
            </span>
          </span>
        </Link>

        <Link
          href="/cart"
          className="relative inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
        >
          <ShoppingBag size={18} aria-hidden="true" />
          Keranjang
          {isHydrated && itemCount > 0 ? (
            <span className="flex min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 py-0.5 text-xs text-white">
              {itemCount}
            </span>
          ) : null}
        </Link>
      </div>
    </header>
  );
}
