import { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Pagination from "../../components/common/Pagination";
import { getCategories } from "../../api/categoryApi";
import {
  getAllProducts, createProduct, updateProduct,
  deleteProduct, deleteProductImage,
} from "../../api/productApi";
import { getSubcategories } from "../../api/subcategoryApi";
import { getSuppliers } from "../../api/supplierApi";
import { usePagination } from "../../hooks/usePagination";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const imgSrc = (url) => url?.startsWith("http") ? url : `${BASE_URL}${url}`;
const money = new Intl.NumberFormat("vi-VN");

const SORT_OPTIONS = [
  { value: "",           label: "Mới nhất" },
  { value: "price-asc",  label: "Giá tăng dần" },
  { value: "price-desc", label: "Giá giảm dần" },
  { value: "name-asc",   label: "Tên A → Z" },
  { value: "name-desc",  label: "Tên Z → A" },
];

const selectCls = "w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400";

// ─── Toast ────────────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const push = (message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  };
  return { toasts, success: (m) => push(m, "success"), error: (m) => push(m, "error") };
}

function ToastContainer({ toasts }) {
  const style = {
    success: "bg-emerald-50 border-emerald-200 text-emerald-800",
    error:   "bg-red-50 border-red-200 text-red-800",
  };
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id}
          className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg text-sm font-medium ${style[t.type] ?? "bg-zinc-100 border-zinc-200 text-zinc-700"}`}>
          <span>{t.type === "success" ? "✓" : "✕"}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Lightbox ─────────────────────────────────────────────────────────────────
function Lightbox({ images, startIndex, onClose }) {
  const [idx, setIdx] = useState(startIndex);
  const prev = () => setIdx((i) => (i - 1 + images.length) % images.length);
  const next = () => setIdx((i) => (i + 1) % images.length);

  useEffect(() => {
    const h = (e) => ({ Escape: onClose, ArrowLeft: prev, ArrowRight: next }[e.key]?.());
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [images.length]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div className="relative flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute -top-10 right-0 text-white/70 hover:text-white text-2xl">✕</button>
        <div className="flex items-center gap-4">
          <button onClick={prev} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white text-2xl hover:bg-white/25 transition">‹</button>
          <img src={imgSrc(images[idx].url)} alt="" className="max-h-[72vh] max-w-[75vw] rounded-2xl object-contain shadow-2xl" />
          <button onClick={next} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white text-2xl hover:bg-white/25 transition">›</button>
        </div>
        <span className="text-white/50 text-sm">{idx + 1} / {images.length}</span>
        {images.length > 1 && (
          <div className="flex gap-2 flex-wrap justify-center max-w-[80vw]">
            {images.map((img, i) => (
              <button key={img.id ?? i} onClick={() => setIdx(i)}>
                <img src={imgSrc(img.url)}
                  className={`h-14 w-14 rounded-xl object-cover border-2 transition ${i === idx ? "border-white scale-105" : "border-transparent opacity-50 hover:opacity-80"}`} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ImageManager ─────────────────────────────────────────────────────────────
function ImageManager({ productId, images, onDeleted, toast }) {
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  if (!images?.length)
    return <p className="text-sm text-zinc-400 italic">Sản phẩm chưa có ảnh nào.</p>;

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa ảnh này? Hành động không thể hoàn tác.")) return;
    setDeletingId(id);
    try {
      await deleteProductImage(productId, id);
      onDeleted(id);
      toast.success("Đã xóa ảnh.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Không xóa được ảnh.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div className="space-y-2">
        <div className="text-sm font-medium text-zinc-700">Ảnh hiện tại ({images.length})</div>
        <div className="flex flex-wrap gap-3">
          {images.map((img) => (
            <div key={img.id} className="group relative">
              <img src={imgSrc(img.url)} alt="" onClick={() => setLightboxIdx(img.id)}
                className="h-20 w-20 cursor-zoom-in rounded-xl object-cover border border-zinc-200 transition hover:border-zinc-400 hover:shadow-md" />
              {img.isMain && (
                <span className="absolute left-1 top-1 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">Main</span>
              )}
              <button type="button" onClick={() => handleDelete(img.id)} disabled={deletingId === img.id}
                className="absolute -right-1.5 -top-1.5 hidden h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-[11px] shadow group-hover:flex hover:bg-red-600 disabled:opacity-50 transition">
                {deletingId === img.id ? "…" : "✕"}
              </button>
            </div>
          ))}
        </div>
        <p className="text-xs text-zinc-400">Click ảnh để xem toàn màn hình • Hover để xóa</p>
      </div>
      {lightboxIdx !== null && (
        <Lightbox
          images={images}
          startIndex={Math.max(0, images.findIndex((i) => i.id === lightboxIdx))}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </>
  );
}

// ─── Constants ────────────────────────────────────────────────────────────────
const EMPTY_FORM = {
  name: "", description: "",
  categoryId: "", subcategoryId: "", supplierId: "",
  imageFiles: [], existingImages: [],
  variants: [{ id: null, name: "", price: "", stock: "" }],
};

// ─── ProductManager ───────────────────────────────────────────────────────────
export default function ProductManager() {
  const toast = useToast();

  // Data
  const [products,      setProducts]     = useState([]);
  const [categories,    setCategories]   = useState([]);
  const [subcategories, setSubcats]      = useState([]);
  const [suppliers,     setSuppliers]    = useState([]);

  // UI state
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [editingId,  setEditingId]  = useState(null);
  const [form,       setForm]       = useState(EMPTY_FORM);
  const [formError,  setFormError]  = useState("");
  const [imgVersion, setImgVersion] = useState(0);

  // Filter / sort state (client-side)
  const [search,    setSearch]    = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterSub, setFilterSub] = useState("");
  const [sortBy,    setSortBy]    = useState("");

  // Lightbox cho product list
  const [listLightbox, setListLightbox] = useState(null);

  // ── Data loading ────────────────────────────────────────────────────────────

  const silentReload = async () => {
    const [p, c, s, sup] = await Promise.all([
      getAllProducts(),      // GET /api/products/all → toàn bộ, không phân trang
      getCategories(),
      getSubcategories(),
      getSuppliers(),
    ]);
    setProducts(p || []);
    setCategories(c || []);
    setSubcats(s || []);
    setSuppliers(sup || []);
  };

  useEffect(() => {
    (async () => {
      try { setLoading(true); await silentReload(); }
      finally { setLoading(false); }
    })();
  }, []);

  // ── Form helpers ────────────────────────────────────────────────────────────

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setImgVersion((v) => v + 1);
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setImgVersion((v) => v + 1);
    setFormError("");
    setForm({
      name:           product.name || "",
      description:    product.description || "",
      categoryId:     product.categoryId  ? String(product.categoryId)  : "",
      subcategoryId:  product.subcategoryId ? String(product.subcategoryId) : "",
      supplierId:     product.supplierId  ? String(product.supplierId)  : "",
      imageFiles:     [],
      existingImages: product.images || [],
      variants: product.variants?.length
        ? product.variants.map((v) => ({ id: v.id ?? null, name: v.name || "", price: v.price ?? "", stock: v.stock ?? "" }))
        : [{ id: null, name: "", price: "", stock: "" }],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageDeleted = (imageId) => {
    setForm((prev) => ({ ...prev, existingImages: prev.existingImages.filter((img) => img.id !== imageId) }));
    setProducts((prev) => prev.map((p) =>
      p.id === editingId ? { ...p, images: (p.images || []).filter((img) => img.id !== imageId) } : p
    ));
  };

  const patchVariant = (i, field, value) =>
    setForm((prev) => ({ ...prev, variants: prev.variants.map((v, idx) => idx === i ? { ...v, [field]: value } : v) }));

  const addVariant = () =>
    setForm((prev) => ({ ...prev, variants: [...prev.variants, { id: null, name: "", price: "", stock: "" }] }));

  const removeVariant = (i) =>
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.length === 1 ? prev.variants : prev.variants.filter((_, idx) => idx !== i),
    }));

  // ── Submit / Delete ─────────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const payload = {
      name:         form.name.trim(),
      description:  form.description.trim(),
      categoryId:   form.categoryId   ? Number(form.categoryId)   : null,
      subcategoryId: form.subcategoryId ? Number(form.subcategoryId) : null,
      supplierId:   form.supplierId   ? Number(form.supplierId)   : null,
      variants: form.variants
        .filter((v) => v.name || v.price || v.stock)
        .map((v) => ({ id: v.id ?? null, name: v.name.trim(), price: Number(v.price || 0), stock: Number(v.stock || 0) })),
    };

    if (!payload.name)            return setFormError("Tên sản phẩm không được để trống.");
    if (!payload.categoryId)      return setFormError("Vui lòng chọn danh mục.");
    if (!payload.variants.length) return setFormError("Phải có ít nhất một biến thể.");

    const fd = new FormData();
    fd.append("product", new Blob([JSON.stringify(payload)], { type: "application/json" }));
    form.imageFiles.forEach((f) => fd.append("images", f));

    try {
      setSaving(true);
      if (editingId) {
        await updateProduct(editingId, fd);
        toast.success("✓ Cập nhật sản phẩm thành công!");
      } else {
        await createProduct(fd);
        toast.success("✓ Tạo sản phẩm thành công!");
      }
      await silentReload(); // reload không gây loading flash
      resetForm();
    } catch (err) {
      const msg = err?.response?.data?.message || "Không lưu được sản phẩm.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa sản phẩm này? Không thể hoàn tác.")) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id)); // optimistic
      toast.success("Đã xóa sản phẩm.");
      if (editingId === id) resetForm();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Không xóa được sản phẩm.");
    }
  };

  // ── Derived data (client-side filter + sort) ─────────────────────────────

  const subcategoryOptions = useMemo(() =>
    form.categoryId ? subcategories.filter((s) => String(s.categoryId) === String(form.categoryId)) : subcategories,
    [form.categoryId, subcategories]
  );

  const filterSubOptions = useMemo(() =>
    filterCat ? subcategories.filter((s) => String(s.categoryId) === String(filterCat)) : subcategories,
    [filterCat, subcategories]
  );

  const filteredProducts = useMemo(() => {
    let r = products;

    // Search theo tên
    if (search.trim())
      r = r.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()));

    // Filter danh mục
    if (filterCat)
      r = r.filter((p) => String(p.categoryId) === String(filterCat));

    // Filter danh mục con
    if (filterSub)
      r = r.filter((p) => String(p.subcategoryId) === String(filterSub));

    // Sort
    const getMinPrice = (p) =>
      p.variants?.length ? Math.min(...p.variants.map((v) => Number(v.price || 0))) : 0;

    if (sortBy === "price-asc")  r = [...r].sort((a, b) => getMinPrice(a) - getMinPrice(b));
    if (sortBy === "price-desc") r = [...r].sort((a, b) => getMinPrice(b) - getMinPrice(a));
    if (sortBy === "name-asc")   r = [...r].sort((a, b) => a.name.localeCompare(b.name, "vi"));
    if (sortBy === "name-desc")  r = [...r].sort((a, b) => b.name.localeCompare(a.name, "vi"));
    // default ("") = thứ tự server trả về (mới nhất)

    return r;
  }, [products, search, filterCat, filterSub, sortBy]);

  const { currentData, page, totalPages, goTo } = usePagination(filteredProducts, 10);

  const hasFilter = search || filterCat || filterSub || sortBy;

  const clearFilter = () => { setSearch(""); setFilterCat(""); setFilterSub(""); setSortBy(""); goTo(1); };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toast.toasts} />

      {listLightbox && (
        <Lightbox images={listLightbox.images} startIndex={listLightbox.idx} onClose={() => setListLightbox(null)} />
      )}

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Sản phẩm</div>
          <h1 className="text-3xl font-semibold text-zinc-950">Quản lý sản phẩm</h1>
        </div>
        <Button variant="light" onClick={resetForm}>+ Thêm mới</Button>
      </div>

      {/* Form thêm / sửa */}
      <form onSubmit={handleSubmit}
        className="space-y-5 rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="text-base font-semibold text-zinc-900">
          {editingId ? `Chỉnh sửa sản phẩm #${editingId}` : "Thêm sản phẩm mới"}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Tên sản phẩm" value={form.name} required
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />

          <label className="block space-y-2 text-sm text-zinc-700">
            <span className="font-medium">Danh mục <span className="text-red-500">*</span></span>
            <select required value={form.categoryId} className={selectCls}
              onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value, subcategoryId: "" }))}>
              <option value="">Chọn danh mục</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>

          <label className="block space-y-2 text-sm text-zinc-700">
            <span className="font-medium">Danh mục con</span>
            <select value={form.subcategoryId} className={selectCls}
              onChange={(e) => setForm((p) => ({ ...p, subcategoryId: e.target.value }))}>
              <option value="">Chọn danh mục con</option>
              {subcategoryOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>

          <label className="block space-y-2 text-sm text-zinc-700">
            <span className="font-medium">Nhà cung cấp</span>
            <select value={form.supplierId} className={selectCls}
              onChange={(e) => setForm((p) => ({ ...p, supplierId: e.target.value }))}>
              <option value="">Chọn nhà cung cấp</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
        </div>

        <label className="block space-y-2 text-sm text-zinc-700">
          <span className="font-medium">Mô tả sản phẩm</span>
          <textarea value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Mô tả ngắn gọn, rõ ràng, dễ đọc cho khách hàng."
            className="min-h-28 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-zinc-900 outline-none focus:border-zinc-400" />
        </label>

        {editingId && (
          <div className="space-y-3 rounded-2xl border border-zinc-100 bg-zinc-50 p-4">
            <ImageManager productId={editingId} images={form.existingImages}
              onDeleted={handleImageDeleted} toast={toast} />
          </div>
        )}

        <div className="space-y-2 text-sm text-zinc-700">
          <div className="font-medium">{editingId ? "Thêm ảnh mới" : "Ảnh sản phẩm"}</div>
          <input key={imgVersion} type="file" accept="image/*" multiple
            onChange={(e) => setForm((p) => ({ ...p, imageFiles: Array.from(e.target.files || []) }))}
            className="block w-full rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-3 py-3 file:mr-4 file:rounded-lg file:border-0 file:bg-zinc-950 file:px-4 file:py-2 file:text-white hover:border-zinc-400 cursor-pointer" />
          {form.imageFiles.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-1">
              {form.imageFiles.map((file) => (
                <div key={`${file.name}-${file.lastModified}`} className="relative">
                  <img src={URL.createObjectURL(file)} alt={file.name}
                    className="h-20 w-20 rounded-xl object-cover border border-zinc-200 shadow-sm" />
                  <span className="absolute inset-x-0 bottom-0 truncate rounded-b-xl bg-black/50 px-1 py-0.5 text-center text-[9px] text-white">{file.name}</span>
                </div>
              ))}
              <div className="flex items-end">
                <span className="text-xs text-zinc-400">{form.imageFiles.length} ảnh được chọn</span>
              </div>
            </div>
          )}
          <p className="text-xs text-zinc-400">
            {editingId
              ? "Chọn ảnh mới để thêm vào. Ảnh cũ vẫn được giữ trừ khi bạn chủ động xóa."
              : "Có thể chọn nhiều ảnh cùng lúc. Ảnh đầu tiên sẽ là ảnh chính."}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-zinc-900">Biến thể</div>
            <Button type="button" variant="light" onClick={addVariant}>+ Thêm biến thể</Button>
          </div>
          {form.variants.map((v, i) => (
            <div key={i} className="grid gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 md:grid-cols-[1fr_160px_120px_auto]">
              <Input label="Tên biến thể" value={v.name} placeholder="Nhẫn 1 chỉ, vòng cổ..."
                onChange={(e) => patchVariant(i, "name", e.target.value)} />
              <Input label="Giá (đ)" type="number" min="0" value={v.price}
                onChange={(e) => patchVariant(i, "price", e.target.value)} />
              <Input label="Tồn kho" type="number" min="0" value={v.stock}
                onChange={(e) => patchVariant(i, "stock", e.target.value)} />
              <div className="flex items-end">
                <Button type="button" variant="light" onClick={() => removeVariant(i)}>Xóa</Button>
              </div>
            </div>
          ))}
        </div>

        {formError && (
          <div className="flex items-center gap-2 rounded-2xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
            <span>⚠</span> {formError}
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <Button type="submit" disabled={saving}>
            {saving ? "Đang lưu..." : editingId ? "Cập nhật sản phẩm" : "Tạo sản phẩm"}
          </Button>
          <Button type="button" variant="light" onClick={resetForm}>Hủy</Button>
        </div>
      </form>

      {/* Filter / search bar */}
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        {/* Tìm kiếm */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-zinc-500">Tìm kiếm</span>
          <input type="text" placeholder="Tên sản phẩm..." value={search}
            onChange={(e) => { setSearch(e.target.value); goTo(1); }}
            className="w-52 rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-400" />
        </div>

        {/* Danh mục */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-zinc-500">Danh mục</span>
          <select value={filterCat} className="rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-400"
            onChange={(e) => { setFilterCat(e.target.value); setFilterSub(""); goTo(1); }}>
            <option value="">Tất cả</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* Danh mục con — chỉ hiện khi đã chọn danh mục */}
        {filterCat && (
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-zinc-500">Danh mục con</span>
            <select value={filterSub} className="rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-400"
              onChange={(e) => { setFilterSub(e.target.value); goTo(1); }}>
              <option value="">Tất cả</option>
              {filterSubOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        )}

        {/* Sắp xếp */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-zinc-500">Sắp xếp</span>
          <select value={sortBy} className="rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-400"
            onChange={(e) => { setSortBy(e.target.value); goTo(1); }}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {hasFilter && (
          <button onClick={clearFilter} className="self-end text-sm text-red-400 hover:underline pb-2">
            Xóa lọc
          </button>
        )}

        <span className="ml-auto self-end pb-2 text-sm text-zinc-400">
          {filteredProducts.length} / {products.length} sản phẩm
        </span>
      </div>

      {/* Product table */}
      {loading ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-center text-zinc-400">
          Đang tải danh sách sản phẩm...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-center text-zinc-400">
          Không tìm thấy sản phẩm nào.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[2rem] border border-zinc-200 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wider text-zinc-400">
              <tr>
                {["Ảnh", "Tên sản phẩm", "Danh mục", "Giá từ", "Tồn kho", "Hành động"].map((h) => (
                  <th key={h} className="px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentData.map((product) => {
                const imgs      = product.images || [];
                const mainImg   = imgs.find((i) => i.isMain) || imgs[0];
                const totalStock = product.variants?.reduce((s, v) => s + Number(v.stock || 0), 0) || 0;
                const minPrice  = product.variants?.length
                  ? Math.min(...product.variants.map((v) => Number(v.price || 0)))
                  : null;

                return (
                  <tr key={product.id} className="border-t transition-colors hover:bg-zinc-50">
                    <td className="px-4 py-3">
                      {mainImg ? (
                        <div className="relative group w-fit">
                          <img src={imgSrc(mainImg.url)} alt={product.name}
                            onClick={() => setListLightbox({ images: imgs, idx: 0 })}
                            className="h-12 w-12 cursor-zoom-in rounded-xl object-cover border border-zinc-100 shadow-sm hover:shadow-md transition" />
                          {imgs.length > 1 && (
                            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-800 text-[9px] text-white shadow">
                              {imgs.length}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="h-12 w-12 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-300 text-xs">—</div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-zinc-900">{product.name}</td>
                    <td className="px-4 py-3 text-zinc-500 text-sm">
                      {product.categoryName || "—"}
                      {product.subcategoryName && (
                        <span className="block text-xs text-zinc-400">{product.subcategoryName}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-amber-600 font-medium text-sm">
                      {minPrice != null ? `${money.format(minPrice)} đ` : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-600">{totalStock}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button type="button" variant="light" onClick={() => startEdit(product)}>Sửa</Button>
                        <Button type="button" variant="light" onClick={() => handleDelete(product.id)}>Xóa</Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="border-t border-zinc-100 px-4 py-3">
            <Pagination page={page} totalPages={totalPages} goTo={goTo} />
          </div>
        </div>
      )}
    </div>
  );
}