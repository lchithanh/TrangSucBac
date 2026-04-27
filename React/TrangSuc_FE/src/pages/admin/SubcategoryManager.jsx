import { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { getCategories } from "../../api/categoryApi";
import { createSubcategory, deleteSubcategory, getSubcategories, updateSubcategory } from "../../api/subcategoryApi";

const emptyForm = { categoryId: "", name: "", slug: "" };

export default function SubcategoryManager() {
  const [subcategories, setSubcategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const load = async () => {
    const [subs, cats] = await Promise.all([getSubcategories(), getCategories()]);
    setSubcategories(subs || []);
    setCategories(cats || []);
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

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      categoryId: item.categoryId ? String(item.categoryId) : "",
      name: item.name || "",
      slug: item.slug || "",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      if (!form.categoryId || !form.name.trim()) {
        setError("Vui lòng chọn danh mục và nhập tên danh mục con.");
        return;
      }

      const payload = {
        categoryId: Number(form.categoryId),
        name: form.name.trim(),
        slug: form.slug.trim(),
      };

      if (editingId) {
        await updateSubcategory(editingId, payload);
      } else {
        await createSubcategory(payload);
      }

      await load();
      reset();
    } catch (err) {
      setError(err?.response?.data?.message || "Không lưu được danh mục con.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa danh mục con này?")) return;
    await deleteSubcategory(id);
    await load();
  };

  const categoryMap = useMemo(
    () => new Map(categories.map((item) => [item.id, item.name])),
    [categories]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Danh mục con</div>
          <h1 className="text-3xl font-semibold text-zinc-950">Quản lý danh mục con</h1>
        </div>
        <Button variant="light" onClick={reset}>Thêm mới</Button>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm md:grid-cols-[1fr_1fr_1fr_auto]">
        <label className="block space-y-2 text-sm text-zinc-700">
          <span className="font-medium">Danh mục</span>
          <select
            className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-zinc-900 outline-none focus:border-zinc-400"
            value={form.categoryId}
            onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
            required
          >
            <option value="">Chọn danh mục</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>
        <Input label="Tên danh mục con" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
        <Input label="Slug" value={form.slug} onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))} placeholder="nhan-bac-nu" />
        <div className="flex items-end gap-2">
          <Button type="submit" disabled={saving}>{saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Tạo"}</Button>
          <Button type="button" variant="light" onClick={reset}>Hủy</Button>
        </div>
        {error ? <div className="md:col-span-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
      </form>

      {loading ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-zinc-500">Đang tải danh mục con...</div>
      ) : (
        <div className="overflow-hidden rounded-[2rem] border border-zinc-200 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-zinc-50 text-sm text-zinc-500">
              <tr>
                <th className="px-4 py-3">Danh mục</th>
                <th className="px-4 py-3">Tên</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {subcategories.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="px-4 py-4 text-zinc-600">{categoryMap.get(item.categoryId) || item.categoryName || "-"}</td>
                  <td className="px-4 py-4 font-medium text-zinc-900">{item.name}</td>
                  <td className="px-4 py-4 text-zinc-600">{item.slug || "-"}</td>
                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <Button variant="light" onClick={() => startEdit(item)}>Sửa</Button>
                      <Button variant="light" onClick={() => handleDelete(item.id)}>Xóa</Button>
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
