"use client";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { ProductForm, type ProductRecord } from "../product-form";

export default function EditProduct() {
  const { id } = useParams<{ id: string }>();
  const q = useQuery({ queryKey: ["admin-product", id], queryFn: () => api<{ product: ProductRecord }>(`/api/admin/products/${id}`), retry: false });
  if (q.isError) return <ErrorBox message="Product not found." />;
  if (!q.data) return <div className="skeleton h-96 max-w-2xl" />;
  return <ProductForm product={q.data.product} />;
}
