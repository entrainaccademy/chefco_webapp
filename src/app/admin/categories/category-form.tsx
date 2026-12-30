"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { ImageUploader } from "@/components/image-uploader";
import type { Category } from "@/lib/types";

interface CategoryFormProps {
  category?: Category;
}

export function CategoryForm({ category }: CategoryFormProps) {
  const router = useRouter();
  const [name, setName] = useState(category?.name ?? "");
  const [images, setImages] = useState<string[]>(category?.image ? [category.image] : []);
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const body = JSON.stringify({ name, image: images[0], isActive });
      if (category) {
        await apiFetch(`/categories/${category._id}`, { method: "PUT", body });
      } else {
        await apiFetch("/categories", { method: "POST", body });
        setName("");
        setImages([]);
        setIsActive(true);
      }
      router.push("/admin/categories");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} autoComplete="off" className="admin-form space-y-5">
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
        <span className="admin-label">Image</span>
        <div className="mt-1">
          <ImageUploader images={images} onChange={setImages} />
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
          {saving ? "Saving..." : category ? "Save changes" : "Create category"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/categories")}
          className="admin-btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
