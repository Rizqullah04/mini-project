export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 py-16 dark:bg-zinc-950">
      <section className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
          Mini E-Commerce
        </h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-300">
          Quick Order dengan Guest Checkout dan Dashboard Admin real-time.
        </p>
      </section>
    </main>
  );
}
