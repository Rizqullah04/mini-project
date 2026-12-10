"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { createOrder, type CheckoutState } from "@/app/actions";
import { useCart } from "@/components/cart-provider";
import { EmptyCart } from "@/components/empty-cart";
import { formatCurrency } from "@/lib/format";

const initialState: CheckoutState = {};

export function CheckoutForm() {
  const router = useRouter();
  const { items, total, isHydrated, clearCart } = useCart();
  const [state, formAction, isPending] = useActionState(
    createOrder,
    initialState,
  );

  useEffect(() => {
    if (!state.receipt) {
      return;
    }

    window.sessionStorage.setItem(
      "quick-order-receipt",
      JSON.stringify(state.receipt),
    );
    clearCart();
    router.push(`/checkout/success?order=${state.receipt.orderId}`);
  }, [clearCart, router, state.receipt]);

  if (!isHydrated) {
    return (
      <div className="h-64 animate-pulse rounded-2xl bg-slate-200" aria-label="Memuat checkout" />
    );
  }

  if (items.length === 0) {
    return <EmptyCart />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form
        action={formAction}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h1 className="text-2xl font-semibold text-slate-950">
          Data penerima
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Tidak perlu login. Kami akan menghubungi nomor yang kamu isi.
        </p>

        <input type="hidden" name="items" value={JSON.stringify(items)} />

        <div className="mt-8 space-y-5">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Nama lengkap
            </span>
            <input
              name="customerName"
              type="text"
              autoComplete="name"
              required
              minLength={3}
              maxLength={100}
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              placeholder="Contoh: Budi Santoso"
            />
            {state.errors?.customerName?.map((error) => (
              <span key={error} className="mt-1 block text-sm text-red-600">
                {error}
              </span>
            ))}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Nomor HP
            </span>
            <input
              name="customerPhone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              placeholder="Contoh: 081234567890"
            />
            {state.errors?.customerPhone?.map((error) => (
              <span key={error} className="mt-1 block text-sm text-red-600">
                {error}
              </span>
            ))}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Catatan <span className="text-slate-400">(opsional)</span>
            </span>
            <textarea
              name="notes"
              rows={4}
              maxLength={500}
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              placeholder="Contoh: kirim sore hari"
            />
            {state.errors?.notes?.map((error) => (
              <span key={error} className="mt-1 block text-sm text-red-600">
                {error}
              </span>
            ))}
          </label>
        </div>

        {state.errors?.items?.map((error) => (
          <p key={error} className="mt-5 text-sm text-red-600">
            {error}
          </p>
        ))}
        {state.errors?.form?.map((error) => (
          <p
            key={error}
            role="alert"
            className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </p>
        ))}

        <button
          type="submit"
          disabled={isPending}
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-400"
        >
          {isPending ? (
            <>
              <LoaderCircle className="animate-spin" size={18} />
              Memproses pesanan...
            </>
          ) : (
            "Buat pesanan"
          )}
        </button>
      </form>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold text-slate-950">Pesanan kamu</h2>
        <div className="mt-5 space-y-3">
          {items.map((item) => (
            <div key={item.productId} className="flex justify-between gap-3 text-sm">
              <span className="text-slate-600">
                {item.name} × {item.quantity}
              </span>
              <span className="font-medium text-slate-950">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
          <span className="font-medium text-slate-600">Total</span>
          <span className="text-xl font-bold text-slate-950">
            {formatCurrency(total)}
          </span>
        </div>
      </aside>
    </div>
  );
}
