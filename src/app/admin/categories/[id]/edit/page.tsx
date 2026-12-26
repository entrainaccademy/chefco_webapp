import { cookies } from "next/headers";
import { apiFetchServer } from "@/lib/api";
import type { Category } from "@/lib/types";
import { CategoryForm } from "../../category-form";

export const instant = false;

export default async function EditCategoryPage(props: PageProps<"/admin/categories/[id]/edit">) {
  const { id } = await props.params;
  const cookieHeader = (await cookies()).toString();
  const { category } = await apiFetchServer<{ category: Category }>(`/categories/${id}`, cookieHeader);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">Edit category</h1>
      <div className="mt-4">
        <CategoryForm category={category} />
      </div>
    </div>
  );
}
