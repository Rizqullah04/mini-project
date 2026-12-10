import { LogOut, Package } from "lucide-react";
import Link from "next/link";

import { logout } from "@/app/admin/actions";

export function AdminNavigation() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/admin" className="flex items-center gap-2 font-semibold text-slate-950">
          <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Package size={19} aria-hidden="true" />
          </span>
          Dashboard Admin
        </Link>

        <form action={logout}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut size={17} aria-hidden="true" />
            Logout
          </button>
        </form>
      </div>
    </header>
  );
}
