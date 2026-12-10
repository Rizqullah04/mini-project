import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
          Admin
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">
          Dashboard
        </h1>
        <p className="mt-3 text-slate-600">
          Kamu login sebagai <strong>{user?.email}</strong>.
        </p>
      </section>
    </main>
  );
}
