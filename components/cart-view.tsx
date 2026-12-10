"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";

import { useCart } from "@/components/cart-provider";
import { EmptyCart } from "@/components/empty-cart";
import { formatCurrency } from "@/lib/format";

export function CartView() {
  const { items, total, isHydrated, updateQuantity, removeItem } =
    useCart();

  if (!isHydrated) {
    return (
      <div className="h-64 animate-pulse rounded-2xl bg-slate-200" aria-label="Memuat keranjang" />
    );
  }

  if (items.length === 0) {
    return <EmptyCart />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="space-y-4" aria-label="Item keranjang">
        {items.map((item) => (
          <article
            key={item.productId}
            className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:size-28">
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                sizes="112px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-slate-950">{item.name}</h2>
                  <p className="mt-1 text-sm font-medium text-emerald-700">
                    {formatCurrency(item.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  aria-label={`Hapus ${item.name}`}
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="inline-flex items-center rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.productId, item.quantity - 1)
                    }
                    disabled={item.quantity <= 1}
                    className="p-2 disabled:text-slate-300"
                    aria-label={`Kurangi ${item.name}`}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.productId, item.quantity + 1)
                    }
                    disabled={item.quantity >= item.stock}
                    className="p-2 disabled:text-slate-300"
                    aria-label={`Tambah ${item.name}`}
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <p className="font-semibold text-slate-950">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </div>
            </div>
          </article>
        ))}
      </section>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold text-slate-950">Ringkasan</h2>
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
          <span className="text-slate-600">Total</span>
          <span className="text-xl font-bold text-slate-950">
            {formatCurrency(total)}
          </span>
        </div>
        <Link
          href="/checkout"
          className="mt-6 flex w-full justify-center rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
        >
          Lanjut checkout
        </Link>
      </aside>
    </div>
  );
}
