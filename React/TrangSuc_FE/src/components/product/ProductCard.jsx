import { useState } from "react";
import { Link } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const money    = new Intl.NumberFormat("vi-VN");

// Chuyển url tương đối → url tuyệt đối
function toAbsUrl(url) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${BASE_URL}${url}`;
}

// Lọc bỏ URL giả (example.com, placeholder...), chỉ giữ ảnh thật
function realImages(images = []) {
  return images.filter((img) => {
    const url = img.url || "";
    return !url.includes("example.com") && !url.includes("placeholder");
  });
}

// Lấy ảnh chính: ưu tiên isMain trong danh sách ảnh thật
function pickMainImage(images = []) {
  const real = realImages(images);
  if (!real.length) return null;
  return real.find((i) => i.isMain) || real[0];
}

export default function ProductCard({ product }) {
  const allImages  = product.images || [];
  const real       = realImages(allImages);       // chỉ ảnh thật
  const mainImg    = pickMainImage(allImages);     // ảnh chính thật
  const hoverImg   = real.find((i) => i.id !== mainImg?.id) || null; // ảnh thứ 2
  const extraCount = Math.max(0, real.length - 1);

  const [hovered, setHovered] = useState(false);

  // Variants
  const variants   = product.variants || [];
  const prices     = variants.map((v) => Number(v.price || 0)).filter((p) => p > 0);
  const minP       = prices.length ? Math.min(...prices) : null;
  const maxP       = prices.length ? Math.max(...prices) : null;
  const totalStock = variants.reduce((s, v) => s + Number(v.stock || 0), 0);
  const inStock    = totalStock > 0;

  const priceLabel =
    minP == null      ? "Liên hệ"
    : minP === maxP   ? `${money.format(minP)} đ`
    :                   `${money.format(minP)} – ${money.format(maxP)} đ`;

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-zinc-200
                 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      {/* ── Ảnh ── */}
      <div
        className="relative aspect-square overflow-hidden bg-zinc-100"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {mainImg ? (
          <>
            {/* Ảnh chính */}
            <img
              src={toAbsUrl(mainImg.url)}
              alt={product.name}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300
                          ${hovered && hoverImg ? "opacity-0" : "opacity-100"}`}
            />

            {/* Ảnh hover (ảnh thứ 2) */}
            {hoverImg && (
              <img
                src={toAbsUrl(hoverImg.url)}
                alt=""
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300
                            ${hovered ? "opacity-100" : "opacity-0"}`}
              />
            )}

            {/* Badge số ảnh
            {extraCount > 0 && (
              <span className="absolute bottom-2 right-2 rounded-full bg-black/50 px-2 py-0.5
                               text-[11px] text-white backdrop-blur-sm">
                +{extraCount} ảnh
              </span>
            )} */}
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1
                          text-zinc-300">
            <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14
                   M14 8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs">Chưa có ảnh</span>
          </div>
        )}

        {/* Overlay hết hàng */}
        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[2px]">
            <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-white">
              Hết hàng
            </span>
          </div>
        )}
      </div>

      {/* ── Thông tin ── */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        {/* Breadcrumb */}
        {(product.categoryName || product.subcategoryName) && (
          <div className="flex items-center gap-1 text-xs text-zinc-400">
            {product.categoryName && <span>{product.categoryName}</span>}
            {product.categoryName && product.subcategoryName && <span>›</span>}
            {product.subcategoryName && <span>{product.subcategoryName}</span>}
          </div>
        )}

        {/* Tên sản phẩm */}
        <div className="line-clamp-2 font-semibold leading-snug text-zinc-900">
          {product.name}
        </div>

        {/* Số biến thể */}
        {variants.length > 1 && (
          <div className="text-xs text-zinc-400">{variants.length} biến thể</div>
        )}

        {/* Giá + tồn kho */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <span className="text-sm font-semibold text-amber-600">{priceLabel}</span>
          {inStock ? (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px]
                             font-medium text-emerald-700">
              Còn {totalStock}
            </span>
          ) : (
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-400">
              Hết hàng
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}