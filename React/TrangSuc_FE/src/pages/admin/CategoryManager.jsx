import { useEffect, useState } from "react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { createCategory, deleteCategory, getCategories, updateCategory } from "../../api/categoryApi";

const emptyForm = { name: "", slug: "" };

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const load = async () => {
    const data = await getCategories();
    setCategories(data || []);
  };

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        await load();
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const reset = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const startEdit = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      slug: category.slug || "",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      if (!form.name.trim()) {
        setError("Tên danh mục không được để trống.");
        return;
      }
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
      };
      if (editingId) {
        await updateCategory(editingId, payload);
      } else {
        await createCategory(payload);
      }
      await load();
      reset();
    } catch (err) {
      setError(err?.response?.data?.message || "Không lưu được danh mục.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa danh mục này?")) return;
    await deleteCategory(id);
    await load();
  };

  return (
    <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Danh mục</div>
            <h1 className="text-3xl font-semibold text-zinc-950">Quản lý danh mục</h1>
          </div>
          <Button variant="light" onClick={reset}>Thêm mới</Button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm md:grid-cols-[1fr_1fr_auto]">
          <Input
            label="Tên danh mục"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
          <Input
            label="Slug"
            value={form.slug}
            onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
            placeholder="nhan-bac"
          />
          <div className="flex items-end gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Tạo"}
            </Button>
            <Button type="button" variant="light" onClick={reset}>Hủy</Button>
          </div>
          {error ? (
            <div className="md:col-span-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}
        </form>

        {loading ? (
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-zinc-500">Đang tải danh mục...</div>
        ) : (
          <div className="overflow-hidden rounded-[2rem] border border-zinc-200 bg-white shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 text-sm text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Tên</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Số subcategory</th>
                  <th className="px-4 py-3">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} className="border-t">
                    <td className="px-4 py-4 font-medium text-zinc-900">{category.name}</td>
                    <td className="px-4 py-4 text-zinc-600">{category.slug || "-"}</td>
                    <td className="px-4 py-4 text-zinc-600">{category.subcategories?.length || 0}</td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <Button variant="light" onClick={() => startEdit(category)}>Sửa</Button>
                        <Button variant="light" onClick={() => handleDelete(category.id)}>Xóa</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </div>
  );
}
