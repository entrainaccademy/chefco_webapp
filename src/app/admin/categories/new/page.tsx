import { CategoryForm } from "../category-form";

export default function NewCategoryPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">New category</h1>
      <div className="mt-4">
        <CategoryForm />
      </div>
    </div>
  );
}
