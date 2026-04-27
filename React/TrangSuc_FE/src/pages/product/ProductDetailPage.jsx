import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import MainLayout from "../../components/layout/MainLayout";
import Button from "../../components/common/Button";
import { addCartItem } from "../../api/cartApi";
import { getProductById, getProducts } from "../../api/productApi";
import useAuth from "../../hooks/useAuth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const money    = new Intl.NumberFormat("vi-VN");

// ─── Helpers ─────────────────────────────────────────────────────────────────
function toAbsUrl(url) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${BASE_URL}${url}`;
}

function realImages(images = []) {
  return images.filter((img) => {
    const url = img.url || "";
    return !url.includes("example.com") && !url.includes("placeholder");
  });
}

// ─── Lightbox ─────────────────────────────────────────────────────────────────
function Lightbox({ images, startIndex, onClose }) {
  const [idx, setIdx] = useState(startIndex);
  const prev = () => setIdx((i) => (i - 1 + images.length) % images.length);
  const next = () => setIdx((i) => (i + 1) % images.length);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape")     onClose();
      if (e.key === "ArrowLeft")  prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [images.length]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm"
      onClick={onClose}>
      <div className="relative flex flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}>

        <button onClick={onClose}
          className="absolute -top-10 right-0 text-2xl text-white/70 hover:text-white">✕</button>

        <div className="flex items-center gap-4">
          <button onClick={prev}
            className="flex h-10 w-10 items-center justify-center rounded-full
                       bg-white/10 text-2xl text-white hover:bg-white/25 transition">‹</button>

          <img src={toAbsUrl(images[idx]?.url)} alt=""
            className="max-h-[75vh] max-w-[80vw] rounded-2xl object-contain shadow-2xl" />

          <button onClick={next}
            className="flex h-10 w-10 items-center justify-center rounded-full
                       bg-white/10 text-2xl text-white hover:bg-white/25 transition">›</button>
        </div>

        <span className="text-sm text-white/50">{idx + 1} / {images.length}</span>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2 max-w-[80vw]">
            {images.map((img, i) => (
              <button key={img.id ?? i} onClick={() => setIdx(i)}>
                <img src={toAbsUrl(img.url)} alt=""
                  className={`h-14 w-14 rounded-xl object-cover border-2 transition
                    ${i === idx
                      ? "border-white scale-105"
                      : "border-transparent opacity-50 hover:opacity-80"}`} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Related product card ─────────────────────────────────────────────────────
function RelatedCard({ product }) {
  const imgs    = realImages(product.images || []);
  const mainImg = imgs.find((i) => i.isMain) || imgs[0];
  const minP    = product.variants?.length
    ? Math.min(...product.variants.map((v) => Number(v.price || 0)))
    : null;

  return (
    <Link to={`/products/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-zinc-200
                 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="aspect-square overflow-hidden bg-zinc-100">
        {mainImg ? (
          <img src={toAbsUrl(mainImg.url)} alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-zinc-300 text-xs">
            Chưa có ảnh
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1 p-3">
        <div className="line-clamp-2 text-sm font-semibold text-zinc-900">{product.name}</div>
        {minP != null && (
          <div className="text-sm font-medium text-amber-600">{money.format(minP)} đ</div>
        )}
      </div>
    </Link>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function ProductDetailPage() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { user }   = useAuth();

  const [product, setProduct]       = useState(null);
  const [related, setRelated]       = useState([]);
  const [variantId, setVariantId]   = useState("");
  const [quantity, setQuantity]     = useState(1);
  const [message, setMessage]       = useState("");
  const [loading, setLoading]       = useState(true);
  const [activeIdx, setActiveIdx]   = useState(0);   // ảnh đang xem
  const [lightboxIdx, setLightboxIdx] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    (async () => {
      try {
        setLoading(true);
        const [data, all] = await Promise.all([
          getProductById(id),
          getProducts(),
        ]);
        setProduct(data);
        setVariantId(data?.variants?.[0]?.id?.toString() || "");
        setActiveIdx(0);

        // Sản phẩm liên quan: cùng category, bỏ sp hiện tại, tối đa 8
        const rel = (all || [])
          .filter((p) => p.categoryId === data.categoryId && String(p.id) !== String(id))
          .slice(0, 8);
        setRelated(rel);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const images = useMemo(() => realImages(product?.images || []), [product]);

  const selectedVariant = useMemo(
    () => product?.variants?.find((v) => String(v.id) === variantId),
    [product, variantId]
  );

  const stock = selectedVariant?.stock || 0;

  useEffect(() => { setQuantity(1); }, [variantId]);

  const handleAddToCart = async () => {
    if (!user) return navigate("/login");
    if (!selectedVariant) return;
    if (stock === 0) { setMessage("Sản phẩm đã hết hàng"); return; }
    if (quantity > stock) { setMessage("Số lượng vượt quá tồn kho"); return; }
    try {
      setMessage("");
      await addCartItem(user.id, { variantId: selectedVariant.id, quantity });
      navigate("/cart");
    } catch (err) {
      setMessage(err?.response?.data?.message || "Lỗi thêm giỏ hàng");
    }
  };

  if (loading) return (
    <MainLayout>
      <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-center text-zinc-400">
        Đang tải sản phẩm...
      </div>
    </MainLayout>
  );

  if (!product) return (
    <MainLayout>
      <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-center text-zinc-400">
        Không tìm thấy sản phẩm.
      </div>
    </MainLayout>
  );

  const mainSrc = images.length
    ? toAbsUrl(images[activeIdx]?.url)
    : "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=600";

  return (
    <MainLayout>

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <Lightbox images={images} startIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)} />
      )}

      {/* ── Product detail ── */}
      <div className="grid gap-8 rounded-[2rem] border border-zinc-200 bg-white p-5 shadow-sm
                      lg:grid-cols-[1.1fr_0.9fr]">

        {/* ── Left: Images ── */}
        <div className="space-y-3">

          {/* Main image */}
          <div className="relative overflow-hidden rounded-[1.5rem] bg-zinc-100 cursor-zoom-in"
            onClick={() => images.length && setLightboxIdx(activeIdx)}>
            <img src={mainSrc} alt={product.name}
              className="aspect-square w-full object-cover transition duration-300" />

            {/* Hint xem lớn */}
            {images.length > 0 && (
              <div className="absolute bottom-3 right-3 rounded-full bg-black/40 px-3 py-1
                              text-xs text-white backdrop-blur-sm">
                🔍 Click để phóng to
              </div>
            )}
          </div>

          {/* Thumbnail strip */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button key={img.id ?? i}
                  onClick={() => setActiveIdx(i)}
                  className={`flex-shrink-0 overflow-hidden rounded-xl border-2 transition
                    ${i === activeIdx
                      ? "border-zinc-900 shadow-md"
                      : "border-transparent opacity-60 hover:opacity-90"}`}>
                  <img src={toAbsUrl(img.url)} alt=""
                    className="h-16 w-16 object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Image count */}
          {images.length > 0 && (
            <p className="text-xs text-zinc-400 text-center">
              {activeIdx + 1} / {images.length} ảnh
              {images.length > 1 && " · Click ảnh chính để xem toàn màn hình"}
            </p>
          )}
        </div>

        {/* ── Right: Info ── */}
        <div className="space-y-6 p-2 md:p-4">

          {/* Breadcrumb */}
          <div className="flex items-center gap-1 text-xs text-zinc-400">
            {product.categoryName && <span>{product.categoryName}</span>}
            {product.categoryName && product.subcategoryName && <span>›</span>}
            {product.subcategoryName && <span>{product.subcategoryName}</span>}
          </div>

          {/* Name + price */}
          <div>
            <h1 className="text-3xl font-semibold text-zinc-950">{product.name}</h1>
            <div className="mt-4 text-2xl font-bold text-amber-600">
              {money.format(selectedVariant?.price || 0)} đ
            </div>
            <div className={`mt-1 text-sm font-medium
              ${stock > 0 ? "text-emerald-600" : "text-red-500"}`}>
              {stock > 0 ? `Còn ${stock} sản phẩm` : "Hết hàng"}
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-sm leading-7 text-zinc-500">{product.description}</p>
          )}

          {/* Variants */}
          <div className="space-y-2">
            <div className="text-sm font-semibold text-zinc-900">Chọn biến thể</div>
            <div className="flex flex-wrap gap-2">
              {product.variants?.map((v) => (
                <button key={v.id}
                  onClick={() => setVariantId(String(v.id))}
                  disabled={v.stock === 0}
                  className={`rounded-full border px-4 py-2 text-sm transition
                    ${String(variantId) === String(v.id)
                      ? "border-zinc-950 bg-zinc-950 text-white"
                      : v.stock === 0
                        ? "border-zinc-100 bg-zinc-50 text-zinc-300 cursor-not-allowed"
                        : "border-zinc-200 hover:border-zinc-400"}`}>
                  {v.name}
                  {v.stock === 0 && " (hết)"}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="flex items-center gap-3">
            <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-full border
                         border-zinc-200 text-lg hover:border-zinc-400 transition">−</button>
            <span className="min-w-[2.5rem] text-center font-semibold text-zinc-900">
              {quantity}
            </span>
            <button onClick={() => setQuantity((q) => Math.min(q + 1, stock))}
              disabled={quantity >= stock}
              className="flex h-9 w-9 items-center justify-center rounded-full border
                         border-zinc-200 text-lg hover:border-zinc-400 transition
                         disabled:opacity-30 disabled:cursor-not-allowed">+</button>
            <span className="text-xs text-zinc-400">/ {stock} có sẵn</span>
          </div>

          {/* Error message */}
          {message && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
              ⚠ {message}
            </div>
          )}

          {/* CTA buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button className="flex-1" onClick={handleAddToCart} disabled={stock === 0}>
              {stock === 0 ? "Hết hàng" : "Thêm vào giỏ hàng"}
            </Button>
            <Button variant="light" onClick={() => navigate("/cart")}>
              Xem giỏ hàng
            </Button>
          </div>

          {/* Supplier */}
          {product.supplierName && (
            <div className="rounded-2xl bg-zinc-50 px-4 py-3 text-xs text-zinc-500">
              Cung cấp bởi <span className="font-medium text-zinc-700">{product.supplierName}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Related products ── */}
      {related.length > 0 && (
        <section className="mt-10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-zinc-900">
              Sản phẩm liên quan
            </h2>
            <Link to={`/products?category=${product.categoryId}`}
              className="text-sm text-zinc-400 hover:text-zinc-700 hover:underline">
              Xem tất cả →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <RelatedCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

    </MainLayout>
  );
}