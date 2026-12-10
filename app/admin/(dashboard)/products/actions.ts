"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { productAdminSchema } from "@/lib/admin-schemas";
import {
  createAdminClient,
  createClient,
} from "@/lib/supabase/server";

const productInputSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(120),
  description: z.string().trim().max(500, "Deskripsi maksimal 500 karakter"),
  price: z.coerce
    .number("Harga wajib berupa angka")
    .int("Harga harus berupa bilangan bulat")
    .nonnegative("Harga tidak boleh negatif"),
  imageUrl: z.url("URL gambar tidak valid"),
  stock: z.coerce
    .number("Stok wajib berupa angka")
    .int("Stok harus berupa bilangan bulat")
    .nonnegative("Stok tidak boleh negatif")
    .max(999999, "Stok terlalu besar"),
});

type ProductInput = z.infer<typeof productInputSchema>;

const productIdSchema = z.uuid();

export type ProductActionState = {
  errors?: {
    name?: string[];
    description?: string[];
    price?: string[];
    imageUrl?: string[];
    stock?: string[];
    form?: string[];
  };
  success?: boolean;
  product?: z.infer<typeof productAdminSchema>;
};

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Sesi admin tidak valid.");
  }
}

function getProductInput(formData: FormData) {
  return productInputSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    price: formData.get("price"),
    imageUrl: formData.get("imageUrl"),
    stock: formData.get("stock"),
  });
}

function getFieldErrors(result: z.ZodError<ProductInput>) {
  const fieldErrors = result.flatten().fieldErrors;
  return {
    name: fieldErrors.name,
    description: fieldErrors.description,
    price: fieldErrors.price,
    imageUrl: fieldErrors.imageUrl,
    stock: fieldErrors.stock,
  };
}

export async function createProduct(
  _previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const result = getProductInput(formData);
  if (!result.success) {
    return { errors: getFieldErrors(result.error) };
  }

  try {
    await requireAdmin();
  } catch {
    return { errors: { form: ["Sesi admin tidak valid."] } };
  }

  const adminSupabase = createAdminClient();
  const { data, error } = await adminSupabase
    .from("products")
    .insert({
      name: result.data.name,
      description: result.data.description,
      price: result.data.price,
      image_url: result.data.imageUrl,
      stock: result.data.stock,
      is_active: true,
    })
    .select("*")
    .single();
  const productResult = productAdminSchema.safeParse(data);

  if (error || !productResult.success) {
    return {
      errors: {
        form: ["Produk gagal ditambahkan. Periksa data lalu coba lagi."],
      },
    };
  }

  revalidatePath("/admin/products");
  revalidatePath("/");
  return { success: true, product: productResult.data };
}

export async function updateProduct(
  productId: string,
  _previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const idResult = productIdSchema.safeParse(productId);
  const inputResult = getProductInput(formData);

  if (!idResult.success) {
    return { errors: { form: ["Produk tidak valid."] } };
  }
  if (!inputResult.success) {
    return { errors: getFieldErrors(inputResult.error) };
  }

  try {
    await requireAdmin();
  } catch {
    return { errors: { form: ["Sesi admin tidak valid."] } };
  }

  const adminSupabase = createAdminClient();
  const { data, error } = await adminSupabase
    .from("products")
    .update({
      name: inputResult.data.name,
      description: inputResult.data.description,
      price: inputResult.data.price,
      image_url: inputResult.data.imageUrl,
      stock: inputResult.data.stock,
    })
    .eq("id", idResult.data)
    .select("*")
    .single();
  const productResult = productAdminSchema.safeParse(data);

  if (error || !productResult.success) {
    return {
      errors: {
        form: ["Produk gagal diperbarui. Periksa data lalu coba lagi."],
      },
    };
  }

  revalidatePath("/admin/products");
  revalidatePath("/");
  return { success: true, product: productResult.data };
}

export async function setProductActive(
  productId: string,
  isActive: boolean,
): Promise<{ success: boolean; message?: string }> {
  const idResult = productIdSchema.safeParse(productId);
  if (!idResult.success) {
    return { success: false, message: "Produk tidak valid." };
  }

  try {
    await requireAdmin();
  } catch {
    return { success: false, message: "Sesi admin tidak valid." };
  }

  const adminSupabase = createAdminClient();
  const { error } = await adminSupabase
    .from("products")
    .update({ is_active: isActive })
    .eq("id", idResult.data);

  if (error) {
    return {
      success: false,
      message: "Status produk gagal diperbarui. Silakan coba lagi.",
    };
  }

  revalidatePath("/admin/products");
  revalidatePath("/");
  return { success: true };
}
