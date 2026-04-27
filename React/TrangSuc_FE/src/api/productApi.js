import axiosClient from "../utils/axiosClient";

/**
 * Chuẩn hóa ảnh: đảm bảo product.images luôn là [{id, url, isMain}]
 */
function normalizeProduct(p) {
  if (p.images?.length) return p;
  const urls = p.imageUrls || [];
  return {
    ...p,
    images: urls.map((url, i) => ({ id: null, url, isMain: i === 0 })),
  };
}

// ─── Admin ────────────────────────────────────────────────────────────────────

/**
 * Lấy TOÀN BỘ sản phẩm (không phân trang) — dùng cho ProductManager (admin)
 * Filter/search/sort được xử lý client-side bằng useMemo
 */
export const getAllProducts = async () => {
  const res = await axiosClient.get("/products/all");
  return (res.data.data || []).map(normalizeProduct);
};

// ─── Storefront ───────────────────────────────────────────────────────────────

/**
 * Tìm kiếm + filter + sort + phân trang — dùng cho ProductListPage (storefront)
 * Trả về { content, totalPages, totalElements, number }
 */
export const getProducts = async (params = {}) => {
  const qs = new URLSearchParams();
  if (params.keyword)            qs.append("keyword",       params.keyword);
  if (params.categoryId)         qs.append("categoryId",    params.categoryId);
  if (params.subcategoryId)      qs.append("subcategoryId", params.subcategoryId);
  if (params.minPrice != null)   qs.append("minPrice",      String(params.minPrice));
  if (params.maxPrice != null)   qs.append("maxPrice",      String(params.maxPrice));
  if (params.sortBy)             qs.append("sortBy",        params.sortBy);
  if (params.page != null)       qs.append("page",          String(params.page));
  if (params.size != null)       qs.append("size",          String(params.size));

  const res = await axiosClient.get(`/products?${qs.toString()}`);
  const pageData = res.data.data;

  return {
    content:       (pageData.content || []).map(normalizeProduct),
    totalPages:    pageData.totalPages    || 1,
    totalElements: pageData.totalElements || 0,
    number:        pageData.number        || 0,
  };
};

// ─── Shared ───────────────────────────────────────────────────────────────────

export const getProductById = async (id) => {
  const res = await axiosClient.get(`/products/${id}`);
  return normalizeProduct(res.data.data);
};

export const createProduct = (formData) =>
  axiosClient.post("/products", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateProduct = (id, formData) =>
  axiosClient.put(`/products/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteProduct = (id) =>
  axiosClient.delete(`/products/${id}`);

export const deleteProductImage = (productId, imageId) =>
  axiosClient.delete(`/products/${productId}/images/${imageId}`);