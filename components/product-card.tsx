"use client";

import Image from "next/image";
import { Plus } from "lucide-react";

import { useCart } from "@/components/cart-provider";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const isOutOfStock = product.stock <= 0;

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        {isOutOfStock ? (
          <span className="absolute left-3 top-3 rounded-full bg-slate-950 px-3 py-1 text-xs font-semibold text-white">
            Stok habis
          </span>
        ) : null}
      </div>

      <div className="p-5">
        <h2 className="text-lg font-semibold text-slate-950">{product.name}</h2>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
          {product.description}
        </p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-lg font-bold text-emerald-700">
              {formatCurrency(product.price)}
            </p>
            <p className="text-xs text-slate-500">
              {isOutOfStock ? "Tidak tersedia" : `Stok: ${product.stock}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => addItem(product)}
            disabled={isOutOfStock}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Plus size={16} aria-hidden="true" />
            Tambah
          </button>
        </div>
      </div>
    </article>
  );
}
