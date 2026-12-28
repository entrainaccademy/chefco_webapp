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
      <div className="admin-page-header"><div><h1 className="admin-page-title">Edit category</h1></div></div>
      <div className="mt-6">
        <CategoryForm category={category} />
      </div>
    </div>
  );
}
