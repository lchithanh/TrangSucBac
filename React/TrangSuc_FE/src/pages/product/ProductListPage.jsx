import { useEffect, useMemo, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import ProductCard from "../../components/product/ProductCard";
import Pagination from "../../components/common/Pagination";

import { getProducts } from "../../api/productApi";
import { getCategories } from "../../api/categoryApi";
import { getSubcategories } from "../../api/subcategoryApi";

const SORT_OPTIONS = [
  { value: "", label: "Mới nhất" },
  { value: "price-asc", label: "Giá tăng dần" },
  { value: "price-desc", label: "Giá giảm dần" },
  { value: "name-asc", label: "Tên A → Z" },
  { value: "name-desc", label: "Tên Z → A" },
];

const PRICE_OPTIONS = [
  { label: "Giá dưới 100.000đ", min: 0, max: 100000 },
  { label: "100.000đ - 300.000đ", min: 100000, max: 300000 },
  { label: "300.000đ - 500.000đ", min: 300000, max: 500000 },
  { label: "500.000đ - 1.000.000đ", min: 500000, max: 1000000 },
  { label: "Giá trên 1.000.000đ", min: 1000000, max: null },
];

export default function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  const [loading, setLoading] = useState(true);

  // server pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // filters
  const [keyword, setKeyword] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterSub, setFilterSub] = useState("");
  const [sortBy, setSortBy] = useState("");

  // price filter
  const [minPrice, setMinPrice] = useState(null);
  const [maxPrice, setMaxPrice] = useState(null);

  const size = 12;

  // load category + subcategory
  useEffect(() => {
    (async () => {
      try {
        const [c, s] = await Promise.all([getCategories(), getSubcategories()]);
        setCategories(c || []);
        setSubcategories(s || []);
      } catch (err) {
        console.error("Load category error:", err);
      }
    })();
  }, []);

  // load products server-side
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);

        const params = {
          keyword: keyword.trim() || null,
          categoryId: filterCat ? Number(filterCat) : null,
          subcategoryId: filterSub ? Number(filterSub) : null,
          minPrice,
          maxPrice,
          sortBy: sortBy || null,
          page: page - 1,
          size,
        };

        const res = await getProducts(params);

        setProducts(res?.content || []);
        setTotalPages(res?.totalPages || 1);
      } catch (err) {
        console.error("Load products error:", err);
        setProducts([]);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    })();
  }, [keyword, filterCat, filterSub, minPrice, maxPrice, sortBy, page]);

  // subcategory options depends on category
  const subOptions = useMemo(() => {
    if (!filterCat) return [];
    return subcategories.filter(
      (s) => String(s.categoryId) === String(filterCat)
    );
  }, [filterCat, subcategories]);

  const clearFilter = () => {
    setKeyword("");
    setFilterCat("");
    setFilterSub("");
    setSortBy("");
    setMinPrice(null);
    setMaxPrice(null);
    setPage(1);
  };

  const hasFilter =
    keyword || filterCat || filterSub || sortBy || minPrice != null || maxPrice != null;

  return (
    <MainLayout>
      {/* Breadcrumb */}
      <div className="text-sm text-zinc-500 mt-4">
        <span className="hover:underline cursor-pointer">Trang chủ</span>
        <span className="mx-2">/</span>
        <span className="font-medium text-zinc-800">Danh sách sản phẩm</span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <aside className="space-y-10">
          {/* Categories */}
          <div>
            <h2 className="text-xl font-semibold text-zinc-900">Danh mục</h2>

            <div className="mt-4 space-y-2 border-t pt-4">
              <button
                onClick={() => {
                  setFilterCat("");
                  setFilterSub("");
                  setPage(1);
                }}
                className={`block w-full text-left text-sm ${
                  !filterCat ? "font-semibold text-zinc-900" : "text-zinc-600"
                } hover:text-zinc-900`}
              >
                • Tất cả
              </button>

              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setFilterCat(String(c.id));
                    setFilterSub("");
                    setPage(1);
                  }}
                  className={`block w-full text-left text-sm ${
                    String(filterCat) === String(c.id)
                      ? "font-semibold text-zinc-900"
                      : "text-zinc-600"
                  } hover:text-zinc-900`}
                >
                  • {c.name}
                </button>
              ))}
            </div>

            {/* Subcategories */}
            {filterCat && subOptions.length > 0 && (
              <div className="mt-4 space-y-2 border-t pt-4 pl-4">
                {subOptions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setFilterSub(String(s.id));
                      setPage(1);
                    }}
                    className={`block w-full text-left text-sm ${
                      String(filterSub) === String(s.id)
                        ? "font-semibold text-zinc-900"
                        : "text-zinc-500"
                    } hover:text-zinc-900`}
                  >
                    - {s.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Price Filter */}
          <div>
            <h2 className="text-xl font-semibold text-zinc-900">Mức giá</h2>

            <div className="mt-4 space-y-3 border-t pt-4">
              {PRICE_OPTIONS.map((p) => {
                const checked =
                  minPrice === p.min && maxPrice === p.max;

                return (
                  <label
                    key={p.label}
                    className="flex items-center gap-3 text-sm text-zinc-700 cursor-pointer"
                  >
                    <input
                      type="radio"
                      checked={checked}
                      onChange={() => {
                        setMinPrice(p.min);
                        setMaxPrice(p.max);
                        setPage(1);
                      }}
                      className="h-4 w-4"
                    />
                    {p.label}
                  </label>
                );
              })}

              <button
                onClick={() => {
                  setMinPrice(null);
                  setMaxPrice(null);
                  setPage(1);
                }}
                className="text-sm text-red-400 hover:underline"
              >
                Xóa lọc giá
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section>
          {/* Header + Sort */}
          <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-4">
            <div>
              <h1 className="text-lg font-semibold text-zinc-900 uppercase">
                New Collection
              </h1>
              <p className="text-sm text-zinc-500">
                Trang {page} / {totalPages}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400"
              >
                <option value="">Sắp xếp theo</option>
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>

              {hasFilter && (
                <button
                  onClick={clearFilter}
                  className="text-sm text-red-400 hover:underline"
                >
                  Xóa lọc
                </button>
              )}
            </div>
          </div>

          {/* Search */}
          <div className="mt-4">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
              className="w-full max-w-md rounded-xl border border-zinc-200 px-4 py-2 text-sm outline-none focus:border-zinc-400"
            />
          </div>

          {/* Product grid */}
          <div className="mt-6">
            {loading ? (
              <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-center text-zinc-400">
                Đang tải sản phẩm...
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-center text-zinc-400">
                Không tìm thấy sản phẩm nào.
              </div>
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-10">
                    <Pagination
                      page={page}
                      totalPages={totalPages}
                      goTo={(p) => setPage(p)}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}