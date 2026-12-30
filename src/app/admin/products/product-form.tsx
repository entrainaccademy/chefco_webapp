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
  const [packSize, setPackSize] = useState(String(product?.packSize ?? 1));
  const [packUnit, setPackUnit] = useState<Product["packUnit"]>(product?.packUnit ?? "pcs");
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
        packSize: Number(packSize),
        packUnit,
        stock: Number(stock),
        category: categoryId,
        images,
        isActive,
      });
      if (product) {
        await apiFetch(`/products/${product._id}`, { method: "PUT", body });
      } else {
        await apiFetch("/products", { method: "POST", body });
        setName("");
        setDescription("");
        setPrice("");
        setPackSize("1");
        setPackUnit("pcs");
        setStock("0");
        setCategoryId(categories[0]?._id ?? "");
        setImages([]);
        setIsActive(true);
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
    <form onSubmit={handleSubmit} autoComplete="off" className="max-w-6xl space-y-5">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
      <section className="admin-card space-y-5 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[#183735]">Product information</h2>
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
            Price per pack (₹)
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
            Stock (packs)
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pack-size" className="admin-label">Pack size</label>
          <input id="pack-size" type="number" min="0.001" step="any" required value={packSize} onChange={(e) => setPackSize(e.target.value)} className="admin-field" />
        </div>
        <div>
          <label htmlFor="pack-unit" className="admin-label">Unit</label>
          <select id="pack-unit" value={packUnit} onChange={(e) => setPackUnit(e.target.value as Product["packUnit"])} className="admin-field">
            <option value="pcs">Pieces</option>
            <option value="g">Grams (g)</option>
            <option value="kg">Kilograms (kg)</option>
            <option value="ml">Millilitres (ml)</option>
            <option value="L">Litres (L)</option>
          </select>
        </div>
      </div>
      <p className="-mt-3 text-xs text-[#657d79]">Example: 500 g per pack. Stock is the number of packs available.</p>
      </section>

      <div className="space-y-5">
      <section className="admin-card space-y-5 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[#183735]">Organization</h2>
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
      {product && <div className="rounded-xl bg-[#f4faf8] px-4 py-3"><p className="text-xs font-semibold uppercase tracking-wide text-[#657d79]">SKU</p><p className="mt-1 font-mono text-sm font-semibold text-[#183735]">{product.sku}</p></div>}
      <label className="flex items-center gap-2 text-sm font-medium text-[#183735]">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        Active product
      </label>
      </section>

      <section className="admin-card p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[#183735]">Product images</h2>
        <p className="mt-1 text-xs text-[#657d79]">Add photos to show in the catalog.</p>
        <div className="mt-4">
          <ImageUploader images={images} onChange={setImages} multiple />
        </div>
      </section>
      </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex flex-wrap gap-3 border-t border-[#d8e8e5] pt-5">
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
