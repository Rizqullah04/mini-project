"use client";

import { useActionState } from "react";
import { LoaderCircle, LockKeyhole } from "lucide-react";

import { login, type LoginState } from "@/app/admin/login/actions";

const initialState: LoginState = {};

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <LockKeyhole size={20} aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold text-slate-950">
            Login admin
          </h1>
          <p className="text-sm text-slate-500">
            Masuk untuk mengelola pesanan.
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-5">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Email</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            placeholder="admin@example.com"
          />
          {state.errors?.email?.map((error) => (
            <span key={error} className="mt-1 block text-sm text-red-600">
              {error}
            </span>
          ))}
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Password</span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={72}
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
          {state.errors?.password?.map((error) => (
            <span key={error} className="mt-1 block text-sm text-red-600">
              {error}
            </span>
          ))}
        </label>
      </div>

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
            Memproses...
          </>
        ) : (
          "Masuk"
        )}
      </button>
    </form>
  );
}
