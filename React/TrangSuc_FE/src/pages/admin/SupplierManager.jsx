import { useEffect, useState } from "react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { createSupplier, deleteSupplier, getSuppliers, updateSupplier } from "../../api/supplierApi";

const emptyForm = { name: "", phone: "", email: "", address: "" };

export default function SupplierManager() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const load = async () => {
    const data = await getSuppliers();
    setSuppliers(data || []);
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
      name: item.name || "",
      phone: item.phone || "",
      email: item.email || "",
      address: item.address || "",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      if (!form.name.trim()) {
        setError("Tên nhà cung cấp không được để trống.");
        return;
      }
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
      };
      if (editingId) {
        await updateSupplier(editingId, payload);
      } else {
        await createSupplier(payload);
      }
      await load();
      reset();
    } catch (err) {
      setError(err?.response?.data?.message || "Không lưu được nhà cung cấp.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa nhà cung cấp này?")) return;
    await deleteSupplier(id);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Nhà cung cấp</div>
          <h1 className="text-3xl font-semibold text-zinc-950">Quản lý nhà cung cấp</h1>
        </div>
        <Button variant="light" onClick={reset}>Thêm mới</Button>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <Input label="Tên nhà cung cấp" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
        <Input label="Số điện thoại" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} />
        <Input label="Email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} />
        <Input label="Địa chỉ" value={form.address} onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))} />
        <div className="md:col-span-2 flex items-end gap-2">
          <Button type="submit" disabled={saving}>{saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Tạo"}</Button>
          <Button type="button" variant="light" onClick={reset}>Hủy</Button>
        </div>
        {error ? <div className="md:col-span-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
      </form>

      {loading ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-zinc-500">Đang tải nhà cung cấp...</div>
      ) : (
        <div className="overflow-hidden rounded-[2rem] border border-zinc-200 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-zinc-50 text-sm text-zinc-500">
              <tr>
                <th className="px-4 py-3">Tên</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Số điện thoại</th>
                <th className="px-4 py-3">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="px-4 py-4 font-medium text-zinc-900">{item.name}</td>
                  <td className="px-4 py-4 text-zinc-600">{item.email || "-"}</td>
                  <td className="px-4 py-4 text-zinc-600">{item.phone || "-"}</td>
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
