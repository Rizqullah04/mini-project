import { z } from "zod";

import { OrderSuccess } from "@/components/order-success";

const searchParamsSchema = z.object({
  order: z.uuid(),
});

export const instant = false;

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const result = searchParamsSchema.safeParse(await searchParams);

  if (!result.success) {
    return (
      <main className="mx-auto min-h-[calc(100vh-81px)] max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-slate-950">
          Nomor pesanan tidak valid
        </h1>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-81px)] max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <OrderSuccess orderId={result.data.order} />
    </main>
  );
}
