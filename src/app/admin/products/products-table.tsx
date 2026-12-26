"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError, resolveAssetUrl } from "@/lib/api";
import type { Product } from "@/lib/types";

export function ProductsTable({ products }: { products: Product[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    setError(null);
    setDeletingId(id);
    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete product");
    } finally {
      setDeletingId(null);
    }
  }

  if (products.length === 0) {
    return <p className="mt-4 text-sm text-gray-500">No products yet.</p>;
  }

  return (
    <div className="mt-4">
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <table className="w-full overflow-hidden rounded-lg border border-gray-200 bg-white text-sm">
        <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
          <tr>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Stock</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {products.map((product) => (
            <tr key={product._id}>
              <td className="flex items-center gap-3 px-4 py-3 font-medium text-gray-900">
                {product.images[0] ? (
                  <div className="relative h-10 w-10 overflow-hidden rounded-md border border-gray-200">
                    <Image
                      src={resolveAssetUrl(product.images[0])}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="h-10 w-10 rounded-md border border-dashed border-gray-200" />
                )}
                {product.name}
              </td>
              <td className="px-4 py-3 text-gray-500">
                {typeof product.category === "string" ? product.category : product.category.name}
              </td>
              <td className="px-4 py-3 text-gray-700">₹{product.price.toFixed(2)}</td>
              <td className="px-4 py-3 text-gray-700">{product.stock}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    product.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {product.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <Link href={`/admin/products/${product._id}/edit`} className="text-gray-700 hover:underline">
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(product._id)}
                  disabled={deletingId === product._id}
                  className="ml-4 text-red-600 hover:underline disabled:opacity-60"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
