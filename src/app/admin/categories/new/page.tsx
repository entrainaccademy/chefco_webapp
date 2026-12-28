import { CategoryForm } from "../category-form";

export default function NewCategoryPage() {
  return (
    <div>
      <div className="admin-page-header"><div><h1 className="admin-page-title">New category</h1></div></div>
      <div className="mt-6">
        <CategoryForm />
      </div>
    </div>
  );
}
