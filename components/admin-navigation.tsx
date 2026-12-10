"use client";

import { LogOut, Package, ShoppingBasket } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { logout } from "@/app/admin/actions";

export function AdminNavigation() {
  const pathname = usePathname();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2 font-semibold text-slate-950"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Package size={19} aria-hidden="true" />
            </span>
            Dashboard Admin
          </Link>
          <nav className="hidden items-center gap-5 sm:flex" aria-label="Admin">
            <Link
              href="/admin/dashboard"
              aria-current={
                pathname === "/admin/dashboard" ? "page" : undefined
              }
              className={
                pathname === "/admin/dashboard"
                  ? "text-sm font-semibold text-emerald-700"
                  : "text-sm font-medium text-slate-600 hover:text-emerald-700"
              }
            >
              Dashboard
            </Link>
            <Link
              href="/admin/products"
              aria-current={
                pathname === "/admin/products" ? "page" : undefined
              }
              className={
                pathname === "/admin/products"
                  ? "inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700"
                  : "inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
              }
            >
              <ShoppingBasket size={16} />
              Produk
            </Link>
          </nav>
        </div>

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
      <nav
        className="flex border-t border-slate-100 px-4 py-2 sm:hidden"
        aria-label="Admin mobile"
      >
        <Link
          href="/admin/dashboard"
          className={`flex-1 rounded-lg px-3 py-2 text-center text-sm font-semibold ${
            pathname === "/admin/dashboard"
              ? "bg-emerald-50 text-emerald-700"
              : "text-slate-600"
          }`}
        >
          Dashboard
        </Link>
        <Link
          href="/admin/products"
          className={`flex-1 rounded-lg px-3 py-2 text-center text-sm font-semibold ${
            pathname === "/admin/products"
              ? "bg-emerald-50 text-emerald-700"
              : "text-slate-600"
          }`}
        >
          Produk
        </Link>
      </nav>
    </header>
  );
}
