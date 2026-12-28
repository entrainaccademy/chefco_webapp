"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { ImageUploader } from "@/components/image-uploader";
import type { Category, Product } from "@/lib/types";

interface ProductFormProps {
  categories: Category[];
  product?: Product;
}

export function ProductForm({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const existingCategoryId = typeof product?.category === "string" ? product.category : product?.category._id;

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "0");
  const [categoryId, setCategoryId] = useState(existingCategoryId ?? categories[0]?._id ?? "");
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!categoryId) {
      setError("Create a category first.");
      return;
    }

    setSaving(true);
    try {
      const body = JSON.stringify({
        name,
        description,
        price: Number(price),
        stock: Number(stock),
        category: categoryId,
        images,
        isActive,
      });
      if (product) {
        await apiFetch(`/products/${product._id}`, { method: "PUT", body });
      } else {
        await apiFetch("/products", { method: "POST", body });
      }
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="admin-form space-y-5">
      {product && (
        <div className="rounded-xl border border-[#d8e8e5] bg-[#f4faf8] px-4 py-3">
          <p className="text-xs font-medium text-gray-500">SKU</p>
          <p className="mt-1 font-mono text-xs text-gray-700">{product.sku}</p>
        </div>
      )}
      <div>
        <label htmlFor="name" className="admin-label">
          Name
        </label>
        <input
          id="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="admin-field"
        />
      </div>

      <div>
        <label htmlFor="description" className="admin-label">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="admin-field"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="price" className="admin-label">
            Price
          </label>
          <input
            id="price"
            type="number"
            min={0}
            step="0.01"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="admin-field"
          />
        </div>
        <div>
          <label htmlFor="stock" className="admin-label">
            Stock
          </label>
          <input
            id="stock"
            type="number"
            min={0}
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="admin-field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="category" className="admin-label">
          Category
        </label>
        <select
          id="category"
          required
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="admin-field"
        >
          {categories.length === 0 && <option value="">No categories yet</option>}
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="admin-label">Images</span>
        <p className="mt-1 text-xs text-gray-500">Add a product photo here, then save changes to show it in the product list.</p>
        <div className="mt-1">
          <ImageUploader images={images} onChange={setImages} multiple />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        Active
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="admin-btn-primary disabled:opacity-60"
        >
          {saving ? "Saving..." : product ? "Save changes" : "Create product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="admin-btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
