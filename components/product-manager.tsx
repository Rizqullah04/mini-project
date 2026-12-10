"use client";

import Image from "next/image";
import {
  AlertCircle,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Power,
  X,
} from "lucide-react";
import { useActionState, useEffect, useState } from "react";

import {
  createProduct,
  setProductActive,
  updateProduct,
  type ProductActionState,
} from "@/app/admin/(dashboard)/products/actions";
import { formatCurrency } from "@/lib/format";
import type { AdminProduct } from "@/lib/admin-schemas";

const initialState: ProductActionState = {};

function ProductForm({
  product,
  onCancel,
  onSaved,
}: {
  product?: AdminProduct;
  onCancel: () => void;
  onSaved: (product: AdminProduct) => void;
}) {
  const updateProductWithId = product
    ? updateProduct.bind(null, product.id)
    : null;
  const [state, formAction, isPending] = useActionState(
    updateProductWithId ?? createProduct,
    initialState,
  );

  useEffect(() => {
    if (state.product) {
      onSaved(state.product);
    }
  }, [onSaved, state.product]);

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-slate-950">
          {product ? "Ubah produk" : "Tambah produk"}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Tutup formulir"
        >
          <X size={18} />
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field
          label="Nama produk"
          name="name"
          defaultValue={product?.name}
          errors={state.errors?.name}
          placeholder="Contoh: Kopi Arabika"
        />
        <Field
          label="Harga"
          name="price"
          type="number"
          defaultValue={product?.price}
          errors={state.errors?.price}
          min={0}
        />
        <Field
          label="Stok"
          name="stock"
          type="number"
          defaultValue={product?.stock}
          errors={state.errors?.stock}
          min={0}
        />
        <Field
          label="URL gambar"
          name="imageUrl"
          type="url"
          defaultValue={product?.image_url}
          errors={state.errors?.imageUrl}
          placeholder="https://..."
        />
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Deskripsi</span>
          <textarea
            name="description"
            rows={3}
            maxLength={500}
            defaultValue={product?.description}
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            placeholder="Deskripsi singkat produk"
          />
          {state.errors?.description?.map((error) => (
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
          className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      ))}

      <div className="mt-5 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-400"
        >
          {isPending ? (
            <>
              <LoaderCircle className="animate-spin" size={17} />
              Menyimpan...
            </>
          ) : (
            "Simpan"
          )}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  errors,
  placeholder,
  min,
}: {
  label: string;
  name: string;
  type?: "text" | "number" | "url";
  defaultValue?: string | number;
  errors?: string[];
  placeholder?: string;
  min?: number;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        min={min}
        required
        className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      />
      {errors?.map((error) => (
        <span key={error} className="mt-1 block text-sm text-red-600">
          {error}
        </span>
      ))}
    </label>
  );
}

export function ProductManager({
  initialProducts,
  initialError,
}: {
  initialProducts: AdminProduct[];
  initialError: string | null;
}) {
  const [products, setProducts] = useState(initialProducts);
  const [error, setError] = useState(initialError);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null,
  );
  const [pendingProductId, setPendingProductId] = useState<string | null>(null);

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
  };

  const handleSaved = (savedProduct: AdminProduct) => {
    setProducts((currentProducts) => {
      const exists = currentProducts.some(
        (product) => product.id === savedProduct.id,
      );
      return exists
        ? currentProducts.map((product) =>
            product.id === savedProduct.id ? savedProduct : product,
          )
        : [savedProduct, ...currentProducts];
    });
    closeForm();
  };

  const toggleActive = async (product: AdminProduct) => {
    setPendingProductId(product.id);
    setError(null);
    const result = await setProductActive(product.id, !product.is_active);

    if (!result.success) {
      setError(result.message ?? "Status produk gagal diperbarui.");
    } else {
      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item.id === product.id
            ? { ...item, is_active: !item.is_active }
            : item,
        ),
      );
    }

    setPendingProductId(null);
  };

  return (
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
            Katalog
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">
            Kelola produk
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Tambah, ubah, atau nonaktifkan produk toko.
          </p>
        </div>
        {!isFormOpen ? (
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus size={17} />
            Tambah produk
          </button>
        ) : null}
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 shrink-0" size={18} />
          {error}
        </div>
      ) : null}

      {isFormOpen ? (
        <div className="mt-8">
          <ProductForm
            product={editingProduct ?? undefined}
            onCancel={closeForm}
            onSaved={handleSaved}
          />
        </div>
      ) : null}

      {products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
          <Package className="mx-auto text-slate-300" size={44} />
          <p className="mt-3 font-medium text-slate-700">Belum ada produk</p>
          <p className="mt-1 text-sm text-slate-500">
            Tambahkan produk pertama untuk mulai berjualan.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <article
              key={product.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="relative aspect-[16/9] bg-slate-100">
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  className="object-cover"
                />
                {!product.is_active ? (
                  <span className="absolute left-3 top-3 rounded-full bg-slate-950 px-3 py-1 text-xs font-semibold text-white">
                    Nonaktif
                  </span>
                ) : null}
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-slate-950">
                      {product.name}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-emerald-700">
                      {formatCurrency(product.price)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      product.is_active
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {product.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 text-sm text-slate-500">
                  {product.description || "Tidak ada deskripsi."}
                </p>
                <p className="mt-3 text-sm text-slate-600">
                  Stok: <strong>{product.stock}</strong>
                </p>
                <div className="mt-5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setIsFormOpen(true);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
                  >
                    <Pencil size={16} />
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleActive(product)}
                    disabled={pendingProductId === product.id}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${
                      product.is_active
                        ? "border-red-200 text-red-700 hover:bg-red-50"
                        : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                    }`}
                  >
                    {pendingProductId === product.id ? (
                      <LoaderCircle className="animate-spin" size={16} />
                    ) : (
                      <Power size={16} />
                    )}
                    {product.is_active ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
