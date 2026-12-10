"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

import { formatCurrency } from "@/lib/format";
import { orderReceiptSchema } from "@/lib/schemas";
import type { OrderReceipt } from "@/lib/types";

export function OrderSuccess({ orderId }: { orderId: string }) {
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const rawReceipt = window.sessionStorage.getItem("quick-order-receipt");
      if (!rawReceipt) {
        return;
      }

      try {
        const result = orderReceiptSchema.safeParse(JSON.parse(rawReceipt));
        if (result.success && result.data.orderId === orderId) {
          setReceipt(result.data);
        }
      } catch {
        window.sessionStorage.removeItem("quick-order-receipt");
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [orderId]);

  return (
    <div className="mx-auto max-w-2xl">
      <section className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-10">
        <CheckCircle2 className="mx-auto text-emerald-600" size={56} />
        <h1 className="mt-4 text-3xl font-semibold text-slate-950">
          Pesanan berhasil
        </h1>
        <p className="mt-2 text-slate-500">
          Terima kasih, pesanan kamu sudah kami terima.
        </p>
        <div className="mt-6 rounded-xl bg-emerald-50 px-4 py-4">
          <p className="text-sm text-emerald-700">Nomor pesanan</p>
          <p className="mt-1 break-all font-mono text-lg font-bold text-emerald-900">
            {orderId}
          </p>
        </div>

        {receipt ? (
          <div className="mt-8 text-left">
            <h2 className="font-semibold text-slate-950">Ringkasan pesanan</h2>
            <div className="mt-4 space-y-3">
              {receipt.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex justify-between gap-4 text-sm"
                >
                  <span className="text-slate-600">
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="font-medium text-slate-950">
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-between border-t border-slate-100 pt-5 font-semibold">
              <span>Total</span>
              <span>{formatCurrency(receipt.total)}</span>
            </div>
          </div>
        ) : (
          <p className="mt-8 text-sm text-slate-500">
            Ringkasan tersimpan hanya pada perangkat ini.
          </p>
        )}

        <Link
          href="/"
          className="mt-8 inline-flex rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
        >
          Kembali ke toko
        </Link>
      </section>
    </div>
  );
}
