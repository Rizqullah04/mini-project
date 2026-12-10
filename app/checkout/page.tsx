import { CheckoutForm } from "@/components/checkout-form";

export const instant = false;

export default function CheckoutPage() {
  return (
    <main className="mx-auto min-h-[calc(100vh-81px)] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
          Checkout
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">
          Selesaikan pesanan
        </h1>
      </div>
      <CheckoutForm />
    </main>
  );
}
